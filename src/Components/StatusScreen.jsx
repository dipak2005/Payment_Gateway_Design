import { useEffect, useRef } from 'react';
import { MAX_RETRY_ATTEMPTS, PAYMENT_STATUS } from '../types/payment';
import { formatCurrency } from '../utils/cardFormatter';

export default function StatusScreen({
  status,
  transactionId,
  payload,
  attemptCount,
  statusMessage,
  isSlowNetwork,
  canRetry,
  onRetry,
  onStartNew,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.focus();
    }
  }, [status, attemptCount]);

  const formattedAmount = payload
    ? formatCurrency(payload.amount, payload.currency)
    : '';

  const isMaxRetriesReached =
    (status === PAYMENT_STATUS.FAILED || status === PAYMENT_STATUS.TIMEOUT) &&
    attemptCount >= MAX_RETRY_ATTEMPTS;

  return (
    <section
      ref={containerRef}
      tabIndex={-1}
      aria-live="polite"
      className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm outline-none focus:ring-2 focus:ring-indigo-300"
    >
      {/* PROCESSING STATE */}
      {status === PAYMENT_STATUS.PROCESSING && (
        <div className="space-y-4 py-6">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <h2 className="text-xl font-semibold text-slate-900">
            Processing Payment...
          </h2>
          <p className="text-sm text-slate-600">
            Please do not close or refresh this page while we contact the bank.
          </p>
          <p className="text-xs font-medium text-slate-500">
            Attempt {attemptCount} of {MAX_RETRY_ATTEMPTS}
          </p>
          {isSlowNetwork && (
            <p className="mx-auto max-w-sm rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              Taking longer than usual... Still waiting for gateway response.
            </p>
          )}
        </div>
      )}

      {/* SUCCESS STATE */}
      {status === PAYMENT_STATUS.SUCCESS && (
        <div className="space-y-4 py-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
            ✓
          </div>
          <h2 className="text-xl font-semibold text-emerald-800">
            Payment Successful
          </h2>
          <p className="text-sm text-slate-600">{statusMessage}</p>

          <div className="rounded-xl bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Amount Paid</span>
              <span className="font-semibold text-slate-900">
                {formattedAmount}
              </span>
            </div>
            <div className="flex justify-between gap-2 py-1">
              <span className="text-slate-500">Transaction ID</span>
              <span className="break-all font-mono text-xs text-slate-700">
                {transactionId}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartNew}
            className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Make Another Payment
          </button>
        </div>
      )}

      {/* FAILED STATE */}
      {status === PAYMENT_STATUS.FAILED && (
        <div className="space-y-4 py-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl font-bold text-red-700">
            ✕
          </div>
          <h2 className="text-xl font-semibold text-red-700">Payment Failed</h2>
          <p className="text-sm text-slate-700">{statusMessage}</p>
          <p className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Attempt {attemptCount} of {MAX_RETRY_ATTEMPTS}
          </p>

          {isMaxRetriesReached && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              Maximum retry attempts ({MAX_RETRY_ATTEMPTS} of{' '}
              {MAX_RETRY_ATTEMPTS}) reached. This transaction could not be
              completed. Please verify your card details and start a new
              payment.
            </p>
          )}

          <div className="rounded-xl bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Amount</span>
              <span className="font-semibold text-slate-900">
                {formattedAmount}
              </span>
            </div>
            <div className="flex justify-between gap-2 py-1">
              <span className="text-slate-500">Transaction ID</span>
              <span className="break-all font-mono text-xs text-slate-700">
                {transactionId}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={!canRetry}
              onClick={onRetry}
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              Retry Payment
            </button>
            <button
              type="button"
              onClick={onStartNew}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Start New Payment
            </button>
          </div>
        </div>
      )}

      {/* TIMEOUT STATE */}
      {status === PAYMENT_STATUS.TIMEOUT && (
        <div className="space-y-4 py-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl font-bold text-amber-700">
            !
          </div>
          <h2 className="text-xl font-semibold text-amber-800">
            Request Timed Out
          </h2>
          <p className="text-sm text-slate-700">{statusMessage}</p>
          <p className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Attempt {attemptCount} of {MAX_RETRY_ATTEMPTS}
          </p>

          {isMaxRetriesReached && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              Maximum retry attempts ({MAX_RETRY_ATTEMPTS} of{' '}
              {MAX_RETRY_ATTEMPTS}) reached after repeated timeouts. Please try
              again later with a new payment.
            </p>
          )}

          <div className="rounded-xl bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Amount</span>
              <span className="font-semibold text-slate-900">
                {formattedAmount}
              </span>
            </div>
            <div className="flex justify-between gap-2 py-1">
              <span className="text-slate-500">Transaction ID</span>
              <span className="break-all font-mono text-xs text-slate-700">
                {transactionId}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={!canRetry}
              onClick={onRetry}
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
            >
              Retry Payment
            </button>
            <button
              type="button"
              onClick={onStartNew}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Start New Payment
            </button>
          </div>
        </div>
      )}
    </section>
  );
}