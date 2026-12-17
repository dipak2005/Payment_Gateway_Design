export const PAYMENT_STATUS = {
  IDLE: 'Idle',
  PROCESSING: 'Processing',
  SUCCESS: 'Success',
  FAILED: 'Failed',
  TIMEOUT: 'Timeout',
};

export const CARD_TYPES = {
  VISA: 'Visa',
  MASTERCARD: 'Mastercard',
  AMEX: 'Amex',
  UNKNOWN: 'Unknown',
};

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'INR (₹)' },
  { code: 'USD', symbol: '$', label: 'USD ($)' },
];

export const MAX_RETRY_ATTEMPTS = 3;
export const TIMEOUT_MS = 6000;
export const SLOW_NETWORK_MS = 3000;