# 📄 Invoice Generator — All Native Design

A simple, print-ready **Invoice & Quotation generator** built with React + Vite.
Fill in your details in a clean edit form, preview the final document, and print or save it as a PDF directly from the browser — no backend required.

![Invoice Generator](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple) ![License](https://img.shields.io/badge/status-active-brightgreen)

---

## ✨ Features

- **Two document types in one app** — switch instantly between:
  - 🧾 **Invoice** — with bank payment details and a "Thank you" footer
  - 📋 **Quotation** — with a "Prepared By" block and an "Authorized Signature" line
- **Editable company info** — name, tagline, phone numbers, email, address, and logo (with adjustable logo size)
- **Line items table** — add/remove services, auto-calculated subtotal, discount, and total
- **Bank / payment details** — editable account holder, bank name, and account number
- **Signature & seal upload** — upload a signature image (auto transparent via multiply blend) and a company seal
- **Smart number formatting** — all numeric values (phone numbers, invoice numbers, amounts, account numbers) automatically render in **Noto Serif** for a polished, professional look
- **Print-ready layout** — one click to print or "Save as PDF" straight from the browser, styled specifically for A4 print
- **Fully responsive** — usable on both desktop and mobile

---

## 🖥️ Tech Stack

| Tool | Purpose |
|---|---|
| [React 18](https://react.dev) | UI library |
| [Vite 5](https://vitejs.dev) | Dev server & build tool |
| Plain CSS (in-component) | Styling — no external CSS framework needed |

---

## 📂 Project Structure

```
invoice-app/
├── index.html              # App entry HTML
├── package.json            # Dependencies & scripts
├── vite.config.js          # Vite configuration
├── vercel.json             # Vercel SPA routing config
└── src/
    ├── main.jsx             # React entry point
    └── invoice_generator.jsx # Main Invoice/Quotation component
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/preveen-oshadha/invoice_generator.git
cd invoice_generator
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the dev server
```bash
npm run dev
```
Open the printed local URL (usually `http://localhost:5173`) in your browser.

### 4. Build for production
```bash
npm run build
```
The production-ready files will be in the `dist/` folder.

---

## ☁️ Deploying to Vercel

This project is pre-configured for Vercel (via `vercel.json`).

**Option A — GitHub (recommended)**
1. Push this repo to GitHub (already done ✅).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import this repository.
3. Vercel auto-detects the Vite framework — just click **Deploy**.

**Option B — Vercel CLI**
```bash
npm install -g vercel
vercel
```
Follow the prompts — you'll get a live URL in under a minute.

---

## 🧾 Usage

1. Open the app and go to the **Edit Details** tab.
2. Choose the document type: **Invoice** or **Quotation**.
3. Fill in:
   - Company details (name, phone, email, address, logo)
   - Invoice/Quotation number and date
   - Customer details
   - Line items (description + charge)
   - Discount (optional)
   - Bank details (for invoices) — auto-swapped to "Prepared By" for quotations
   - Signature image (optional)
4. Switch to the **Preview** tab to review the final layout.
5. Click **🖨️ Print / Save PDF** to print or export as a PDF.

---

## 🎨 Customization

- **Colors & branding**: update the CSS variables inside `invoice_generator.jsx` (`#1a1a2e`, `#f0c040`, `#d6ac3e`, `#692e79`) to match your brand.
- **Default company/bank info**: edit the `defaultCompany` and `defaultBilling` objects at the top of `invoice_generator.jsx`.
- **Fonts**: numbers use `Noto Serif` (loaded via Google Fonts import in the component's `<style>` block); body text uses `Georgia` for the print preview.

---

## 📌 Notes

- All data is kept in component state only — nothing is saved to a database, so refreshing the page resets the form.
- Designed for A4 printing with 15mm margins (`@page` print rule).

---

## 📜 License

This project is private/internal to **All Native Design**. All rights reserved.
