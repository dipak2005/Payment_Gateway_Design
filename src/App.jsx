import { useCallback, useState } from 'react';
import { Provider } from 'react-redux';

import { store } from './store/paymentStore';
import { CARD_TYPES, PAYMENT_STATUS } from './types/payment';
import CardPreview from './Components/CardPreview';
import PaymentForm from './Components/PaymentForm';
import StatusScreen from './Components/StatusScreen';
import TransactionHistory from './Components/TransactionHistory';
import { usePayment } from './hooks/usePayments';
// import { CARD_TYPES, PAYMENT_STATUS } from './types/payment';


const INITIAL_PREVIEW = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cardType: CARD_TYPES.UNKNOWN,
};

function PaymentGatewayContent() {
  const {
    status,
    currentTransactionId,
    currentPayload,
    attemptCount,
    statusMessage,
    isSlowNetwork,
    canRetry,
    submitPayment,
    retryPayment,
    startNewPayment,
  } = usePayment();

  const [previewData, setPreviewData] = useState(INITIAL_PREVIEW);

  const handlePreviewChange = useCallback((data) => {
    setPreviewData(data);
  }, []);

  const handleStartNew = () => {
    setPreviewData(INITIAL_PREVIEW);
    startNewPayment();
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 text-center sm:text-left">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Secure Payment Gateway
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Simulated checkout flow with real-time validation, retries, and
            idempotency.
          </p>
        </header>

        <main className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <CardPreview
              cardNumber={previewData.cardNumber}
              cardholderName={previewData.cardholderName}
              expiry={previewData.expiry}
              cardType={previewData.cardType}
            />

            {status === PAYMENT_STATUS.IDLE ? (
              <PaymentForm
                isProcessing={false}
                onSubmitPayment={submitPayment}
                onPreviewChange={handlePreviewChange}
              />
            ) : (
              <StatusScreen
                status={status}
                transactionId={currentTransactionId}
                payload={currentPayload}
                attemptCount={attemptCount}
                statusMessage={statusMessage}
                isSlowNetwork={isSlowNetwork}
                canRetry={canRetry}
                onRetry={retryPayment}
                onStartNew={handleStartNew}
              />
            )}
          </div>

          <div className="lg:col-span-5">
            <TransactionHistory />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <PaymentGatewayContent />
    </Provider>
  );
}