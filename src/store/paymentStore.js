import { configureStore, createSlice } from '@reduxjs/toolkit';
import { PAYMENT_STATUS } from '../types/payment';

const STORAGE_KEY = 'payment_gateway_transactions';

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch {
    // Ignore storage quota errors safely
  }
}

const initialState = {
  status: PAYMENT_STATUS.IDLE,
  currentTransactionId: null,
  currentPayload: null,
  attemptCount: 0,
  statusMessage: '',
  isSlowNetwork: false,
  transactions: loadTransactions(),
  selectedTransaction: null,
};

function upsertTransaction(transactions, updatedItem) {
  const existingIndex = transactions.findIndex(
    (item) => item.id === updatedItem.id
  );

  if (existingIndex !== -1) {
    transactions[existingIndex] = {
      ...transactions[existingIndex],
      ...updatedItem,
    };
  } else {
    transactions.unshift(updatedItem);
  }

  saveTransactions(transactions);
}

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    startPaymentAttempt(state, action) {
      const { transactionId, payload, attemptCount, maskedCard } = action.payload;

      state.status = PAYMENT_STATUS.PROCESSING;
      state.currentTransactionId = transactionId;
      state.currentPayload = payload;
      state.attemptCount = attemptCount;
      state.statusMessage = '';
      state.isSlowNetwork = false;

      upsertTransaction(state.transactions, {
        id: transactionId,
        amount: Number(payload.amount),
        currency: payload.currency,
        cardholderName: payload.cardholderName,
        cardType: payload.cardType,
        maskedCard,
        status: PAYMENT_STATUS.PROCESSING,
        attempts: attemptCount,
        reason: '',
        timestamp: new Date().toISOString(),
      });
    },

    setSlowNetwork(state, action) {
      state.isSlowNetwork = action.payload;
    },

    paymentSucceeded(state, action) {
      const { transactionId, message } = action.payload;

      state.status = PAYMENT_STATUS.SUCCESS;
      state.statusMessage = message;
      state.isSlowNetwork = false;

      upsertTransaction(state.transactions, {
        id: transactionId,
        status: PAYMENT_STATUS.SUCCESS,
        reason: message,
        timestamp: new Date().toISOString(),
      });
    },

    paymentFailed(state, action) {
      const { transactionId, reason } = action.payload;

      state.status = PAYMENT_STATUS.FAILED;
      state.statusMessage = reason;
      state.isSlowNetwork = false;

      upsertTransaction(state.transactions, {
        id: transactionId,
        status: PAYMENT_STATUS.FAILED,
        reason,
        timestamp: new Date().toISOString(),
      });
    },

    paymentTimedOut(state, action) {
      const { transactionId, message } = action.payload;

      state.status = PAYMENT_STATUS.TIMEOUT;
      state.statusMessage = message;
      state.isSlowNetwork = false;

      upsertTransaction(state.transactions, {
        id: transactionId,
        status: PAYMENT_STATUS.TIMEOUT,
        reason: message,
        timestamp: new Date().toISOString(),
      });
    },

    resetPayment(state) {
      state.status = PAYMENT_STATUS.IDLE;
      state.currentTransactionId = null;
      state.currentPayload = null;
      state.attemptCount = 0;
      state.statusMessage = '';
      state.isSlowNetwork = false;
    },

    selectTransaction(state, action) {
      state.selectedTransaction = action.payload;
    },

    clearHistory(state) {
      state.transactions = [];
      state.selectedTransaction = null;
      saveTransactions([]);
    },
  },
});

export const {
  startPaymentAttempt,
  setSlowNetwork,
  paymentSucceeded,
  paymentFailed,
  paymentTimedOut,
  resetPayment,
  selectTransaction,
  clearHistory,
} = paymentSlice.actions;

export const store = configureStore({
  reducer: {
    payment: paymentSlice.reducer,
  },
});