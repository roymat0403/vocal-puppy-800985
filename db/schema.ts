import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export const profiles = pgTable('profiles', {
  id: serial().primaryKey(),
  identityId: text('identity_id').notNull().unique(),
  email: text().notNull(),
  fullName: text('full_name').notNull().default(''),
  businessType: text('business_type').notNull().default(''),
  offer: text().notNull().default(''),
  idealCustomer: text('ideal_customer').notNull().default(''),
  geography: text().notNull().default('United States'),
  monthlyGoal: text('monthly_goal').notNull().default(''),
  onboardingComplete: boolean('onboarding_complete').notNull().default(false),
  trialSearchesRemaining: integer('trial_searches_remaining').notNull().default(3),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const subscriptions = pgTable('subscriptions', {
  id: serial().primaryKey(),
  identityId: text('identity_id').notNull().unique(),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  status: text().notNull().default('trialing'),
  plan: text().notNull().default('free_trial'),
  currentPeriodEnd: timestamp('current_period_end'),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const leadSearches = pgTable('lead_searches', {
  id: serial().primaryKey(),
  identityId: text('identity_id').notNull(),
  querySummary: text('query_summary').notNull(),
  criteria: jsonb().notNull(),
  resultCount: integer('result_count').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const leads = pgTable('leads', {
  id: serial().primaryKey(),
  identityId: text('identity_id').notNull(),
  searchId: integer('search_id').references(() => leadSearches.id),
  companyName: text('company_name').notNull(),
  contactName: text('contact_name').notNull().default(''),
  title: text().notNull().default(''),
  website: text().notNull().default(''),
  location: text().notNull().default(''),
  fitReason: text('fit_reason').notNull(),
  outreachAngle: text('outreach_angle').notNull(),
  sourceUrl: text('source_url').notNull().default(''),
  status: text().notNull().default('new'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})
