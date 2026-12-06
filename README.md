<div align="center">

<img src="public/orbinex-logo.svg" alt="Orbinex logo" width="80" />

# Orbinex

### Modern React & TypeScript Admin Dashboard

Your business. Connected.

A modern, responsive business administration dashboard built with React, TypeScript, and Tailwind CSS.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white)

![Status](https://img.shields.io/badge/Status-Portfolio_Project-8B5CF6?style=flat-square)
![Responsive](https://img.shields.io/badge/Responsive-Design-success?style=flat-square)
![Theme](https://img.shields.io/badge/Theme-Dark%20%2F%20Light-6366F1?style=flat-square)

[Overview](#overview) ·
[Live Demo](#live-demo) ·
[Features](#features) ·
[Screenshots](#screenshots) ·
[Tech Stack](#tech-stack) ·
[Getting Started](#getting-started)

</div>

---

![Orbinex Dashboard](docs/screenshots/dashboard.jpg)

## Overview

Orbinex is a modern frontend administration dashboard designed for e-commerce and business management.

The application combines business analytics, user management, product inventory, order tracking, and account settings within a consistent and responsive interface.

The project demonstrates React and TypeScript development, modular frontend architecture, interactive data visualization, theme management, and practical administration workflows.

## Live Demo

Live deployment is coming soon.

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

### Dashboard & Analytics

- Business KPI cards for revenue, orders, customers, and products.
- Monthly performance and trend indicators.
- Interactive revenue area charts.
- Category sales bar charts.
- Business performance visualization.
- Responsive chart layouts.

### User Management

- Searchable user directory.
- User creation and deletion.
- Paginated user listings.
- Role-based user badges.
- Account status indicators.
- Admin, Editor, and Viewer roles.
- Active, Pending, and Inactive account statuses.

### Product & Inventory Management

- Card-based product catalog.
- Product pricing and inventory information.
- Instant product search.
- Category-based filtering.
- Stock availability indicators.
- In Stock, Low Stock, and Out of Stock statuses.
- Responsive product grid.

### Order Management

- Dedicated order history page.
- Order identification and customer information.
- Order totals and dates.
- Color-coded order status badges.
- Completed, Shipped, Processing, and Cancelled statuses.

### Authentication

- Dedicated sign-in page.
- Pre-filled demo credentials.
- Protected dashboard routing.
- Authentication-based application access.

### Account & System Settings

- Personal profile management.
- Theme preferences.
- Email notification preferences.
- Push notification preferences.
- Weekly report preferences.

### User Experience

- Responsive administration layout.
- Collapsible sidebar navigation.
- Dark and light themes.
- Persistent theme preferences.
- Header theme switcher.
- Consistent iconography.
- Modular and reusable interface components.

## Screenshots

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

| Technology        | Purpose                                |
| ----------------- | -------------------------------------- |
| React             | Frontend application development       |
| TypeScript        | Type-safe application development      |
| Tailwind CSS      | Responsive layouts and utility styling |
| Lucide React      | Application icons                      |
| Area & Bar Charts | Interactive data visualization         |
| Git & GitHub      | Version control                        |

## Architecture

Orbinex follows a modular frontend approach focused on reusable components, independent application views, and separation of interface responsibilities.

### Application Modules

| Module         | Responsibility                                               |
| -------------- | ------------------------------------------------------------ |
| Authentication | Sign-in interface and protected application access           |
| Dashboard      | Business KPIs, revenue charts, and performance visualization |
| Users          | User directory, roles, statuses, and management actions      |
| Products       | Product catalog, inventory, search, and category filtering   |
| Orders         | Order history, customer information, and status tracking     |
| Settings       | Profile, appearance, and notification preferences            |
| Layout         | Sidebar navigation, header, and responsive application shell |

### Architectural Principles

- Component-based React development.
- Type-safe development with TypeScript.
- Modular application organization.
- Reusable interface components.
- Separation of application views.
- Responsive layout design.
- Consistent styling with Tailwind CSS.
- Centralized theme preferences.
- Protected application navigation.

## UI & Design System

Orbinex combines Tailwind CSS and Lucide React to maintain a consistent visual identity across the application.

### Interface Design

- Clean and modern administration interface.
- Consistent spacing and typography.
- Reusable cards, tables, and interface controls.
- Color-coded status indicators.
- Responsive data visualization.
- Consistent iconography using Lucide React.
- Adaptive sidebar navigation.

### Theme Management

The application supports both light and dark themes.

- Application-wide theme switching.
- Theme controls in the header.
- Theme preferences in the settings page.
- Persistent appearance preferences.
- Consistent styling across application views.

### Responsive Layout

The interface adapts to different screen sizes through responsive layouts, flexible content grids, and collapsible navigation.

## Data Visualization

Orbinex presents business performance through KPI cards and interactive charts.

| Visualization      | Purpose                                 |
| ------------------ | --------------------------------------- |
| Revenue KPI        | Display overall revenue                 |
| Orders KPI         | Display order volume                    |
| Customers KPI      | Display customer metrics                |
| Products KPI       | Display catalog metrics                 |
| Revenue Area Chart | Visualize revenue trends                |
| Category Bar Chart | Compare sales across product categories |
| Trend Indicators   | Display monthly performance changes     |

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js compatible with the project's dependencies.
- npm.
- Git.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/a-pourhasan/react-admin-dashboard.git
   ```

2. Navigate to the project directory:

   ```bash
   cd react-admin-dashboard
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server using the development script defined in `package.json`.

5. Open the local application URL displayed in your terminal.

6. Sign in using the demo credentials:

   ```text
   Email: demo@admin.com
   Password: admin123
   ```

## Documentation & Media

Application screenshots and animated demonstrations are organized in the `docs/` directory.

```text
docs/
├── demo/
│   └── live.gif
└── screenshots/
    ├── dashboard.jpg
    ├── dashboard-light.jpg
    ├── login.jpg
    ├── orders.jpg
    ├── products.jpg
    ├── setting.jpg
    └── users.jpg
```

## Demo Scope

Orbinex is a frontend portfolio project designed to demonstrate administration interfaces and common business management workflows.

The provided demo credentials are intended for exploring the application and should not be treated as production-grade authentication credentials.

The dashboard focuses on frontend implementation, interface interactions, responsive design, and business data presentation.

## Project Goals

Orbinex was developed as a frontend portfolio project to demonstrate practical software engineering skills, including:

- Modern React application development.
- Type-safe development with TypeScript.
- Modular frontend architecture.
- Reusable UI components.
- Responsive interface design.
- Administration dashboard development.
- Interactive data visualization.
- User management workflows.
- Product inventory management.
- Order tracking interfaces.
- Authentication interfaces and protected routing.
- Theme management.
- Professional project documentation.

---

<div align="center">

### Orbinex

**Modern React & TypeScript Admin Dashboard**

Built with React, TypeScript, and Tailwind CSS.

</div>
