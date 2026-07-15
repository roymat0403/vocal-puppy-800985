import { getUser } from '@netlify/identity'
import Stripe from 'stripe'

export default async (request: Request) => {
  const user = await getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const secretKey = Netlify.env.get('STRIPE_SECRET_KEY')
  const priceId = Netlify.env.get('STRIPE_GROWTH_PRICE_ID')
  if (!secretKey || !priceId) {
    return Response.json({ error: 'Billing is not configured yet.' }, { status: 503 })
  }

  const stripe = new Stripe(secretKey)
  const origin = new URL(request.url).origin
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    client_reference_id: user.id,
    customer_email: user.email ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: { metadata: { identityId: user.id } },
    success_url: `${origin}/?checkout=success`,
    cancel_url: `${origin}/?checkout=cancelled`,
    allow_promotion_codes: true,
  })

  return Response.json({ url: session.url })
}

export const config = { path: '/api/checkout' }
