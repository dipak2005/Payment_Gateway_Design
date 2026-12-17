import { CARD_TYPES } from '../types/payment';

export function getDigitsOnly(value = '') {
  return String(value).replace(/\D/g, '');
}

export function detectCardType(cardNumber = '') {
  const digits = getDigitsOnly(cardNumber);

  if (digits.startsWith('4')) {
    return CARD_TYPES.VISA;
  }

  if (/^(34|37)/.test(digits)) {
    return CARD_TYPES.AMEX;
  }

  const firstTwo = Number(digits.slice(0, 2));
  const firstFour = Number(digits.slice(0, 4));
  if (
    (firstTwo >= 51 && firstTwo <= 55) ||
    (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720)
  ) {
    return CARD_TYPES.MASTERCARD;
  }

  return CARD_TYPES.UNKNOWN;
}

export function formatCardNumber(value = '') {
  const digits = getDigitsOnly(value);
  const cardType = detectCardType(digits);
  const maxLength = cardType === CARD_TYPES.AMEX ? 15 : 16;
  const trimmed = digits.slice(0, maxLength);

  return trimmed.replace(/(.{4})/g, '$1 ').trim();
}

export function formatExpiry(value = '') {
  const digits = getDigitsOnly(value).slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function maskCardNumber(cardNumber = '') {
  const digits = getDigitsOnly(cardNumber);
  const lastFour = digits.slice(-4) || '0000';
  return `•••• •••• •••• ${lastFour}`;
}

export function formatCurrency(amount, currency = 'INR') {
  const numericAmount = Number(amount) || 0;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(numericAmount);
}