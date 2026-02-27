import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import Anthropic from '@anthropic-ai/sdk'

export const runtime = 'nodejs'

const client = new Anthropic()

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { budgetLabel } = body as { budgetLabel?: string }

  const prompt = `Generate 3 funny, absurd, creative "I will..." micro-favor ideas for a silly marketplace. Budget range: ${budgetLabel ?? '$5–$15'}.

Rules:
- Each must start with "I will"
- Keep them short (under 12 words)
- Must be funny, specific, and slightly unhinged
- Examples of the right vibe: "I will roast your LinkedIn bio", "I will name your startup after a pasta shape", "I will narrate your grocery list in a pirate voice"
- NO boring freelance stuff (no "I will write SEO articles")

Respond with ONLY a JSON array of 3 strings, no commentary. Example: ["I will do X", "I will do Y", "I will do Z"]`

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 256,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text.trim() : '[]'

  let ideas: string[] = []
  try {
    ideas = JSON.parse(text)
    if (!Array.isArray(ideas)) ideas = []
  } catch {
    ideas = []
  }

  return NextResponse.json({ ideas: ideas.slice(0, 3) })
}
