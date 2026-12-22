# CertiVerify — Digital Certificate Verification System

A modern, responsive web application for issuing, managing, uploading, previewing, and verifying digital certificates with QR code support and an administrator review console.

## Features

- **Public Verification Portal (`/verify`)**: Verify credentials instantly by Certificate ID, direct link, or QR code scan, with verification status banners, expiry alerts, printable results, and recent lookup history.
- **QR Code Generation & Scanning**: Generate scannable verification QR codes on certificates and scan them via camera (`BarcodeDetector`), QR image upload, or manual payload input.
- **Credential Holder Dashboard (`/dashboard`)**: View KPI metrics, status breakdown charts, recent verification activity, and quick actions.
- **Certificate Upload (`/upload`)**: Multi-step credential submission flow supporting PDF, JPG, and PNG previews with validation.
- **Certificate Preview & Details**: Expandable preview modal with metadata inspection, print support, and downloadable certificate template.
- **Admin Console (`/admin/dashboard`)**: Approve or reject pending credentials, manage demo users with search and status toggles, view category analytics, and export audit logs as CSV.
- **Institution Management (`/institutions`)**: Manage partner institutions and accreditation records.
- **User Profile (`/profile`)**: Edit profile details, upload/remove avatar, configure notification preferences, and update password.
- **Light & Dark Themes**: Built-in theme toggle persisted in LocalStorage.
- **Optional Backend API & DB Schema**: Ready-to-extend Node HTTP API (`server/index.js`), env-based database config (`server/db.js`), and PostgreSQL-compatible schema (`server/schema.sql`).

## Tech Stack

- **Frontend**: React 19, Vite 6, React Router 7
- **UI & Charts**: Custom CSS design system, Lucide React icons, Recharts
- **QR Codes**: `qrcode.react` + browser `BarcodeDetector` API
- **Persistence**: LocalStorage (demo mode) + optional Node API / PostgreSQL schema

## Project Structure

```text
├── public/ / index.html
├── server/                     # Optional backend API & DB schema (on api/db branches)
│   ├── index.js                # Node HTTP API server
│   ├── db.js                   # Env-based DB config & health helper
│   └── schema.sql              # Relational SQL schema
├── src/
│   ├── components/
│   │   ├── certificates/       # Preview card, detail modal, QR scanner
│   │   ├── common/             # Button, Card, Modal, StatusBadge, ErrorBoundary, etc.
│   │   ├── dashboard/          # StatCard, ActivityTimeline
│   │   ├── forms/              # FormInput, PasswordInput
│   │   └── layout/             # Navbar, Footer
│   ├── config/env.js           # Centralized Vite env configuration
│   ├── constants/index.js      # Shared roles, statuses, and routes
│   ├── context/                # AuthContext, ThemeContext, ToastContext
│   ├── data/mockData.js        # Initial demo seed data
│   ├── layouts/                # PublicLayout, DashboardLayout
│   ├── pages/
│   │   ├── admin/              # AdminDashboardPage
│   │   ├── auth/               # LoginPage, RegisterPage, AdminLoginPage
│   │   ├── institution/        # InstitutionManagementPage
│   │   ├── public/             # LandingPage, VerifyPortalPage
│   │   └── user/               # UserDashboardPage, UploadCertificatePage, etc.
│   ├── routes/AppRoutes.jsx    # Application routes & role guards
│   ├── services/               # authService, certificateService, institutionService, storageService
│   └── utils/                  # formatters, validators, certificateGenerator
├── .env.example
├── package.json
└── vite.config.js
```

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** 9+

### Installation

```bash
git clone https://github.com/dhanusrid/Digital-Certificate-Verification-System.git
cd Digital-Certificate-Verification-System
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and adjust values as needed:

```bash
cp .env.example .env
```

```env
VITE_APP_NAME=CertiVerify
VITE_API_BASE_URL=http://localhost:5000/api
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Demo Accounts

- **Credential Holder Login (`/login`)**: Use the **Auto-fill Demo User** button on the login screen (`aarav.mehta@certiverify.demo` / `User@123`).
- **Admin Login (`/admin/login`)**: Use the demo admin credentials shown on the admin login page.

> **Note**: Local demo authentication stores data in browser `localStorage` and is intended for demonstration only. For production deployments, connect the frontend to a secured backend API and database.

## License

This project is maintained by [dhanusrid](https://github.com/dhanusrid/Digital-Certificate-Verification-System).
