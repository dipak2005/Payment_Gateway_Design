import { CARD_TYPES } from '../types/payment';

const CARD_THEMES = {
  [CARD_TYPES.VISA]: 'from-blue-700 via-indigo-700 to-slate-900',
  [CARD_TYPES.MASTERCARD]: 'from-orange-600 via-red-600 to-slate-900',
  [CARD_TYPES.AMEX]: 'from-teal-600 via-cyan-700 to-slate-900',
  [CARD_TYPES.UNKNOWN]: 'from-slate-700 via-slate-800 to-slate-950',
};

export default function CardPreview({
  cardNumber,
  cardholderName,
  expiry,
  cardType,
}) {
  const gradient = CARD_THEMES[cardType] || CARD_THEMES[CARD_TYPES.UNKNOWN];

  return (
    <div
      aria-label="Live card preview"
      className={`relative mx-auto w-full max-w-sm rounded-2xl bg-gradient-to-br ${gradient} p-6 text-white shadow-lg transition-all duration-300`}
    >
      <div className="flex items-center justify-between">
        <div className="h-8 w-11 rounded-md border border-amber-200/50 bg-amber-300/80" />
        <span className="rounded-md bg-white/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider">
          {cardType === CARD_TYPES.UNKNOWN ? 'CARD' : cardType}
        </span>
      </div>

      <div className="mt-8 font-mono text-lg tracking-widest sm:text-xl">
        {cardNumber || '•••• •••• •••• ••••'}
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-widest text-white/70">
            Cardholder
          </p>
          <p className="truncate text-sm font-semibold uppercase tracking-wide">
            {cardholderName.trim() || 'YOUR NAME'}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[10px] uppercase tracking-widest text-white/70">
            Expires
          </p>
          <p className="font-mono text-sm font-semibold">
            {expiry || 'MM/YY'}
          </p>
        </div>
      </div>
    </div>
  );
}