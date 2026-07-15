import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { subscriptions } from '../../db/schema.js'

export default async (request: Request) => {
  const secretKey = Netlify.env.get('STRIPE_SECRET_KEY')
  const webhookSecret = Netlify.env.get('STRIPE_WEBHOOK_SECRET')
  const signature = request.headers.get('stripe-signature')
  if (!secretKey || !webhookSecret || !signature) return new Response('Not configured', { status: 400 })

  const stripe = new Stripe(secretKey)
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, webhookSecret)
  } catch {
    return new Response('Invalid signature', { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const identityId = session.client_reference_id
    if (identityId) {
      await db
        .insert(subscriptions)
        .values({
          identityId,
          stripeCustomerId: String(session.customer ?? ''),
          stripeSubscriptionId: String(session.subscription ?? ''),
          status: 'active',
          plan: 'growth',
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: subscriptions.identityId,
          set: {
            stripeCustomerId: String(session.customer ?? ''),
            stripeSubscriptionId: String(session.subscription ?? ''),
            status: 'active',
            plan: 'growth',
            updatedAt: new Date(),
          },
        })
    }
  }

  if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object
    const identityId = subscription.metadata.identityId
    const periodEnd = subscription.items.data[0]?.current_period_end
    if (identityId) {
      await db
        .update(subscriptions)
        .set({
          status: subscription.status,
          plan: subscription.status === 'active' || subscription.status === 'trialing' ? 'growth' : 'free_trial',
          currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.identityId, identityId))
    }
  }

  return new Response('ok')
}

export const config = { path: '/api/stripe-webhook' }
