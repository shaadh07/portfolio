# Muhammed Shad — Portfolio

**Building what matters.**

A full-stack personal portfolio showcasing my work in software engineering, artificial intelligence and data analytics. The project combines a cinematic public website with **Portfolio Studio**, a private administration dashboard for managing portfolio content and monitoring visitor activity.

## Overview

The public portfolio introduces my background, technical expertise, projects and qualifications. Portfolio Studio provides a separate, authenticated workspace for maintaining the content stored in Supabase.

### Public portfolio

- Responsive, cinematic design with warm ivory, charcoal and terracotta accents.
- Personal introduction, expertise, engineering approach and project showcases.
- Dynamic project, certificate and resume content retrieved from Supabase.
- Project details, technology information and source-code or live-project links where available.
- Smooth scrolling, motion effects and accessibility considerations.
- Contact and social links.
- Portfolio activity tracking.

### Portfolio Studio (Admin)

- Private owner-authenticated dashboard.
- Silver-grey glassmorphism interface with translucent panels and rounded navigation.
- Neoteric typography with Inter and system font fallbacks.
- Project creation, editing, publishing and featured-project management.
- Certificate and resume upload and management.
- Analytics for page views, unique visitor sessions and project interactions.
- Account settings, Owner dropdown and sign out.
- Client-side inactivity timeout of 30 minutes, designed to require a new login when a session is reopened after a long absence.

## Technology stack

| Area | Technologies |
| --- | --- |
| Public website | HTML5, CSS3, JavaScript, Lenis |
| Admin dashboard | React, Vite, Tailwind CSS v4 |
| Navigation | React Router |
| Icons and charts | Lucide React, Recharts |
| Backend | Supabase, PostgreSQL |
| Authentication | Supabase Auth |
| Media storage | Supabase Storage |
| Deployment | Static website hosting, Vercel-compatible admin configuration |
| Version control | Git |

## Project structure

```text
Portfolio/
├── index.html                 # Public portfolio
├── assets/                    # Images, logos and documents
├── css/
│   ├── redesign.css           # Public layout and base styles
│   └── cinematic.css          # Cinematic theme and responsive styles
├── js/                        # Public interactions and Supabase integration
├── admin/
│   ├── public/                # Admin favicon and static assets
│   ├── src/
│   │   ├── components/        # Shared UI, layouts and management components
│   │   ├── context/           # Authentication context and session management
│   │   ├── layouts/           # Admin workspace layout
│   │   ├── pages/             # Login and protected management screens
│   │   ├── services/          # Supabase data operations
│   │   ├── lib/               # Supabase client configuration
│   │   └── index.css          # Admin design tokens and glass styles
│   ├── .env.example          # Required environment variable names
│   ├── package.json
│   └── vercel.json            # SPA routing and response headers
├── supabase/
│   └── migrations/            # Database schema, policies and storage
└── README.md
```

## Getting started

### Prerequisites

- Git
- Node.js 22.12+ (or another Node version supported by the project's Vite release)
- npm
- A configured Supabase project
- Python 3 (optional, for the public website's local static server)

Clone the repository using its GitHub URL, then open the repository root.

### Run the public portfolio

From the repository root, start a local static server:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open **http://localhost:8000**.

For dynamic content, configure the public client in `js/supabase-config.js` with your Supabase project URL and publishable key. Never use a service-role or secret key in browser code.

### Run Portfolio Studio

```bash
cd admin
npm ci
```

Create a local environment file from `admin/.env.example`. For PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Fill in the required values:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_PUBLIC_PORTFOLIO_URL=http://localhost:8000
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite (typically **http://localhost:5173**) and sign in using an authorized owner account.

> The publishable key is intended for browser use. Administrative credentials and Supabase secret or service-role keys must never be placed in Vite environment variables or committed to Git.

## Database and storage

The SQL migrations in `supabase/migrations/` define the backend, including:

- Owner authorization and the `is_admin()` function.
- Projects and related features, technologies and images.
- Project publication and storage policies.
- Certificates and certificate storage.
- Resume metadata and storage.
- Portfolio analytics and event tracking.

For a new Supabase project, review and apply the migrations in their numbered order. Do not blindly reapply migrations to an existing database.

Create the owner account in Supabase Authentication and, using an authorized database administration session, add its user UUID to `public.admin_users`. The frontend does not grant itself administrative privileges.

## Authentication and access control

- Supabase email/password authentication.
- Owner authorization checked against `public.admin_users`.
- Protected React Router routes for the administration workspace.
- Row Level Security policies for database and storage access.
- Automatic client-side inactivity logout in the updated admin interface.
- An authenticated owner can manually sign out through the account dropdown.

The frontend inactivity timer is a usability and session-management feature, not a substitute for server-side access controls. Configure and review Supabase Auth session settings and database policies separately.

## Build and deployment

### Admin production build

From `admin/`:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

The production output is generated in `admin/dist/`.

### Vercel deployment

Configure the admin project with:

| Setting | Value |
| --- | --- |
| Root directory | `admin` |
| Framework | Vite |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |

Add the three environment variables from `admin/.env.example` to the Vercel project and set the public portfolio URL to its deployed address. The included `admin/vercel.json` configures SPA route rewrites and response headers.

The public portfolio can be deployed separately as a static website using the repository's root HTML, CSS, JavaScript and assets.

## Design system

| Interface | Visual direction |
| --- | --- |
| Public portfolio | Cinematic, warm ivory, charcoal and terracotta |
| Portfolio Studio | Silver-grey glassmorphism, frosted surfaces and charcoal accents |

The admin uses centralized Tailwind CSS v4 theme tokens and reusable glass styles. If Neoteric is bundled, ensure that the font files and their web-embedding permissions are included appropriately; otherwise the configured fallback fonts are used.

## Roadmap

- Change password and secure forgotten-password recovery.
- Continued responsive and accessibility refinements.
- Expanded analytics and project-content management.
- Production deployment and session-management verification.

## Author

**Muhammed Shad**  
Software Engineering · Artificial Intelligence · Data Analytics

This is a personal portfolio and administration project. Project content, personal assets and third-party resources remain subject to their respective ownership and licensing terms.
