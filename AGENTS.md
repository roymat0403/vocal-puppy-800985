# Gexcite Architecture

Gexcite is a TanStack Start application deployed on Netlify. It combines a public SaaS landing page, Netlify Identity authentication, an onboarding questionnaire, an authenticated lead-research workspace, persistent Postgres data, AI web research, and Stripe subscription checkout.

## Key Directories

- `src/routes/` contains file-based TanStack Router pages. `index.tsx` owns the landing, authentication modal, onboarding flow, and signed-in workspace.
- `src/components/` contains reusable app-level components, including the Netlify Identity callback handler.
- `src/lib/` contains client-side service contexts such as Identity session state.
- `src/styles.css` contains the global responsive visual system. All product typography intentionally uses Times New Roman and all surfaces stay within white and dark-gray tones.
- `netlify/functions/` contains authenticated API endpoints for profiles, AI lead research, Stripe Checkout, and Stripe webhooks.
- `db/` contains the Drizzle schema and Netlify Database client.
- `netlify/database/migrations/` contains generated migrations applied by Netlify at deploy time.

## Data Model

- `profiles` stores business onboarding answers and free-trial usage.
- `subscriptions` stores Stripe customer/subscription state.
- `lead_searches` records each research request and its criteria.
- `leads` stores researched prospects and their public supporting sources.

## Conventions

- Keep TypeScript strict and prefer explicit domain types at API boundaries.
- Use `@netlify/identity` for all authentication; do not introduce deprecated Identity clients.
- Use Netlify Database and Drizzle for persistent structured data. Every schema change requires a generated migration.
- Keep secrets server-side and read runtime configuration with `Netlify.env.get()`.
- Keep serverless endpoints in `.mts` files and expose friendly `/api/*` paths through each function's `config` export.
- Preserve the editorial black, gray, and white design language and Times New Roman typography.
- Do not fabricate lead details. AI prompts must require public evidence and blank unverifiable personal-contact fields.

## Non-Obvious Decisions

Netlify Identity email confirmation is part of signup, so new users see a confirmation message before entering onboarding. Authentication is only fully testable after deployment. Free accounts receive three lead searches; paid Growth accounts receive unlimited searches. Stripe is optional at initial deploy, and the UI reports a clear configuration message until its environment variables are present.
