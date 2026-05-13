const API_URL = 'https://api.anthropic.com/v1/messages'
const DEFAULT_MODEL = 'claude-sonnet-4-20250514'

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return response.status(500).json({ error: 'Missing ANTHROPIC_API_KEY in Vercel environment variables.' })
  }

  try {
    const body = typeof request.body === 'string' ? JSON.parse(request.body) : request.body
    const payload = {
      model: body?.model || DEFAULT_MODEL,
      max_tokens: body?.max_tokens ?? 1200,
      system: body?.system ?? '',
      messages: body?.messages ?? [],
    }

    const upstream = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(payload),
    })

    const text = await upstream.text()
    response.status(upstream.status)
    response.setHeader('content-type', upstream.headers.get('content-type') || 'application/json')
    return response.send(text)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Claude proxy error'
    return response.status(500).json({ error: message })
  }
}
