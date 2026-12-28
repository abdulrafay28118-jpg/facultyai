import { emails, academicTasks, meetings, routines, students } from './data.js'

const lower = (value = '') => value.toLowerCase()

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
  const isTaskQuery = /my tasks?|today['’]?s tasks?|tasks?\s+(for\s+)?today|show.*tasks?/i.test(text)
  const todayTasks = (context.tasks || []).filter((task) => !task.date || !context.today || task.date === context.today)
  const taskList = todayTasks.map((task) => `${task.title} (${task.due || 'Today'} · ${task.priority || 'Medium'})`).join('; ')
  const isMeetingQuery = !/complete plan|prepare.*plan|plan.*tomorrow/i.test(text) && /(my|show|what|list|do i have).*(meeting|meetings|calendar|schedule).*(today|tomorrow)?|meeting.*(today|tomorrow)/i.test(text)
  const requestedDate = /tomorrow/i.test(text) ? 'tomorrow' : 'today'
  const meetingDate = context.liveMeetings || []
  const matchingMeetings = meetingDate.filter((meeting) => {
    if (!meeting.date) return requestedDate === 'today'
    if (requestedDate === 'today') return meeting.date === context.today
    return meeting.date === context.tomorrow
  })
  const meetingList = matchingMeetings.map((meeting) => `${meeting.title} at ${meeting.time || 'an unscheduled time'}${meeting.location ? ` in ${meeting.location}` : ''}`).join('; ')
  const isPlan = classification.intent === 'Daily planning' || lower(text).includes('complete plan')
  const liveSummary = context.liveMeetings?.length || context.liveInbox?.length
    ? ` I also synced ${context.liveMeetings?.length || 0} live meeting${context.liveMeetings?.length === 1 ? '' : 's'} and ${context.liveInbox?.length || 0} live inbox item${context.liveInbox?.length === 1 ? '' : 's'}.`
    : ''
  const response = isTaskQuery
    ? taskList ? `Here are all tasks added for today: ${taskList}.${liveSummary}` : `There are no tasks added for today yet.${liveSummary}`
    : isMeetingQuery
      ? meetingList ? `You have ${requestedDate === 'tomorrow' ? 'tomorrow' : 'today'}: ${meetingList}.` : `You have no saved meetings for ${requestedDate}.`
    : isPlan
    ? 'Tomorrow is protected around teaching and research. Keep 11:00–12:00 for proposal feedback, move the overlapping project review to 13:00, and reserve 17:00 for a short inbox closeout.'
    : classification.intent === 'Email triage'
      ? 'The inbox has one urgent research request and two reply-worthy threads. I drafted replies for review and promoted the Friday proposal deadline into your task list.'
      : classification.intent === 'Routine analysis'
        ? 'Your routine is stable in the morning and compressed late afternoon. Protect a fixed preparation block and move administrative follow-up away from supervision time.'
        : 'I found the relevant academic workload and connected it to your saved priorities. The highest-impact next action is reviewing the research proposal before Friday.'
  return { classification, outputs, response, grounded: isTaskQuery || isMeetingQuery, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
}

export const scenarios = [
  { label: 'Email and task management', prompt: 'Review my emails, summarize important messages, identify deadlines, and prepare a list of tasks requiring attention.' },
  { label: 'Plan next working day', prompt: 'Review my pending academic activities, meetings, and regular responsibilities. Prepare a schedule for my next working day.' },
  { label: 'Understand daily routine', prompt: 'Analyze my routine activities and task history. Identify recurring responsibilities and suggest improvements to my daily productivity.' },
  { label: 'Multi-agent collaboration', prompt: 'Review my emails, identify urgent academic tasks, check my meetings, and prepare a complete plan for tomorrow.' }
]
