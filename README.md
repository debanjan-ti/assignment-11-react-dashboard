# Assignment 11 — React Analytics Dashboard

An order management analytics dashboard (*CommercePulse*) built with **Material UI** and **Recharts**, displaying INR (`₹`) metrics, interactive charts, colored order status badges, and live multi-criteria filters.

## Links
- **Planned Repository:** https://github.com/debanjan-ti/assignment-11-react-dashboard
- **Planned Deployment:** https://debanjan-ti.github.io/assignment-11-react-dashboard/

## Features
- **KPI Widgets**: Revenue (`₹`), Sales (units), Orders (with completion %), and unique Customers
- **Line Chart** (Recharts): dual-axis Revenue & Sales trend (excludes cancelled orders)
- **Pie Chart** (Recharts): Order Status breakdown
- Colored Material UI status chips: `Completed`, `Processing`, `Pending`, `Cancelled`
- **Recent Orders Table**: paginated MUI table with 48 realistic orders spanning the last 90 days
- **Live Filters**: Date Range presets (`7d`, `30d`, `90d`, `All Time`) + custom `From`/`To` dates, Category, Status, and Reset
- **Light / Dark Theme Toggle** via Material UI `ThemeProvider` (persisted in `localStorage`)

## Tech Stack
- React 18
- Material UI (`@mui/material`, `@mui/icons-material`)
- Recharts
- Vite 6

## Run Locally
```bash
npm install
npm run dev
```
