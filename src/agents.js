import { emails, academicTasks, meetings, routines, students } from './data.js'

const lower = (value = '') => value.toLowerCase()
const monthNumbers = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 }

function requestedDateKey(text, context = {}) {
  if (/tomorrow/i.test(text) && context.tomorrow) return { key: context.tomorrow, label: 'tomorrow' }
  if (/today/i.test(text) && context.today) return { key: context.today, label: 'today' }
  const match = text.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:,?\s+(\d{4}))?/i)
  if (!match) return { key: null, label: null }
  const year = match[3] || (context.today ? context.today.slice(0, 4) : String(new Date().getFullYear()))
  return { key: `${year}-${String(monthNumbers[match[1].toLowerCase()]).padStart(2, '0')}-${String(Number(match[2])).padStart(2, '0')}`, monthDay: `-${String(monthNumbers[match[1].toLowerCase()]).padStart(2, '0')}-${String(Number(match[2])).padStart(2, '0')}`, label: `${match[1]} ${Number(match[2])}`, explicitYear: Boolean(match[3]) }
}

function matchesRequestedDate(value, dateRequest) {
  if (!value || !dateRequest?.key) return false
  const normalized = String(value).toLowerCase()
  if (normalized.startsWith(dateRequest.key)) return true
  if (!dateRequest.explicitYear && normalized.includes(dateRequest.label.toLowerCase())) return true
  return Boolean(dateRequest.monthDay && normalized.includes(dateRequest.monthDay))
}

export function parseTaskCommand(text = '') {
  const value = String(text).replace(/[“”]/g, '"').replace(/[‘’]/g, "'").trim()
  const addMatch = value.match(/\b(?:add|create|remember|schedule)\b\s+(?:(?:a|this|new)\s+)?(?:task|todo|to-do)\b\s*[:,-]?\s*(?:to\s+)?(.+)/i)
  const removeMatch = value.match(/\b(?:remove|delete|complete|finish)\b\s+(?:(?:the|this)\s+)?(?:task|todo|to-do)?\s*[:,-]?\s*(.+)/i)
  const match = addMatch || removeMatch
  if (!match) return null
  const action = addMatch ? 'add' : 'remove'
  const rawTitle = match[1].trim()
  const dateMatch = rawTitle.match(/\b(?:on|for)\s+(today|tomorrow|(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:,?\s+\d{4})?)/i)
  const timeMatch = rawTitle.match(/\b(?:at|by|due)\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i)
  const title = rawTitle
    .replace(/[.?!]+$/, '')
    .replace(/\b(?:on|for)\s+(?:today|tomorrow|(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:,?\s+\d{4})?)/i, '')
    .replace(/\b(?:at|by|due)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?/i, '')
    .replace(/\s+from\s+(?:my|the)\s+tasks?$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  return { action, title, datePhrase: dateMatch?.[1] || '', time: timeMatch?.[1] || '' }
}

export function classifyIntent(text) {
  const value = lower(text)
  if (value.includes('email') || value.includes('inbox') || value.includes('reply')) {
    const agents = ['Email Agent', 'Academic Agent']
    if (value.includes('meeting') || value.includes('calendar') || value.includes('schedule') || value.includes('tomorrow')) agents.push('Scheduling Agent', 'Memory Agent')
    return { intent: 'Email triage', confidence: 0.94, agents }
  }
  if (value.includes('meeting') || value.includes('calendar') || value.includes('schedule') || value.includes('tomorrow')) return { intent: 'Daily planning', confidence: 0.91, agents: ['Scheduling Agent', 'Academic Agent', 'Memory Agent'] }
  if (value.includes('routine') || value.includes('productivity') || value.includes('history')) return { intent: 'Routine analysis', confidence: 0.89, agents: ['Memory Agent', 'Scheduling Agent'] }
  if (value.includes('student') || value.includes('research') || value.includes('academic') || value.includes('task')) return { intent: 'Academic workload', confidence: 0.88, agents: ['Academic Agent', 'Memory Agent'] }
  return { intent: 'General assistant request', confidence: 0.76, agents: ['Planning Agent'] }
}

function emailAgent() {
  const urgent = emails.filter((item) => item.urgency === 'High')
  return { name: 'Email Agent', status: 'Complete', summary: `${emails.length} emails reviewed; ${urgent.length} urgent message${urgent.length === 1 ? '' : 's'}.`, data: { emails, urgent, replyDrafts: emails.filter((item) => item.needsReply).slice(0, 2) } }
}
function academicAgent() {
  const high = academicTasks.filter((item) => item.priority === 'High')
  return { name: 'Academic Agent', status: 'Complete', summary: `${academicTasks.length} academic tasks tracked; ${high.length} high-priority items need protected time.`, data: { tasks: academicTasks, students } }
}
function schedulingAgent() {
  const conflicts = [{ first: 'Project review', second: 'Research supervision', time: '15:30–16:30' }]
  return { name: 'Scheduling Agent', status: 'Complete', summary: `${meetings.length} calendar entries reviewed; ${conflicts.length} conflict detected.`, data: { meetings, conflicts, suggestedSlots: ['11:00–12:00', '13:00–13:40', '16:30–17:00'] } }
}
function memoryAgent() {
  return { name: 'Memory Agent', status: 'Complete', summary: 'Four recurring routines recognized from recent activity history.', data: { routines, preference: 'Protect focused preparation before afternoon meetings.', retrieved: ['Morning email triage is most consistent before 09:00.', 'Research supervision appears twice weekly.', 'Friday administrative follow-up is expanding.'] } }
}

export function runAssistant(text, context = {}) {
  const classification = classifyIntent(text)
  const requested = classification.agents
  const outputs = []
  if (requested.includes('Email Agent')) outputs.push(emailAgent())
  if (requested.includes('Academic Agent')) outputs.push(academicAgent())
  if (requested.includes('Scheduling Agent')) outputs.push(schedulingAgent())
  if (requested.includes('Memory Agent')) outputs.push(memoryAgent())
  if (requested.includes('Planning Agent')) outputs.push({ name: 'Planning Agent', status: 'Complete', summary: 'Request routed to the orchestration layer for clarification and next action.' })
  const dateRequest = requestedDateKey(text, context)
  const isDayLookup = Boolean(dateRequest.key) && /(what do i have|what's on|task|meeting|calendar|schedule|day)/i.test(text)
  const isTaskQuery = isDayLookup || /my tasks?|today['’]?s tasks?|tasks?\s+(for\s+)?today|show.*tasks?|tasks?.*\b(on|for)\b.*\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(text)
  const taskDateKey = dateRequest.key || context.today
  const todayTasks = (context.tasks || []).filter((task) => {
    if (dateRequest.label && matchesRequestedDate(task.date, dateRequest)) return true
    if (dateRequest.label && String(task.due || '').toLowerCase().includes(dateRequest.label.toLowerCase())) return true
    if (dateRequest.label && dateRequest.label !== 'today' && dateRequest.label !== 'tomorrow') return false
    return task.date ? (taskDateKey ? task.date === taskDateKey : true) : true
  })
  const taskList = todayTasks.map((task) => `${task.title} (${task.due || dateRequest.label || 'Today'} · ${task.priority || 'Medium'})`).join('; ')
  const isMeetingQuery = !/complete plan|prepare.*plan|plan.*tomorrow/i.test(text) && (isDayLookup || /(my|show|what|list|do i have).*(meeting|meetings|calendar|schedule).*(today|tomorrow)?|meeting.*(today|tomorrow)/i.test(text))
  const meetingDate = context.liveMeetings || []
  const includePast = /past|had|previous|completed|passed|history/i.test(text)
  const matchingMeetings = meetingDate.filter((meeting) => {
    if (meeting.status === 'passed' && !includePast) return false
    return dateRequest.label ? matchesRequestedDate(meeting.date, dateRequest) : (meeting.date ? meeting.date === taskDateKey : true)
  })
  const meetingList = matchingMeetings.map((meeting) => `${meeting.title} at ${meeting.time || 'an unscheduled time'}${meeting.location ? ` in ${meeting.location}` : ''}`).join('; ')
  const isPlan = classification.intent === 'Daily planning' || lower(text).includes('complete plan')
  const liveSummary = context.liveMeetings?.length || context.liveInbox?.length
    ? ` I also synced ${context.liveMeetings?.length || 0} live meeting${context.liveMeetings?.length === 1 ? '' : 's'} and ${context.liveInbox?.length || 0} live inbox item${context.liveInbox?.length === 1 ? '' : 's'}.`
    : ''
  const response = isTaskQuery
    ? isDayLookup
      ? `${dateRequest.label || 'That day'}: ${taskList ? `Tasks — ${taskList}.` : 'No saved tasks.'} ${meetingList ? `Meetings — ${meetingList}.` : 'No saved meetings.'}`
      : taskList ? `Here are all tasks added for ${dateRequest.label || 'today'}: ${taskList}.${liveSummary}` : `There are no tasks added for ${dateRequest.label || 'today'} yet.${liveSummary}`
    : isMeetingQuery
      ? meetingList ? `You have ${dateRequest.label || 'that day'}: ${meetingList}.` : `You have no saved meetings for ${dateRequest.label || 'that day'}.`
    : isPlan
    ? 'Tomorrow is protected around teaching and research. Keep 11:00–12:00 for proposal feedback, move the overlapping project review to 13:00, and reserve 17:00 for a short inbox closeout.'
    : classification.intent === 'Email triage'
      ? 'The inbox has one urgent research request and two reply-worthy threads. I drafted replies for review and promoted the Friday proposal deadline into your task list.'
      : classification.intent === 'Routine analysis'
        ? 'Your routine is stable in the morning and compressed late afternoon. Protect a fixed preparation block and move administrative follow-up away from supervision time.'
        : 'I found the relevant academic workload and connected it to your saved priorities. The highest-impact next action is reviewing the research proposal before Friday.'
  return { classification, outputs, response, grounded: isTaskQuery || isMeetingQuery || isDayLookup, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
}

export const scenarios = [
  { label: 'Email and task management', prompt: 'Review my emails, summarize important messages, identify deadlines, and prepare a list of tasks requiring attention.' },
  { label: 'Plan next working day', prompt: 'Review my pending academic activities, meetings, and regular responsibilities. Prepare a schedule for my next working day.' },
  { label: 'Understand daily routine', prompt: 'Analyze my routine activities and task history. Identify recurring responsibilities and suggest improvements to my daily productivity.' },
  { label: 'Multi-agent collaboration', prompt: 'Review my emails, identify urgent academic tasks, check my meetings, and prepare a complete plan for tomorrow.' }
]
