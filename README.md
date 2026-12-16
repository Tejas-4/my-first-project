# Intelligent Purchase Management System (IPMS)

A React-based procurement management dashboard that demonstrates a structured purchasing workflow — from raising a purchase request to reviewing approvals, comparing vendors, creating purchase orders, and viewing procurement reports.

> **Project status:** Frontend demo / learning project. The application uses client-side React state and sample data. It is not connected to a production backend, live supplier systems, email services, or a real approval engine.

## Overview

IPMS brings common procurement activities into one workspace. It is designed to make the purchasing process easier to follow, give users visibility into vendor options, and present procurement information through a dashboard.

## Features

- **Dashboard** — procurement overview and quick navigation to the main modules.
- **Purchase Requests** — create and review requests with item, quantity, budget, delivery and business-reason details.
- **Approval Management** — review pending requests, approve or reject them, and add remarks.
- **Vendor Management** — add and manage supplier records, search and filter vendors, and compare supplier information.
- **Purchase Orders** — create purchase orders from approved requests, assign a vendor, and review order status.
- **Reports & Analytics** — view procurement summaries and vendor-performance information.
- **Settings** — explore workspace, profile, notification and approval-rule settings.
- **Theme support** — light and dark appearance options.
- **Role-based navigation** — the interface includes role-oriented page access.

## Procurement workflow

1. Create a purchase request.
2. Review the request in Approval Management.
3. Approve or reject the request and optionally add a remark.
4. Compare available vendors and select a suitable supplier.
5. Create a purchase order from an approved request.
6. Review procurement and vendor information in Reports & Analytics.

The workflow is demonstrated in the frontend; it does not trigger real purchasing or supplier communication.

## Tech stack

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- JavaScript (ES modules)
- CSS

## Run locally

### Prerequisites

- [Node.js](https://nodejs.org/) (a current LTS release is recommended)
- npm (included with Node.js)
- Git

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/Tejas-4/my-first-project.git
   ```

2. Move into the project folder:

   ```bash
   cd my-first-project
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed in the terminal (Vite normally uses `http://localhost:5173`).

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Live demo

The project is configured for GitHub Pages:

**[Open the IPMS live demo](https://tejas-4.github.io/my-first-project/)**

The live demo is a static frontend. Each visitor uses their own browser session; there is no shared database or multi-user synchronization.

## Project structure

```text
my-first-project/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── ApprovalManagement.jsx
│   ├── ApprovalManagement.css
│   ├── PurchaseRequests.jsx
│   ├── PurchaseRequests.css
│   ├── PurchaseOrders.jsx
│   ├── PurchaseOrders.css
│   ├── VendorManagement.jsx
│   ├── VendorManagement.css
│   ├── ReportsAnalytics.jsx
│   ├── ReportsAnalytics.css
│   ├── Settings.jsx
│   ├── Settings.css
│   ├── Theme.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Deployment

GitHub Actions is configured to build the Vite application and publish the generated `dist/` directory to GitHub Pages whenever changes are pushed to the `main` branch.

Workflow file: `.github/workflows/deploy.yml`

## Notes and limitations

- This is a demonstration project for learning and showcasing a procurement workflow.
- Do not enter confidential business, supplier, financial, or personal information.
- A production version would need a secure backend, database, authentication, server-side authorization, audit logging, and integrations for notifications and supplier operations.
- Frontend role-based navigation is for demonstration and is not a security boundary.

## Future improvements

- Add a backend API and persistent database.
- Add secure authentication and server-side permissions.
- Persist request, vendor, approval and order history.
- Add real notification and follow-up integrations.
- Expand audit trails, reporting filters and export options.

## License

No license has been specified yet. Unless a license is added, the repository's contents are not automatically granted an open-source license.
