import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  startPaymentAttempt,
  paymentSucceeded,
  paymentFailed,
  paymentTimedOut,
  resetPayment,
  setSlowNetwork,
} from '../store/paymentStore';
import { MAX_RETRY_ATTEMPTS, PAYMENT_STATUS } from '../types/payment';
import { processMockPayment } from '../utils/mockPaymentProcessor.js';
import { maskCardNumber } from '../utils/cardFormatter';

export function usePayment() {
  const dispatch = useDispatch();
  const paymentState = useSelector((state) => state.payment);

  const abortControllerRef = useRef(null);
  const isSubmittingRef = useRef(false);

  const cleanupActiveRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    isSubmittingRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      cleanupActiveRequest();
    };
  }, [cleanupActiveRequest]);

  const executePayment = useCallback(
    async (transactionId, payload, attemptNumber) => {
      if (isSubmittingRef.current) {
        return;
      }

      isSubmittingRef.current = true;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      dispatch(
        startPaymentAttempt({
          transactionId,
          payload,
          attemptCount: attemptNumber,
          maskedCard: maskCardNumber(payload.cardNumber),
        })
      );

      const slowNoticeTimer = setTimeout(() => {
        dispatch(setSlowNetwork(true));
      }, SLOW_NETWORK_MS);

      const timeoutTimer = setTimeout(() => {
        controller.abort();
      }, TIMEOUT_MS);

      try {
        const response = await processMockPayment(
          {
            transactionId,
            cardholderName: payload.cardholderName,
            cardType: payload.cardType,
            amount: Number(payload.amount),
            currency: payload.currency,
            attempt: attemptNumber,
          },
          controller.signal
        );

        if (response.ok) {
          dispatch(
            paymentSucceeded({
              transactionId,
              message: response.message,
            })
          );
        } else {
          dispatch(
            paymentFailed({
              transactionId,
              reason:
                response.reason ||
                'Your payment could not be processed. Please try again.',
            })
          );
        }
      } catch (error) {
        if (error && error.name === 'AbortError') {
          dispatch(
            paymentTimedOut({
              transactionId,
              message:
                'The payment gateway took too long to respond. Your request was safely cancelled.',
            })
          );
        } else {
          dispatch(
            paymentFailed({
              transactionId,
              reason:
                'A network issue interrupted your payment. Please check your connection and try again.',
            })
          );
        }
      } finally {
        clearTimeout(slowNoticeTimer);
        clearTimeout(timeoutTimer);
        abortControllerRef.current = null;
        isSubmittingRef.current = false;
      }
    },
    [dispatch]
  );

  const submitPayment = useCallback(
    (formData) => {
      if (paymentState.status === PAYMENT_STATUS.PROCESSING) {
        return;
      }

      const transactionId = crypto.randomUUID();
      executePayment(transactionId, formData, 1);
    },
    [executePayment, paymentState.status]
  );

  const retryPayment = useCallback(() => {
    if (
      !paymentState.currentTransactionId ||
      !paymentState.currentPayload ||
      paymentState.attemptCount >= MAX_RETRY_ATTEMPTS ||
      paymentState.status === PAYMENT_STATUS.PROCESSING
    ) {
      return;
    }

    executePayment(
      paymentState.currentTransactionId,
      paymentState.currentPayload,
      paymentState.attemptCount + 1
    );
  }, [
    executePayment,
    paymentState.attemptCount,
    paymentState.currentPayload,
    paymentState.currentTransactionId,
    paymentState.status,
  ]);

  const startNewPayment = useCallback(() => {
    cleanupActiveRequest();
    dispatch(resetPayment());
  }, [cleanupActiveRequest, dispatch]);

  const canRetry =
    (paymentState.status === PAYMENT_STATUS.FAILED ||
      paymentState.status === PAYMENT_STATUS.TIMEOUT) &&
    paymentState.attemptCount < MAX_RETRY_ATTEMPTS;

  return {
    ...paymentState,
    canRetry,
    maxAttempts: MAX_RETRY_ATTEMPTS,
    submitPayment,
    retryPayment,
    startNewPayment,
  };
}