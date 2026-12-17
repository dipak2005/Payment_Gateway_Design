import { CARD_TYPES } from '../types/payment';
import { getDigitsOnly } from './cardFormatter';

export function validateCardholderName(name = '') {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Cardholder name is required.';
  }
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters.';
  }
  if (!/^[a-zA-Z\s.'-]+$/.test(trimmed)) {
    return 'Name can only contain letters and spaces.';
  }
  return '';
}

export function validateCardNumber(cardNumber = '', cardType = CARD_TYPES.UNKNOWN) {
  const digits = getDigitsOnly(cardNumber);
  if (!digits) {
    return 'Card number is required.';
  }

  const requiredLength = cardType === CARD_TYPES.AMEX ? 15 : 16;
  if (digits.length !== requiredLength) {
    return cardType === CARD_TYPES.AMEX
      ? 'Amex card number must be 15 digits.'
      : 'Card number must be 16 digits.';
  }

  return '';
}

export function validateExpiry(expiry = '') {
  if (!expiry.trim()) {
    return 'Expiry date is required.';
  }

  const match = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return 'Use MM/YY format.';
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) {
    return 'Enter a valid month (01 to 12).';
  }

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'Card has expired. Use a future date.';
  }

  return '';
}

export function validateCVV(cvv = '', cardType = CARD_TYPES.UNKNOWN) {
  const digits = getDigitsOnly(cvv);
  const requiredLength = cardType === CARD_TYPES.AMEX ? 4 : 3;

  if (!digits) {
    return 'CVV is required.';
  }

  if (digits.length !== requiredLength) {
    return `CVV must be ${requiredLength} digits${
      cardType === CARD_TYPES.AMEX ? ' for Amex' : ''
    }.`;
  }

  return '';
}

export function validateAmount(amount = '') {
  if (amount === '' || amount === null || amount === undefined) {
    return 'Amount is required.';
  }

  const value = Number(amount);
  if (Number.isNaN(value) || value <= 0) {
    return 'Enter an amount greater than 0.';
  }

  if (value > 1000000) {
    return 'Amount cannot exceed 1,000,000.';
  }

  return '';
}

export function validatePaymentForm(formData, cardType) {
  const errors = {
    cardholderName: validateCardholderName(formData.cardholderName),
    cardNumber: validateCardNumber(formData.cardNumber, cardType),
    expiry: validateExpiry(formData.expiry),
    cvv: validateCVV(formData.cvv, cardType),
    amount: validateAmount(formData.amount),
  };

  const isValid = Object.values(errors).every((error) => error === '');
  return { errors, isValid };
}