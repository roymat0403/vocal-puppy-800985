import { getUser } from '@netlify/identity'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { leads, profiles, subscriptions } from '../../db/schema.js'

export default async (request: Request) => {
  const user = await getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const email = user.email ?? ''
  const fullName = String(user.user_metadata?.full_name ?? user.name ?? '')

  if (request.method === 'GET') {
    const [existingProfile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.identityId, user.id))
      .limit(1)

    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.identityId, user.id))
      .limit(1)

    const savedLeads = await db
      .select()
      .from(leads)
      .where(eq(leads.identityId, user.id))

    return Response.json({
      profile: existingProfile ?? null,
      subscription: subscription ?? { status: 'trialing', plan: 'free_trial' },
      leads: savedLeads,
    })
  }

  if (request.method === 'POST') {
    const payload = await request.json()
    const values = {
      identityId: user.id,
      email,
      fullName,
      businessType: String(payload.businessType ?? ''),
      offer: String(payload.offer ?? ''),
      idealCustomer: String(payload.idealCustomer ?? ''),
      geography: String(payload.geography ?? 'United States'),
      monthlyGoal: String(payload.monthlyGoal ?? ''),
      onboardingComplete: true,
      updatedAt: new Date(),
    }

    const [profile] = await db
      .insert(profiles)
      .values(values)
      .onConflictDoUpdate({
        target: profiles.identityId,
        set: values,
      })
      .returning()

    await db
      .insert(subscriptions)
      .values({ identityId: user.id })
      .onConflictDoNothing({ target: subscriptions.identityId })

    return Response.json({ profile })
  }

  return new Response('Method not allowed', { status: 405 })
}

export const config = { path: '/api/profile' }
