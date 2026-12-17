import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearHistory, selectTransaction } from '../store/paymentStore';
import { PAYMENT_STATUS } from '../types/payment';
import { formatCurrency } from '../utils/cardFormatter';

const STATUS_BADGE = {
  [PAYMENT_STATUS.SUCCESS]: 'bg-emerald-100 text-emerald-800',
  [PAYMENT_STATUS.FAILED]: 'bg-red-100 text-red-800',
  [PAYMENT_STATUS.TIMEOUT]: 'bg-amber-100 text-amber-800',
  [PAYMENT_STATUS.PROCESSING]: 'bg-indigo-100 text-indigo-800',
};

function formatDateTime(isoString) {
  try {
    return new Date(isoString).toLocaleString();
  } catch {
    return isoString;
  }
}

export default function TransactionHistory() {
  const dispatch = useDispatch();
  const { transactions, selectedTransaction } = useSelector(
    (state) => state.payment
  );
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!selectedTransaction) {
      return;
    }

    if (closeButtonRef.current) {
      closeButtonRef.current.focus();
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        dispatch(selectTransaction(null));
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTransaction, dispatch]);

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Transaction History
        </h2>
        {transactions.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch(clearHistory())}
            className="text-xs font-medium text-slate-500 hover:text-red-600"
          >
            Clear
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
          No transactions yet. Complete a payment to see it here.
        </p>
      ) : (
        <ul className="space-y-3">
          {transactions.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                onClick={() => dispatch(selectTransaction(tx))}
                className="w-full rounded-xl border border-slate-200 p-3.5 text-left transition hover:border-indigo-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(tx.amount, tx.currency)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE[tx.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>

                <p className="mt-1.5 truncate font-mono text-xs text-slate-500">
                  ID: {tx.id}
                </p>

                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>{formatDateTime(tx.timestamp)}</span>
                  <span>
                    {tx.attempts} {tx.attempts === 1 ? 'attempt' : 'attempts'}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tx-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => dispatch(selectTransaction(null))}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3
                id="tx-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                Transaction Details
              </h3>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => dispatch(selectTransaction(null))}
                aria-label="Close transaction details"
                className="rounded-lg px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE[selectedTransaction.status] ||
                      'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {selectedTransaction.status}
                  </span>
                </dd>
              </div>

              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Amount</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCurrency(
                    selectedTransaction.amount,
                    selectedTransaction.currency
                  )}
                </dd>
              </div>

              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Cardholder</dt>
                <dd className="font-medium text-slate-900">
                  {selectedTransaction.cardholderName}
                </dd>
              </div>

              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Card</dt>
                <dd className="font-mono text-slate-800">
                  {selectedTransaction.cardType} ({selectedTransaction.maskedCard})
                </dd>
              </div>

              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Attempts</dt>
                <dd className="text-slate-800">{selectedTransaction.attempts}</dd>
              </div>

              <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Timestamp</dt>
                <dd className="text-right text-slate-800">
                  {formatDateTime(selectedTransaction.timestamp)}
                </dd>
              </div>

              <div className="border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Transaction ID</dt>
                <dd className="mt-1 break-all font-mono text-xs text-slate-800">
                  {selectedTransaction.id}
                </dd>
              </div>

              {selectedTransaction.reason && (
                <div>
                  <dt className="text-slate-500">Gateway Note</dt>
                  <dd className="mt-1 text-slate-800">
                    {selectedTransaction.reason}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </aside>
  );
}