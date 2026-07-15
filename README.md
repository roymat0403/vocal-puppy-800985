# Gexcite

Gexcite is an AI-assisted lead research application for consultants, agencies, founders, and sales teams. Users create an account, describe their business and ideal customer, then run web-backed research searches that return real prospects with supporting sources, fit reasoning, and outreach angles.

## Technology

- TanStack Start, React 19, and TypeScript
- Netlify Identity for account creation and authentication
- Netlify Functions for profile, research, and billing endpoints
- Netlify Database with Drizzle ORM for profiles, subscriptions, searches, and leads
- Netlify AI Gateway with OpenAI web search for public-source lead research
- Stripe Checkout and webhooks for the $49 monthly Growth plan
- Tailwind CSS tooling with a custom responsive CSS design system

## Local Development

Install dependencies, then start the Netlify development environment:

```bash
npm install
netlify dev --port 8889
```

Netlify Identity authentication must be tested on a deployed Netlify URL. Database migrations in `netlify/database/migrations/` are applied automatically by Netlify.

## Billing Configuration

Create a recurring Stripe price and configure these runtime environment variables in Netlify:

- `STRIPE_SECRET_KEY`
- `STRIPE_GROWTH_PRICE_ID`
- `STRIPE_WEBHOOK_SECRET`

Point the Stripe webhook at `/api/stripe-webhook` and subscribe it to checkout completion and subscription update/deletion events. AI credentials are supplied automatically through Netlify AI Gateway.
