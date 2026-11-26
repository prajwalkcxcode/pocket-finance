# pocket. — Personal Financial Management Platform

A private, offline-first personal finance management platform and financial assistant built for desktop browsers, mobile devices, PWA, and Android home-screen with native Jetpack Glance widgets.

---

## 🌟 Key Features

### 1. Multi-Account Balance Management
- Track balances across **Cash in Hand**, **Bank Accounts**, **eSewa**, **Khalti**, and custom wallets.
- **Combined Balance**: Real-time aggregation of total liquid net worth without double counting.
- **Internal Transfers**: Safely move funds between accounts (e.g., Bank → eSewa) without distorting income or expense stats.
- **Reconciliation / Manual Adjustment**: Compare application balances with real bank/wallet statements and record audit adjustments.

### 2. Accounting Rules & Financial Integrity
- **Integer Math**: Stored in paisa (`1 NPR = 100 paisa`) to eliminate floating-point precision errors.
- **Debt Principles**:
  - Borrowing increases liquid account balance and increases outstanding liabilities.
  - Repaying reduces liquid account balance and decreases liabilities.
  - Lending reduces liquid account balance and logs a receivable.
  - Collecting debt increases liquid balance and reduces receivables.
- **Reserved Funds**: Upcoming scheduled bills and debt obligations are protected in the Money Planner without prematurely debiting bank accounts.

### 3. Money Planner — "Make It Last"
- Computes safe daily spending allowances based on days remaining until your next allowance/salary.
- **Dynamic Calculation**: `Flexible Spending = Total Liquid - Reserved Bills - Emergency Cushion - Goal Savings`.
- **Interactive Scenarios**:
  - What if I spend extra today?
  - What if my allowance arrives late?
  - What if I cut unnecessary daily expenses?

### 4. Smart Money Suite (All 8 Features)
1. **Can I Afford This?**: Real-time affordability evaluator assessing impact on reserved funds.
2. **Upcoming Payments**: Invoice scheduler with reminders and automatic expense logging when marked as paid.
3. **Spending Behaviour Analysis**: Discretionary vs. essential spending breakdowns.
4. **No-Spend Challenge**: 3, 7, 14, and 30-day streak tracker with essential expense exemption.
5. **Financial Forecasting & Insights**: Recharts-powered interactive analytics across 6 dimensions.
6. **Borrowed and Lent Money**: Double-entry ledger with partial repayments and overdue notifications.
7. **Multiple Accounts**: Full CRUD, color customizers, and account reconciliation.
8. **Monthly Financial Reports & CSV Export**: Portable CSV data generation and instant local downloads.

### 5. Native Android Home-Screen Widget (Jetpack Glance)
- **Small (2x1 / 2x2)**: Total balance, today's spending, and safe daily spending limit.
- **Medium (4x1 / 4x2)**: Total balance, today's expenses, spendable balance, next allowance countdown, and "+ Add Expense" action.
- **Large (4x3 / 4x4)**: Total balance, individual account breakdown (Cash, Bank, eSewa, Khalti), recent transactions, safe daily allowance, and quick entry shortcuts.
- **Deep Linking**: `pocket://action/add-expense` and `pocket://action/add-income` trigger instant entry dialogs directly from the home screen.

### 6. Offline-First Architecture
- **Dexie.js + IndexedDB**: Persistent browser and mobile storage.
- **Full JSON Backup & Restore**: Download or upload complete state anytime.
- **Progressive Web App**: Offline application shell cached via Service Worker.

---

## 🚀 Running the Project

### Web / Desktop / PWA Development
```bash
# Start local Vite development server
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview
```

### Android Native & Widget Build
```bash
# Sync web build to Android assets
npx cap sync android

# Open Android Studio to build APK or run on emulator/device
npx cap open android
```

---

## 📱 Tech Stack
- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS v4 (Deep charcoal dark mode & off-white light mode)
- **State**: Zustand
- **Database**: Dexie.js (IndexedDB)
- **Mobile Container**: Capacitor
- **Android Widget**: Kotlin + Jetpack Glance Compose
- **Visuals & Charts**: Lucide React + Recharts + Framer Motion
