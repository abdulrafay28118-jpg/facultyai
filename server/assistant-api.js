const MODEL = process.env.FACULTY_AI_MODEL || 'gpt-6-luna'
const BASE_URL = (process.env.OPENAI_API_BASE || 'https://api.openai.com/v1').replace(/\/$/, '')
const responseCache = new Map()
const CACHE_TTL_MS = 15_000

function contextPrompt(context = {}) {
  const tasks = (context.tasks || []).slice(0, 20).map((item) => `${item.completed ? '[done]' : '[open]'} ${item.title} — ${item.due || 'Today'} — ${item.priority || 'Medium'}`).join('\n') || 'None'
  const meetings = (context.liveMeetings || []).slice(0, 12).map((item) => `${item.status === 'passed' ? '[passed]' : '[upcoming]'} ${item.title} — ${item.date || 'unscheduled'} ${item.time || ''} — ${item.location || ''}`).join('\n') || 'None'
  const inbox = (context.liveInbox || []).slice(0, 12).map((item) => `${item.urgency || 'Medium'} — ${item.sender || 'Unknown'} — ${item.subject}`).join('\n') || 'None'
  const conversation = (context.conversation || []).slice(-8).map((item) => `${item.role === 'user' ? 'User' : 'JARVIS'}: ${item.content}`).join('\n') || 'No previous conversation'
  return `Current date: ${context.today || 'unknown'}\nTomorrow: ${context.tomorrow || 'unknown'}\nWorkspace context:\nTasks:\n${tasks}\nMeetings:\n${meetings}\nLive inbox:\n${inbox}\nRecent conversation:\n${conversation}`
}

async function callModel(prompt, context) {
  const cacheKey = JSON.stringify([MODEL, prompt.trim().toLowerCase(), context])
  const cached = responseCache.get(cacheKey)
  if (cached && Date.now() - cached.createdAt < CACHE_TTL_MS) return cached.answer
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured')
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      reasoning: { effort: 'low' },
      max_completion_tokens: 450,
      messages: [
        { role: 'system', content: 'You are JARVIS, a fast academic personal assistant. Use recent conversation to resolve follow-up questions, pronouns, and phrases such as “it”, “that meeting”, “what about tomorrow”, and “move it”. Answer direct workspace lookups from the supplied context first. Treat meetings marked [passed] as history, not upcoming schedule items, unless the user explicitly asks what they had or what has passed. Never invent meetings, tasks, inbox items, dates, or actions. If the requested item is absent, say so clearly. Be concise, practical, and use short bullets when useful. Do not claim to have sent emails or changed calendars.' },
        { role: 'user', content: `${contextPrompt(context)}\n\nUser request:\n${prompt}` },
      ],
    }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data?.error?.message || `Assistant request failed (${response.status})`)
  const answer = data?.choices?.[0]?.message?.content?.trim() || 'I could not produce a response for that request.'
  responseCache.set(cacheKey, { answer, createdAt: Date.now() })
  if (responseCache.size > 50) responseCache.delete(responseCache.keys().next().value)
  return answer
}

export function assistantApi() {
  return {
    name: 'faculty-ai-assistant-api',
    configureServer(server) {
      server.middlewares.use('/api/assistant', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end('Method not allowed')
          return
        }
        try {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const payload = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
          if (typeof payload.prompt !== 'string' || !payload.prompt.trim()) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ error: 'A prompt is required.' }))
            return
          }
          const answer = await callModel(payload.prompt.trim(), payload.context)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ answer, model: MODEL }))
        } catch (error) {
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: error.message }))
        }
      })
    },
  }
}
