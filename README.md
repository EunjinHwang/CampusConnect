# CampusConnect

### Campus Events & Merchandise Store

**Team:** ATOM-E2 – Group 4  
**Institution:** Fanshawe College  
**Course:** INFO-5103 – Managing Software Projects Applied 2  
**Semester:** Fall 2026  
**Version:** 0.1.0

## Project Overview

CampusConnect is a web application designed to improve campus engagement by combining event management and merchandise shopping into one centralized platform.

Students can discover campus events, register for activities, set reminders, and purchase merchandise. Event organizers can create events, manage registrations, and track attendance. Administrators can manage merchandise inventory and customer orders.

## Main Features

| # | Feature | Description |
|---|---|---|
| 1 | Event Discovery | Browse upcoming campus events and view event details. |
| 2 | Search and Filtering | Find events by name, location, category, and date. |
| 3 | Event Registration | Register for events and manage personal registrations. |
| 4 | Event Management | Create, edit, save drafts, and publish events. |
| 5 | Event Reminders | Schedule reminders and receive in-app notifications. |
| 6 | Attendance Management | Check in registered attendees and manage attendance. |
| 7 | Merchandise Store | Browse, search, filter, and view merchandise details. |
| 8 | Shopping Cart | Add products, update quantities, remove items, and calculate totals. |
| 9 | Order Placement | Complete simulated checkout and view order history. |
| 10 | Administration | Manage merchandise, inventory, and order statuses. |

## User Roles

- **Student:** Discover events, register, manage reminders, and purchase merchandise.
- **Organizer:** Create and manage events, registrations, and attendance.
- **Administrator:** Manage merchandise, inventory, orders, and administrative features.

## Technology Stack

| Technology | Tested Version |
|---|---|
| Node.js | 22.19.0 |
| npm | 10.9.3 |
| React | 18.3.1 |
| React Router | 6.30.6 |
| Vite | 5.4.21 |
| Tailwind CSS | 4.3.3 |
| Supabase JavaScript | 2.117.3 |
| Supabase CLI | 2.120.0 |
| Zustand | 4.5.7 |
| Bricolage Grotesque | 5.3.0 |
| Database | PostgreSQL through Supabase |

## System Architecture

CampusConnect uses a client-server architecture.

- React provides the user interface.
- React Router manages application navigation.
- Zustand manages shopping cart state.
- Supabase provides authentication and database services.
- PostgreSQL stores application records.
- Row-level security controls access to protected database records.
- Database functions support registration and merchandise order operations.

## Installation and Setup

### Prerequisites

- Node.js 22
- npm
- Git
- A configured Supabase project

### 1. Clone the repository

`git clone https://github.com/EunjinHwang/CampusConnect.git`

### 2. Navigate to the project directory

`cd CampusConnect`

### 3. Install dependencies

`npm ci`

### 4. Configure environment variables

Create a `.env.local` file in the project root with the following variables:

`VITE_SUPABASE_URL=your_supabase_project_url`

`VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key`

Use the publishable client key from your Supabase project. Never expose database passwords, secret keys, or service-role credentials.

### 5. Configure the database

For a new Supabase environment, review and apply the SQL migrations located in `supabase/migrations` in chronological order.

Do not manually reapply migrations that have already been deployed to the shared database.

### 6. Start the application

`npm run dev`

Open the local URL displayed in the terminal, normally:

http://localhost:5173

### 7. Build for production

`npm run build`

To preview the production build:

`npm run preview`

## Project Structure

| Directory | Purpose |
|---|---|
| `src/components` | Reusable interface components |
| `src/pages` | Application pages |
| `src/context` | Authentication context |
| `src/lib` | Supabase configuration and utility functions |
| `src/store` | Shopping cart state management |
| `public` | Static application assets |
| `supabase/migrations` | Database schema and migrations |

## Security and Validation

CampusConnect includes authentication, role-based access, database row-level security, form validation, inventory validation, and error handling.

## Testing

Manual functionality testing includes:

- Event discovery, searching, and filtering.
- Event registration and cancellation.
- Event creation and management.
- Reminder scheduling and notification display.
- Attendance check-in and undo check-in.
- Merchandise browsing and shopping cart operations.
- Simulated checkout and order history.
- Administrative merchandise and order management.
- Production build verification.

## Known Limitations

- Checkout uses simulated payments. No real financial transactions are processed.
- Event reminders are displayed within the application. Background push notifications and email delivery are not implemented.
- Dependency security warnings require further review.
- Production bundle optimization remains a future improvement.

The event reminder database migration has been deployed to the shared Supabase environment. The associated notification interface is included in PR #11 and requires merging into the main branch.

## Future Improvements

- Real payment gateway integration.
- Email and mobile push notifications.
- Enhanced reporting and analytics.
- Automated functionality and security testing.
- Improved performance and accessibility.

## Development Team

CampusConnect was developed by ATOM-E2, a six-member student development team at Fanshawe College.

The team used GitHub for source control and ClickUp for Agile project management across five development sprints.

## Source Code

https://github.com/EunjinHwang/CampusConnect

## Acknowledgements

Developed as an academic project for INFO-5103 at Fanshawe College under the guidance of Professor Shelley Lapkowski.

---

**CampusConnect — Connecting Students, Events, and Campus Life.**
