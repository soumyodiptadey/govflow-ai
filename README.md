# GovFlow Ai — AI-Powered Government Services Automation Platform

> **One Identity. Every Service. Faster Government.**

GovFlow Ai is a modern, privacy-first, Apple iOS-inspired web platform that streamlines how citizens discover, apply for, and track government services while equipping government officers with AI-assisted pre-validation and human-in-the-loop review tools.

## Key Capabilities

- **Landing Page (`/`)**: AI-powered service search, trust indicators, clearly labeled demonstration benchmarks, department overview, and privacy governance highlights.
- **Theme Management**: Light mode default (`#F5F7F8` canvas, `#FFFFFF` surfaces, `#20B8A9` → `#38C9B8` teal primary accents), Soft Charcoal Dark mode (`#202729` / `#2B3436`), and automatic System mode persisted in `localStorage`.
- **Citizen Dashboard (`/dashboard`)**: Personalized overview, identity verification state, application KPIs, 6 quick-access workflows, recent activity, live tracking preview, recommended services, and alerts.
- **AI Government Assistant (`/assistant`)**: Conversational guidance with multilingual support (English, Español, Français, हिन्दी), voice input support, eligibility checklists, document checklists, status lookup, and inline guided application filing with generated reference IDs.
- **Unified Identity Verification (`/identity`)**: Masked identifiers with logged reveal controls, 4 verification states (`Verified`, `Verification Pending`, `Action Required`, `Not Verified`), AES-256 encrypted document vault, granular consent-based interdepartmental sharing toggles, MFA & session controls, and an immutable access audit log.
- **Government Services Marketplace (`/services`)**: Searchable, filterable, sortable catalogue spanning all 12 service categories (Birth & Death Certificates, Income Certificates, Caste Certificates, Residence Certificates, Business Permits, Trade Licences, Building Permissions, Driving Licences, Pension Schemes, Healthcare Benefits, Education Scholarships, Land & Property Records) with validated consent-gated application submission.
- **AI Application Verification Engine (`/verification`)**: Automated document verification, missing document detection, duplicate filing checks, eligibility rule checks, data consistency checks, completeness scoring, AI review summaries, and explicit human-officer oversight safeguards.
- **Government Officer Dashboard (`/officer`)**: Administrative KPIs, Recharts processing trends and department caseload charts, filterable review queue, officer assignment, document request/approve/reject workflows with mandatory recorded reasons, and CSV report export.
- **Department Management (`/departments`)**: Department directory, SLA targets, live eligibility rule toggles and creation, document schemas, officer roster, and interdepartmental sharing policies.
- **Application Tracking (`/tracking` & `/tracking/:id`)**: Reference ID lookup, interactive 6-stage timeline, AI pre-check summary, and supplementary document upload resolution.
- **Notifications & Communication (`/notifications`)**: Filterable inbox for updates, reminders, approvals, rejections, and officer requests, plus Email/SMS/Security notification preference controls.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, React Router DOM
- **Styling**: Tailwind CSS v4 (`@custom-variant dark`), Plus Jakarta Sans, DM Sans, JetBrains Mono
- **Icons & Charts**: Lucide React, Recharts
- **Testing**: Node built-in test runner (`node:test`) via `tsx`

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── assets/images/                 # Generated civic illustrations & profile portraits
    ├── context/
    │   ├── CivicContext.tsx           # Shared application state & localStorage persistence
    │   └── ThemeContext.tsx           # Light / Dark / System theme manager
    ├── data/
    │   └── mockData.ts                # Deterministic seed data for 12 services & 6 departments
    ├── types/
    │   └── civic.ts                   # Core TypeScript domain interfaces
    ├── utils/
    │   ├── verificationEngine.ts      # Pure AI verification, filtering, masking & assistant engine
    │   └── verificationEngine.test.ts # Unit tests (node:test)
    ├── components/
    │   ├── AppShell.tsx
    │   ├── ApplyServiceModal.tsx
    │   ├── AuthModal.tsx
    │   ├── PublicNavbar.tsx
    │   ├── ServiceCard.tsx
    │   ├── ServiceIcon.tsx
    │   ├── StatCard.tsx
    │   ├── StatusIndicator.tsx
    │   ├── ThemeSwitcher.tsx
    │   └── TimelineTracker.tsx
    └── pages/
        ├── LandingPage.tsx
        ├── CitizenDashboardPage.tsx
        ├── AIAssistantPage.tsx
        ├── IdentityVerificationPage.tsx
        ├── ServicesMarketplacePage.tsx
        ├── AIVerificationPage.tsx
        ├── OfficerDashboardPage.tsx
        ├── DepartmentManagementPage.tsx
        ├── ApplicationTrackingPage.tsx
        └── NotificationsPage.tsx
```

## Getting Started

```bash
# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm run dev

# Run unit tests
npx tsx --test src/utils/verificationEngine.test.ts

# Type-check & production build
npm run lint
npm run build
```

## Pushing to GitHub Locally

If you download the project ZIP and prefer pushing from your terminal:

```bash
git init
git add .
git commit -m "Initial commit: GovFlow Ai AI Government Services Platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```
