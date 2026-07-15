import { getUser } from '@netlify/identity'
import { and, eq, sql } from 'drizzle-orm'
import OpenAI from 'openai'
import { db } from '../../db/index.js'
import { leads, leadSearches, profiles, subscriptions } from '../../db/schema.js'

type LeadResult = {
  companyName: string
  contactName: string
  title: string
  website: string
  location: string
  fitReason: string
  outreachAngle: string
  sourceUrl: string
}

const openai = new OpenAI()

function parseLeadPayload(text: string): LeadResult[] {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end < 0) throw new Error('The research response was incomplete.')
  const parsed = JSON.parse(text.slice(start, end + 1)) as { leads?: LeadResult[] }
  return (parsed.leads ?? []).slice(0, 8).filter((lead) => lead.companyName && lead.sourceUrl)
}

export default async (request: Request) => {
  const user = await getUser()
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.identityId, user.id))
    .limit(1)

  if (!profile?.onboardingComplete) {
    return Response.json({ error: 'Complete your business profile first.' }, { status: 400 })
  }

  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.identityId, user.id))
    .limit(1)

  const paid = ['active', 'trialing'].includes(subscription?.status ?? '') && subscription?.plan === 'growth'
  if (!paid && profile.trialSearchesRemaining <= 0) {
    return Response.json({ error: 'Your free searches are complete. Upgrade to continue.' }, { status: 402 })
  }

  const payload = await request.json()
  const focus = String(payload.focus ?? '').trim()
  const criteria = {
    businessType: profile.businessType,
    offer: profile.offer,
    idealCustomer: profile.idealCustomer,
    geography: profile.geography,
    focus,
  }

  const response = await openai.responses.create({
    model: 'gpt-5.4-mini',
    tools: [{ type: 'web_search' }],
    input: `You are a B2B sales research analyst. Find 8 real, currently operating businesses or decision makers that are plausible prospects for this seller. Use public web research and never invent a company, person, title, website, or source. Prefer prospects with a recent, concrete buying signal.\n\nSeller business: ${profile.businessType}\nSeller offer: ${profile.offer}\nIdeal customer: ${profile.idealCustomer}\nGeography: ${profile.geography}\nExtra focus: ${focus || 'No additional focus'}\n\nReturn only valid JSON with this exact shape: {"leads":[{"companyName":"","contactName":"","title":"","website":"","location":"","fitReason":"","outreachAngle":"","sourceUrl":""}]}. Each sourceUrl must be a public page that supports the lead or buying signal. If a personal contact cannot be verified, leave contactName and title blank rather than guessing.`,
  } as Parameters<typeof openai.responses.create>[0])

  const foundLeads = parseLeadPayload(response.output_text)
  if (!foundLeads.length) {
    return Response.json({ error: 'No verifiable leads were found. Try a broader market or geography.' }, { status: 422 })
  }

  const [search] = await db
    .insert(leadSearches)
    .values({
      identityId: user.id,
      querySummary: `${profile.offer} for ${profile.idealCustomer}`,
      criteria,
      resultCount: foundLeads.length,
    })
    .returning()

  const saved = await db
    .insert(leads)
    .values(
      foundLeads.map((lead) => ({
        identityId: user.id,
        searchId: search.id,
        ...lead,
      })),
    )
    .returning()

  if (!paid) {
    await db
      .update(profiles)
      .set({
        trialSearchesRemaining: sql`greatest(${profiles.trialSearchesRemaining} - 1, 0)`,
        updatedAt: new Date(),
      })
      .where(and(eq(profiles.identityId, user.id), sql`${profiles.trialSearchesRemaining} > 0`))
  }

  return Response.json({
    leads: saved,
    trialSearchesRemaining: paid ? profile.trialSearchesRemaining : Math.max(profile.trialSearchesRemaining - 1, 0),
  })
}

export const config = { path: '/api/leads' }
