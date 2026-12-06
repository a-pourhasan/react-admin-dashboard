<div align="center">

<img src="public/orbinex-logo.svg" alt="Orbinex Logo" width="80" />

# Orbinex

### Modern React & TypeScript Admin Dashboard

Your business. Connected.

A responsive, performance-optimized business administration dashboard built with React, TypeScript, and Tailwind CSS.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-443E38?style=for-the-badge)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-729B1B?style=for-the-badge&logo=vitest&logoColor=white)

![Status](https://img.shields.io/badge/Status-Portfolio_Project-8B5CF6?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-63_Passing-brightgreen?style=flat-square)
![Build](https://img.shields.io/badge/Build-Passing-brightgreen?style=flat-square)
![ESLint](https://img.shields.io/badge/ESLint-Clean-brightgreen?style=flat-square)
![Responsive](https://img.shields.io/badge/Responsive-Design-success?style=flat-square)
![Theme](https://img.shields.io/badge/Theme-Dark%20%2F%20Light-6366F1?style=flat-square)

[Overview](#overview) ·
[Live Demo](#live-demo) ·
[Features](#features) ·
[Screenshots](#screenshots) ·
[Tech Stack](#tech-stack) ·
[Architecture](#architecture) ·
[Performance](#performance-optimization) ·
[Getting Started](#getting-started)

</div>

---

![Orbinex Dashboard](docs/screenshots/dashboard.jpg)

## Overview

Orbinex is a modern frontend administration dashboard designed for e-commerce and business management.

The application combines business performance visualization, user management, product inventory, order tracking, notification management, and persistent application preferences within a consistent and responsive interface.

Built with React and TypeScript, Orbinex demonstrates modular frontend architecture, type-safe state management, reusable interface components, runtime data validation, automated testing, and performance-conscious application development.

The project focuses on realistic administration workflows without requiring a backend or external services.

## Live Demo

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://orbinex-admin-dashboard.vercel.app/)

### Demo Account

Use the following credentials to explore the application:

| Field    | Value            |
| -------- | ---------------- |
| Email    | `demo@admin.com` |
| Password | `admin123`       |

### Animated Preview

Explore the application interface and its key interactions.

![Orbinex Animated Demo](docs/demo/live.gif)

## Features

### Dashboard & Data Visualization

- Business KPI cards for revenue, orders, customers, and products.
- Monthly performance and trend indicators.
- Interactive revenue area charts.
- Category sales bar charts.
- Recent order overview.
- Reactive currency formatting.
- Responsive chart layouts.

### User Management

- Searchable user directory.
- User status filtering.
- Sortable table columns.
- Configurable pagination.
- Role-based user badges.
- Account status indicators.
- User deletion with confirmation.
- Persistent user records.
- Empty and no-match states.

### Product & Inventory Management

- Responsive card-based product catalog.
- Product pricing and inventory information.
- Instant product search.
- Category and availability filtering.
- Product sorting.
- Configurable pagination.
- Stock availability indicators.
- Reactive USD and EUR price formatting.

### Order Management

- Dedicated order history page.
- Order identification and customer information.
- Searchable and sortable order records.
- Payment and fulfillment status filters.
- Configurable pagination.
- Order totals and timestamps.
- Color-coded status indicators.
- Persistent order data.

### Notification Center

- Dedicated notification management page.
- Reactive unread notification counter.
- Header notification badge.
- All, Unread, and Read filters.
- Mark notifications as read or unread.
- Mark all notifications as read.
- Individual notification deletion with confirmation.
- Persistent notification state.
- Distinct read and unread visual states.
- Empty and no-match states.

### Authentication

- Dedicated sign-in page.
- Pre-filled demo credentials.
- Validated sign-in form.
- Simulated authentication workflow.
- Protected dashboard routing.
- Persistent authentication state.
- Guest and authenticated route handling.
- Logout functionality.

### Settings & Preferences

- Read-only profile information.
- Editable workspace name.
- Persistent currency preferences.
- USD and EUR currency support.
- Light and dark appearance settings.
- Email notification preferences.
- Push notification preferences.
- Weekly report preferences.
- Save and reset functionality.
- Unsaved-change indicators.
- Storage failure feedback.

### User Experience

- Responsive administration layout.
- Collapsible sidebar navigation.
- Persistent dark and light themes.
- Header theme switcher.
- Consistent iconography.
- Reusable interface components.
- Accessible modal dialogs.
- Accessible route-loading indicators.
- Contextual feedback messages.
- Responsive tables and product grids.

## Screenshots

The screenshots and animated preview showcase an earlier version of the application. The current release includes additional features and improvements.

### Dashboard

|                     Dark Mode                     |                        Light Mode                        |
| :-----------------------------------------------: | :------------------------------------------------------: |
| ![Dark Dashboard](docs/screenshots/dashboard.jpg) | ![Light Dashboard](docs/screenshots/dashboard-light.jpg) |

### Management

|           User Management            |             Product Inventory              |
| :----------------------------------: | :----------------------------------------: |
| ![Users](docs/screenshots/users.jpg) | ![Products](docs/screenshots/products.jpg) |

|            Order Management            |          Settings & Preferences           |
| :------------------------------------: | :---------------------------------------: |
| ![Orders](docs/screenshots/orders.jpg) | ![Settings](docs/screenshots/setting.jpg) |

### Authentication

<p align="center">
  <img src="docs/screenshots/login.jpg" alt="Orbinex Sign In" width="80%" />
</p>

## Tech Stack

| Technology            | Purpose                                      |
| --------------------- | -------------------------------------------- |
| React                 | Frontend application development             |
| TypeScript            | Type-safe application development            |
| Vite                  | Development tooling and production builds    |
| Tailwind CSS          | Utility-first styling and responsive layouts |
| React Router          | Application navigation and protected routes  |
| Zustand               | State management and persistence             |
| TanStack Query        | Asynchronous data management                 |
| Zod                   | Runtime schema validation                    |
| React Hook Form       | Form management                              |
| Recharts              | Interactive data visualization               |
| Lucide React          | Application iconography                      |
| Vitest                | Automated testing                            |
| React Testing Library | Component and integration testing            |
| ESLint                | Static analysis and code quality             |
| Git & GitHub          | Version control                              |

## Architecture

Orbinex follows a modular frontend architecture focused on separation of concerns, reusable components, predictable state management, and maintainability.

### Project Structure

```text
src/
├── api/             # Simulated API and demo data
├── components/      # Shared application components
│   ├── charts/      # Data visualization components
│   ├── data/        # Reusable data-management components
│   ├── layout/      # Application shell and navigation
│   └── ui/          # Reusable interface primitives
├── hooks/           # Shared React hooks
├── lib/             # Currency and utility functions
├── pages/           # Application views
├── routes/          # Routing and access control
├── store/           # Zustand application stores
├── test/            # Testing infrastructure
└── types/           # TypeScript models and validation schemas
```

### Application Modules

| Module            | Responsibility                                           |
| ----------------- | -------------------------------------------------------- |
| Authentication    | Simulated sign-in, logout, and protected routing         |
| Dashboard         | Business KPIs and performance visualization              |
| Users             | User directory, filtering, sorting, and deletion         |
| Products          | Product catalog, pricing, and inventory presentation     |
| Orders            | Order history, payment and fulfillment status tracking   |
| Notifications     | Notification management and unread-state synchronization |
| Settings          | Workspace preferences, currency, and appearance          |
| Layout            | Sidebar, header, and responsive application shell        |
| State Management  | Typed stores, persistence, and hydration                 |
| Shared Components | Reusable tables, controls, dialogs, and feedback         |

### Architectural Principles

- Component-based React development.
- Type-safe TypeScript development.
- Modular application organization.
- Separation of interface and business state.
- Centralized domain stores.
- Runtime data validation.
- Reusable presentation components.
- Predictable state updates.
- Protected application navigation.
- Route-level code splitting.
- Automated regression testing.

## State Management & Persistence

Orbinex uses Zustand to manage application state and persist supported data across browser sessions.

### Persistent State

| Domain         | Persisted Data                                     |
| -------------- | -------------------------------------------------- |
| Authentication | Demo authentication state                          |
| Appearance     | Light and dark theme preferences                   |
| Users          | User records and deletion state                    |
| Products       | Product records                                    |
| Orders         | Order records                                      |
| Preferences    | Workspace, currency, and communication preferences |
| Notifications  | Notification records and read/unread state         |

### Persistence Reliability

- Typed domain models.
- Runtime schema validation with Zod.
- Stable record identifiers.
- Version-aware persistence.
- Safe storage hydration.
- Malformed-data handling.
- Seed-data fallback.
- Preservation of intentionally empty collections.
- Storage-write failure feedback.

Application data is stored locally in the browser. Changes are not synchronized with a backend or across devices.

## Reusable Components

Orbinex provides shared components and hooks for consistent record-management workflows.

| Component              | Responsibility                                   |
| ---------------------- | ------------------------------------------------ |
| `DataTable`            | Typed and sortable record tables                 |
| `TableToolbar`         | Search, filters, and table controls              |
| `useTableControls`     | Search, sorting, filtering, and pagination logic |
| `Pagination`           | Reusable pagination controls                     |
| `Modal`                | Accessible dialogs and confirmations             |
| `EmptyState`           | Empty collection and no-match feedback           |
| `FeedbackMessage`      | Contextual application feedback                  |
| `PersistenceNotice`    | Storage failure notifications                    |
| `RouteLoadingFallback` | Accessible asynchronous route-loading feedback   |

Shared components reduce duplication while maintaining consistent interaction patterns across application views.

## UI & Design System

Orbinex combines Tailwind CSS and Lucide React to maintain a consistent visual identity across the application.

### Interface Design

- Clean and modern administration interface.
- Consistent spacing and typography.
- Reusable cards, tables, and interface controls.
- Color-coded status indicators.
- Responsive data visualization.
- Consistent iconography.
- Adaptive sidebar navigation.
- Accessible interaction feedback.

### Theme Management

The application supports both light and dark themes.

- Application-wide theme switching.
- Theme controls in the header.
- Appearance preferences in settings.
- Persistent theme state.
- Consistent styling across application views.

### Responsive Layout

The interface adapts to different screen sizes through responsive layouts, flexible content grids, scrollable tables, and collapsible navigation.

## Data Visualization

Orbinex uses Recharts to present business performance through interactive charts and KPI cards.

| Visualization      | Purpose                                 |
| ------------------ | --------------------------------------- |
| Revenue KPI        | Display overall revenue                 |
| Orders KPI         | Display order volume                    |
| Customers KPI      | Display customer metrics                |
| Products KPI       | Display catalog metrics                 |
| Revenue Area Chart | Visualize revenue trends                |
| Category Bar Chart | Compare sales across product categories |
| Trend Indicators   | Display monthly performance changes     |

Business metrics and historical chart data are based on simulated datasets intended for demonstration purposes.

## Currency Management

Orbinex supports reactive currency formatting across monetary values.

| Currency  | Code |
| --------- | ---- |
| US Dollar | USD  |
| Euro      | EUR  |

### Implementation

- USD-based canonical monetary values.
- Reactive currency preference management.
- Consistent monetary formatting.
- Currency-aware revenue charts and tooltips.
- Currency-aware product pricing.
- Currency-aware order totals.
- Persistent currency selection.

The application uses a fixed demonstration exchange rate of `1 USD = 0.92 EUR`.

Live exchange-rate services are not integrated.

## Performance Optimization

Orbinex uses route-based code splitting and lazy loading to reduce unnecessary initial JavaScript loading.

### Optimization Strategies

- Lazy-loaded application routes.
- Asynchronous page loading.
- Lazy-loaded authenticated application shell.
- Accessible loading fallbacks.
- Dashboard-specific chart loading.
- Separation of authentication logic from business fixtures.
- Production-optimized Vite builds.

### Production Bundle Comparison

| Measurement                       |    Before |     After |
| --------------------------------- | --------: | --------: |
| Sign-in route JavaScript          | 824.07 kB | 391.04 kB |
| Sign-in route JavaScript (gzip)   | 247.12 kB | 122.14 kB |
| Dashboard route JavaScript        | 824.07 kB | 747.26 kB |
| Dashboard route JavaScript (gzip) | 247.12 kB | 225.12 kB |
| Largest JavaScript chunk          | 824.07 kB | 374.71 kB |
| Total generated JavaScript        | 824.07 kB | 831.30 kB |
| Total generated JavaScript (gzip) | 247.12 kB | 257.08 kB |

### Optimization Results

- Approximately **52.5% less JavaScript required by the sign-in route**.
- Approximately **50.6% reduction in gzipped sign-in JavaScript**.
- Approximately **9.3% less JavaScript required by the dashboard route**.
- Approximately **54.5% reduction in the largest JavaScript chunk**.
- Largest JavaScript chunk reduced to approximately **374.71 kB**.

These measurements are based on production build assets and their required route dependencies, rather than real-world network benchmarks.

The optimization prioritizes initial loading efficiency. Total generated JavaScript is slightly larger due to code-splitting overhead.

## Testing & Quality Assurance

Orbinex includes automated tests using Vitest and React Testing Library.

### Validation Results

| Check                  | Result     |
| ---------------------- | ---------- |
| Automated Tests        | 63 passing |
| Test Files             | 15         |
| ESLint                 | Passed     |
| TypeScript Compilation | Passed     |
| Production Build       | Passed     |

### Test Coverage Areas

- Authentication and protected routing.
- Authentication and theme persistence.
- Business data stores.
- Storage hydration and validation.
- Storage failure handling.
- Currency conversion and formatting.
- Persistent application preferences.
- Shared table controls.
- Search, sorting, filtering, and pagination.
- Accessible modal behavior.
- Notification management.
- Notification badge synchronization.
- Accessible route-loading feedback.
- Application feature regression tests.

### Run Automated Tests

```bash
npm run test:run
```

### Run Static Analysis

```bash
npm run lint
```

### Verify Production Build

```bash
npm run build
```

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js compatible with the project's dependencies.
- npm.
- Git.

### Installation

Clone the repository:

```bash
git clone https://github.com/a-pourhasan/react-admin-dashboard.git
```

Navigate to the project directory:

```bash
cd react-admin-dashboard
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the local application URL displayed in your terminal.

Sign in using the demo credentials:

```text
Email: demo@admin.com
Password: admin123
```

No backend services or environment variables are required.

## Available Scripts

| Command            | Description                                          |
| ------------------ | ---------------------------------------------------- |
| `npm run dev`      | Start the development server                         |
| `npm run build`    | Compile TypeScript and generate the production build |
| `npm run preview`  | Preview the production build locally                 |
| `npm run lint`     | Run ESLint                                           |
| `npm run test`     | Run tests in watch mode                              |
| `npm run test:run` | Run the automated test suite                         |

## Deployment

Orbinex is configured for static deployment on Vercel.

| Configuration         | Value                     |
| --------------------- | ------------------------- |
| Framework Preset      | Vite                      |
| Root Directory        | Repository root           |
| Build Command         | `npm run build`           |
| Output Directory      | `dist`                    |
| Environment Variables | Not required              |
| Routing               | SPA rewrite configuration |

To preview the production build locally:

```bash
npm run build
npm run preview
```

## Documentation & Media

Application screenshots and animated demonstrations are organized in the `docs/` directory.

```text
docs/
├── demo/
│   └── live.gif
└── screenshots/
    ├── dashboard-light.jpg
    ├── dashboard.jpg
    ├── login.jpg
    ├── orders.jpg
    ├── products.jpg
    ├── setting.jpg
    └── users.jpg
```

## Demo Scope & Limitations

Orbinex is a frontend portfolio project designed to demonstrate modern administration interfaces and common business management workflows.

The application intentionally operates without a production backend.

### Current Limitations

- Authentication is simulated and does not provide production-grade security.
- User roles are demonstration attributes rather than enforced backend permissions.
- User management supports browsing and deletion, not full CRUD.
- Product inventory and order management use simulated records and do not provide full CRUD workflows.
- Profile information is read-only.
- Application data is stored locally in the browser.
- Data is not synchronized across users or devices.
- Notifications are simulated.
- Email and push preferences do not trigger real message delivery.
- Weekly report preferences do not schedule real reports.
- Currency conversion uses a fixed demonstration exchange rate.
- Business metrics are based on demonstration datasets.
- No real payment processing or external business integrations are provided.

The provided demo credentials are intended exclusively for exploring the application.

## Project Goals

Orbinex was developed as a frontend portfolio project to demonstrate practical software engineering skills, including:

- Modern React application development.
- Type-safe development with TypeScript.
- Modular frontend architecture.
- Predictable state management.
- Runtime data validation.
- Persistent application state.
- Reusable UI components.
- Responsive interface design.
- Interactive data visualization.
- Administration dashboard development.
- Accessible user interactions.
- Automated component and integration testing.
- Production bundle optimization.
- Static deployment readiness.
- Professional project documentation.

---

<div align="center">

<img src="public/orbinex-logo.svg" alt="Orbinex Logo" width="48" />

### Orbinex

**Modern React & TypeScript Admin Dashboard**

Your business. Connected.

Built with React, TypeScript, and Tailwind CSS.

</div>
