import { PAYMENT_STATUS } from '../types/payment';

const FAILURE_REASONS = [
  'Insufficient funds',
  'Card declined by issuing bank',
  'Daily transaction limit exceeded',
  'Incorrect card security details',
];

export function processMockPayment(payload, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const abortError = new Error('Payment request timed out.');
      abortError.name = 'AbortError';
      reject(abortError);
      return;
    }

    const randomValue = Math.random();
    let delay = 2000;
    let outcome = PAYMENT_STATUS.SUCCESS;

    if (randomValue < 0.6) {
      outcome = PAYMENT_STATUS.SUCCESS;
      delay = 2000;
    } else if (randomValue < 0.85) {
      outcome = PAYMENT_STATUS.FAILED;
      delay = 2000;
    } else {
      outcome = PAYMENT_STATUS.TIMEOUT;
      delay = 8000;
    }

    const timerId = setTimeout(() => {
      cleanupAbortListener();

      if (outcome === PAYMENT_STATUS.SUCCESS) {
        resolve({
          ok: true,
          status: PAYMENT_STATUS.SUCCESS,
          transactionId: payload.transactionId,
          message: 'Payment authorized and captured successfully.',
        });
        return;
      }

      if (outcome === PAYMENT_STATUS.FAILED) {
        const randomReason =
          FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)];

        resolve({
          ok: false,
          status: PAYMENT_STATUS.FAILED,
          transactionId: payload.transactionId,
          reason: randomReason,
        });
        return;
      }

      resolve({
        ok: true,
        status: PAYMENT_STATUS.SUCCESS,
        transactionId: payload.transactionId,
        message: 'Payment completed after network delay.',
      });
    }, delay);

    function handleAbort() {
      clearTimeout(timerId);
      const abortError = new Error('Payment request timed out.');
      abortError.name = 'AbortError';
      reject(abortError);
    }

    function cleanupAbortListener() {
      if (signal) {
        signal.removeEventListener('abort', handleAbort);
      }
    }

    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true });
    }
  });
}