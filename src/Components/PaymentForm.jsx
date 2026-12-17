import { useEffect, useState } from 'react';
import { CARD_TYPES, CURRENCIES } from '../types/payment';
import {
  detectCardType,
  formatCardNumber,
  formatExpiry,
  getDigitsOnly,
} from '../utils/cardFormatter';
import { validatePaymentForm } from '../utils/validation';
import CardInput from './CardInput';

const INITIAL_FORM = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

export default function PaymentForm({
  isProcessing,
  onSubmitPayment,
  onPreviewChange,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});

  const cardType = detectCardType(formData.cardNumber);
  const { errors, isValid } = validatePaymentForm(formData, cardType);

  useEffect(() => {
    onPreviewChange({
      cardholderName: formData.cardholderName,
      cardNumber: formData.cardNumber,
      expiry: formData.expiry,
      cardType,
    });
  }, [
    formData.cardholderName,
    formData.cardNumber,
    formData.expiry,
    cardType,
    onPreviewChange,
  ]);

  function markTouched(fieldName) {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
  }

  function handleChange(event) {
    const { name, value } = event.target;
    let nextValue = value;

    if (name === 'cardNumber') {
      nextValue = formatCardNumber(value);
    } else if (name === 'expiry') {
      nextValue = formatExpiry(value);
    } else if (name === 'cvv') {
      const maxCvv = cardType === CARD_TYPES.AMEX ? 4 : 3;
      nextValue = getDigitsOnly(value).slice(0, maxCvv);
    }

    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    markTouched(name);
  }

  function handleBlur(event) {
    markTouched(event.target.name);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!isValid || isProcessing) {
      return;
    }

    onSubmitPayment({
      ...formData,
      cardType,
    });
  }

  const cvvLength = cardType === CARD_TYPES.AMEX ? 4 : 3;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-lg font-semibold text-slate-900">Payment Details</h2>

      {/* Cardholder Name */}
      <div>
        <label
          htmlFor="cardholderName"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Cardholder Name
        </label>
        <input
          id="cardholderName"
          name="cardholderName"
          type="text"
          autoComplete="cc-name"
          placeholder="e.g. Dipak Thakur"
          value={formData.cardholderName}
          disabled={isProcessing}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(touched.cardholderName && errors.cardholderName)}
          aria-describedby={
            touched.cardholderName && errors.cardholderName
              ? 'cardholderName-error'
              : undefined
          }
          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${
            touched.cardholderName && errors.cardholderName
              ? 'border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-200'
              : 'border-slate-300 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
          } disabled:cursor-not-allowed disabled:bg-slate-100`}
        />
        {touched.cardholderName && errors.cardholderName && (
          <p
            id="cardholderName-error"
            role="alert"
            className="mt-1 text-xs text-red-600"
          >
            {errors.cardholderName}
          </p>
        )}
      </div>

      {/* Card Number */}
      <CardInput
        value={formData.cardNumber}
        cardType={cardType}
        error={errors.cardNumber}
        showError={Boolean(touched.cardNumber)}
        disabled={isProcessing}
        onChange={handleChange}
        onBlur={handleBlur}
      />

      {/* Expiry and CVV */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="expiry"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Expiry Date (MM/YY)
          </label>
          <input
            id="expiry"
            name="expiry"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            value={formData.expiry}
            disabled={isProcessing}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(touched.expiry && errors.expiry)}
            aria-describedby={
              touched.expiry && errors.expiry ? 'expiry-error' : undefined
            }
            className={`w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm outline-none transition ${
              touched.expiry && errors.expiry
                ? 'border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
            } disabled:cursor-not-allowed disabled:bg-slate-100`}
          />
          {touched.expiry && errors.expiry && (
            <p
              id="expiry-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.expiry}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cvv"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            CVV ({cvvLength} digits)
          </label>
          <input
            id="cvv"
            name="cvv"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder={cardType === CARD_TYPES.AMEX ? '1234' : '123'}
            value={formData.cvv}
            disabled={isProcessing}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(touched.cvv && errors.cvv)}
            aria-describedby={touched.cvv && errors.cvv ? 'cvv-error' : undefined}
            className={`w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm outline-none transition ${
              touched.cvv && errors.cvv
                ? 'border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
            } disabled:cursor-not-allowed disabled:bg-slate-100`}
          />
          {touched.cvv && errors.cvv && (
            <p id="cvv-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.cvv}
            </p>
          )}
        </div>
      </div>

      {/* Amount and Currency */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="currency"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Currency
          </label>
          <select
            id="currency"
            name="currency"
            value={formData.currency}
            disabled={isProcessing}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="amount"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Amount
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={formData.amount}
            disabled={isProcessing}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(touched.amount && errors.amount)}
            aria-describedby={
              touched.amount && errors.amount ? 'amount-error' : undefined
            }
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition ${
              touched.amount && errors.amount
                ? 'border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
            } disabled:cursor-not-allowed disabled:bg-slate-100`}
          />
          {touched.amount && errors.amount && (
            <p
              id="amount-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.amount}
            </p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!isValid || isProcessing}
        className="mt-2 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
      >
        {isProcessing ? 'Processing Payment...' : 'Pay Now'}
      </button>
    </form>
  );
}