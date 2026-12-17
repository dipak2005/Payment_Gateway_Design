# Secure Payment Gateway UI (React.js)

A clean, modular Payment Gateway checkout interface built with **React** and **Redux Toolkit**. This project simulates a real-world payment flow—including real-time card validation, live card preview, network latency, 6-second request timeouts, idempotent retries, and persistent transaction history—without relying on any third-party payment SDKs.

## Live Demo
- **Live App:** `[Add your Vercel / Netlify / Render link here]`
- **Repository:** `[Add your GitHub repository link here]`

---

## Features

### 1. Payment Form & Real-Time Validation
- Collects **Cardholder Name**, **Card Number**, **Expiry Date (`MM/YY`)**, **CVV**, **Currency (`INR` / `USD`)**, and **Amount**.
- Per-field validation runs in real time as the user types or on blur.
- The **Pay Now** button remains disabled until every field is valid and while a payment is actively processing (preventing double submissions).

### 2. Smart Card Handling & Live Preview
- Auto-formats card numbers into 4-digit groups as the user types (e.g., `4242 4242 4242 4242`).
- Automatically detects **Visa** (`4...`), **Mastercard** (`51–55`, `2221–2720`), and **American Express** (`34`, `37`) and displays a matching brand badge.
- Adjusts validation dynamically for Amex (15-digit card number and 4-digit CVV) vs. Visa/Mastercard (16-digit card number and 3-digit CVV).
- Rejects expired dates by comparing `MM/YY` against the current month and year.
- Renders a live, gradient-themed card preview that updates in real time.

### 3. Payment Lifecycle & Mock Gateway Simulation
- Supports all five states: **`Idle`**, **`Processing`**, **`Success`**, **`Failed`**, and **`Timeout`**.
- The mock gateway (`src/services/mockGateway.js`) accepts a payload and an `AbortSignal`, returning a `Promise` with randomized outcomes:
  - **~60% Success** (responds in ~2 seconds)
  - **~25% Failed** with a bank decline reason such as *"Insufficient funds"* (responds in ~2 seconds)
  - **~15% Delayed / Timeout** (responds after 8 seconds)
- Displays a *"Taking longer than usual..."* notice after **3 seconds** and cleanly aborts the request after **6 seconds** using `AbortController`.

### 4. Idempotency & Retry Logic
- Generates a unique Transaction ID via `crypto.randomUUID()` before the first attempt.
- Allows up to **3 attempts** per transaction (`Attempt X of 3`) on `Failed` or `Timeout` outcomes.
- Reuses the exact same Transaction ID across retries so the transaction history updates in place without creating duplicate entries.
- Disables retrying after 3 failed attempts and displays a clear final failure message.

### 5. Persistent Transaction History & Accessibility
- Stores all transactions in `localStorage` so history persists across page refreshes.
- Clicking any transaction opens an accessible **Transaction Details** modal (supports `Escape` key to close).
- Every input has a visible `<label>`, error messages are linked via `aria-describedby`, and keyboard focus is managed cleanly when transitioning between the form, status screens, and modal.

---

## Tech Stack
- **Frontend:** React (Vite)
- **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`)
- **Styling:** Custom responsive CSS (`src/index.css`)

### Why Redux Toolkit?
Redux Toolkit was chosen over local state or Context alone because the payment lifecycle (`Idle → Processing → Success/Failed/Timeout`), retry counters, idempotent transaction updates, and `localStorage` synchronization are shared across the form, custom payment hook, status screen, and transaction history modal. Redux Toolkit keeps these state transitions predictable, centralized, and easy to debug.

---

## Project Structure

```text
src/
├── components/
│   ├── CardInput.jsx           # Card number input with brand badge & ARIA error linkage
│   ├── CardPreview.jsx         # Live interactive card preview with brand-based themes
│   ├── PaymentForm.jsx         # Payment form with real-time per-field validation
│   ├── StatusScreen.jsx        # Distinct UI for Processing, Success, Failed, and Timeout
│   └── TransactionHistory.jsx  # Persistent history list and accessible details modal
├── hooks/
│   └── usePayment.js           # Handles idempotency, AbortController timeout, and retries
├── services/
│   └── mockGateway.js          # Simulated payment gateway service with AbortSignal support
├── store/
│   └── paymentStore.js         # Redux Toolkit slice, store, and localStorage persistence
├── types/
│   └── payment.js              # Centralized constants (statuses, card types, limits)
├── utils/
│   ├── cardFormatter.js        # Card type detection, spacing, masking, currency formatting
│   └── validation.js           # Pure validation functions for all form fields
├── App.jsx                     # Main vertical layout connecting Redux Provider & sections
├── index.css                   # Responsive styling (mobile 375px to desktop 1280px)
└── main.jsx                    # Application entry point
```

---

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### Installation & Setup
1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd <your-project-folder>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open the local URL shown in your terminal (usually `http://localhost:5173`).

4. **Build for production**
   ```bash
   npm run build
   ```

---

## Test Card Numbers
You can use any valid-length numbers matching these prefixes to test card detection:
- **Visa (16 digits, 3-digit CVV):** `4242 4242 4242 4242`
- **Mastercard (16 digits, 3-digit CVV):** `5100 1234 5678 9012`
- **American Express (15 digits, 4-digit CVV):** `3782 8224 6310 005`

---

## Assumptions Made
- **Client-Side Simulation:** Since no real payment processor or backend is required, card authorization is simulated locally in `src/services/mockGateway.js`.
- **Sensitive Data Handling:** Raw card numbers and CVVs are never saved to `localStorage`; only masked card numbers (`•••• •••• •••• 4242`) and non-sensitive metadata are persisted in transaction history.
- **Validation Scope:** Card number validation checks prefix detection and exact digit length (15 for Amex, 16 for others) rather than strict Luhn checksum validation so any test card number can be tried easily.
- **Amount Limit:** Maximum single transaction amount is capped at `1,000,000` for form validation sanity.