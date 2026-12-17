import { CARD_TYPES } from '../types/payment';

const BADGE_STYLES = {
  [CARD_TYPES.VISA]: 'bg-blue-100 text-blue-800 border-blue-200',
  [CARD_TYPES.MASTERCARD]: 'bg-orange-100 text-orange-800 border-orange-200',
  [CARD_TYPES.AMEX]: 'bg-teal-100 text-teal-800 border-teal-200',
  [CARD_TYPES.UNKNOWN]: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function CardInput({
  value,
  cardType,
  error,
  showError,
  disabled,
  onChange,
  onBlur,
}) {
  const errorId = 'cardNumber-error';
  const hasError = Boolean(showError && error);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label
          htmlFor="cardNumber"
          className="block text-sm font-medium text-slate-700"
        >
          Card Number
        </label>

        {cardType !== CARD_TYPES.UNKNOWN && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_STYLES[cardType]}`}
          >
            {cardType}
          </span>
        )}
      </div>

      <input
        id="cardNumber"
        name="cardNumber"
        type="text"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="4242 4242 4242 4242"
        value={value}
        disabled={disabled}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className={`w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tracking-wider outline-none transition ${
          hasError
            ? 'border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-200'
            : 'border-slate-300 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
        } disabled:cursor-not-allowed disabled:bg-slate-100`}
      />

      {hasError && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}