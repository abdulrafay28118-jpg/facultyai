import React, { useEffect, useState } from 'react'
import { Activity, ArrowUpRight, Bot, CalendarDays, CalendarPlus, Check, CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, Clock3, Database, FileText, Inbox, LayoutDashboard, Mail, MapPin, Mic, Network, Plus, Search, Download, Send, ShieldCheck, Sparkles, Target, Trash2, UserRound, Volume2, VolumeX, X } from 'lucide-react'
import { academicTasks, deepLearningMetrics, emails, meetings, routines, students } from './data.js'
import { parseTaskCommand, runAssistant, scenarios } from './agents.js'

const navItems = [
  { id: 'overview', label: 'Home', icon: LayoutDashboard },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'planner', label: 'Planner', icon: CalendarDays },
  { id: 'memory', label: 'Memory', icon: Database },
  { id: 'evaluation', label: 'Evidence', icon: Network },
]

function useStoredList(key) {
  const [items, setItems] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(items))
    } catch {
      // The interface still works when browser storage is unavailable.
    }
  }, [key, items])

  return [items, setItems]
}

function Pill({ children, tone = 'neutral' }) { return <span className={`pill pill-${tone}`}>{children}</span> }
function SectionHeading({ eyebrow, title, detail, action }) { return <div className="section-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{detail && <p>{detail}</p>}</div>{action}</div> }
function Metric({ value, label, detail, tone = 'mint' }) { return <div className="metric"><div className={`metric-value ${tone}`}>{value}</div><div className="metric-label">{label}</div><div className="metric-detail">{detail}</div></div> }
function pakistanHour(date) { return Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: 'Asia/Karachi' }).format(date)) }
function pakistanTime(date, options) { return date.toLocaleTimeString('en-PK', { ...options, timeZone: 'Asia/Karachi' }) }
function pakistanDateKey(date) { return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Karachi' }).format(date) }
function greeting(hour) { if (hour < 12) return 'Good morning'; if (hour < 18) return 'Good afternoon'; return 'Good evening' }
function formatLiveDate(value) {
  if (!value) return 'Today'
  const parsed = new Date(`${value}T12:00:00`)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Karachi' })
}

function cleanAssistantText(value = '') {
  return value
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*#{1,6}\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[~*_]/g, '')
    .replace(/^\s*[-+]\s+/gm, '• ')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}

function speechText(value = '') {
  return cleanAssistantText(value).replace(/[•#*_`~]/g, '').replace(/\s+/g, ' ').trim()
}

const monthNumbers = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 }
function dateFromPhrase(value, year = new Date().getFullYear()) {
  const match = String(value || '').match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:,?\s+(\d{4}))?/i)
  if (!match) return null
  return `${match[3] || year}-${String(monthNumbers[match[1].toLowerCase()]).padStart(2, '0')}-${String(Number(match[2])).padStart(2, '0')}`
}

function taskDateFromText(value, today, tomorrow, year) {
  if (/\btomorrow\b/i.test(value)) return tomorrow
  if (/\btoday\b/i.test(value)) return today
  return dateFromPhrase(value, year)
}

function hasPassed(item, now = new Date()) {
  if (!item?.date) return false
  const date = String(item.date).slice(0, 10)
  const timeMatches = String(item.time || item.due || '').match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)?/gi)
  const time = timeMatches?.at(-1)
  let hour = 23
  let minute = 59
  if (time) {
    const match = time.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)?/i)
    hour = Number(match[1])
    minute = Number(match[2] || 0)
    if (match[3]?.toLowerCase() === 'pm' && hour < 12) hour += 12
    if (match[3]?.toLowerCase() === 'am' && hour === 12) hour = 0
  }
  const deadline = new Date(`${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:00`)
  return !Number.isNaN(deadline.getTime()) && deadline < now
}

function BriefingCard({ tasks, liveMeetings, liveInbox, now, onRun }) {
  const openTasks = tasks.filter((task) => !task.completed)
  const urgentInbox = liveInbox.filter((item) => item.urgency === 'High')
  const nextTask = openTasks.find((task) => task.priority === 'High') || openTasks[0]
  const focus = nextTask ? `Start with “${nextTask.title}”.` : urgentInbox.length ? `Review ${urgentInbox[0].subject}.` : 'Your workspace is clear. Pick a meaningful next action.'
  const date = now.toLocaleDateString('en-PK', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'Asia/Karachi' })
  return <section className="briefing-card card"><div className="briefing-icon"><Bot size={20} /></div><div className="briefing-copy"><div className="eyebrow">JARVIS BRIEFING · {date.toUpperCase()}</div><h2>Here’s what needs your attention.</h2><p>{focus} You have {openTasks.length} open task{openTasks.length === 1 ? '' : 's'}, {liveMeetings.length} meeting{liveMeetings.length === 1 ? '' : 's'}, and {urgentInbox.length} urgent inbox item{urgentInbox.length === 1 ? '' : 's'} in your live workspace.</p><div className="briefing-actions"><button className="primary-btn" onClick={() => onRun('Prepare a complete plan for today using my tasks, meetings, and inbox.')}><Sparkles size={14} /> Plan my day</button><span className="briefing-status"><span className="live-dot"></span> Context synced</span></div></div></section>
}

function EditableTaskRow({ task, onUpdate, onComplete, onDelete }) {
  return <div className="task-row" key={task.id}><button className="task-check" aria-label={`Complete ${task.title}`} onClick={() => onComplete(task.id)}></button><div className="task-copy"><strong>{task.title}</strong><span>{task.due || 'No time set'}</span></div><label className="task-date-editor" title={`Change date for ${task.title}`}><CalendarDays size={13} /><input type="date" value={String(task.date || '').slice(0, 10)} onChange={(event) => onUpdate(task.id, { date: event.target.value })} aria-label={`Date for ${task.title}`} /></label><button className="icon-btn" onClick={() => onDelete(task.id)} aria-label={`Delete ${task.title}`}><X size={15} /></button></div>
}

function AssistantConsole({ onRun, lastRun, tasks, setTasks, schedule, setSchedule, assistantState, conversation, onClearConversation }) {
  const [input, setInput] = useState('')
  const [newTask, setNewTask] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [taskDate, setTaskDate] = useState(() => pakistanDateKey(new Date()))
  const [isListening, setIsListening] = useState(false)
  const [speakEnabled, setSpeakEnabled] = useState(true)
  const [wakeEnabled, setWakeEnabled] = useState(false)
  const [wakeActive, setWakeActive] = useState(false)
  const [wakeStatus, setWakeStatus] = useState('off')
  const recognitionRef = React.useRef(null)
  const wakeRecognitionRef = React.useRef(null)
  const wakeEnabledRef = React.useRef(false)
  const wakeActiveRef = React.useRef(false)
  const submit = (value = input) => { if (!value.trim()) return; onRun(value); setInput('') }
  const addTask = () => {
    if (!newTask.trim()) return
    setTasks((current) => [...current, { id: Date.now(), title: newTask.trim(), due: schedule || 'Today', date: taskDate, priority, createdAt: new Date().toISOString() }])
    setNewTask(''); setSchedule(''); setTaskDate(pakistanDateKey(new Date())); setPriority('Medium')
  }
  const toggleVoice = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return
    if (isListening) { recognitionRef.current?.stop(); return }
    const recognition = new Recognition()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onstart = () => setIsListening(true)
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setInput(transcript)
      submit(transcript)
    }
    recognitionRef.current = recognition
    recognition.start()
  }
  const sayActivation = () => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance('JARVIS activated.')
    utterance.rate = 0.96
    utterance.pitch = 0.96
    window.speechSynthesis.speak(utterance)
  }
  const startWakeRecognition = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition || !wakeEnabledRef.current) return
    const recognition = new Recognition()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => {
      if (!event.results[event.resultIndex]?.isFinal) return
      const transcript = event.results[event.resultIndex][0].transcript.trim()
      const wakeMatch = transcript.match(/\bjarvis\s+(?:please\s+)?wake\s+up\b/i)
      if (wakeMatch) {
        wakeActiveRef.current = true
        setWakeActive(true)
        sayActivation()
        const command = transcript.slice(wakeMatch.index + wakeMatch[0].length).trim()
        if (command) submit(command)
      } else if (wakeActiveRef.current && transcript) {
        submit(transcript)
      }
    }
    recognition.onstart = () => setWakeStatus('listening')
    recognition.onerror = (event) => {
      const blocked = ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error)
      setWakeStatus(blocked ? 'permission' : 'error')
    }
    recognition.onend = () => {
      if (wakeEnabledRef.current) window.setTimeout(startWakeRecognition, 250)
    }
    wakeRecognitionRef.current = recognition
    recognition.start()
  }
  const toggleWakeWord = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return
    if (wakeEnabledRef.current) {
      wakeEnabledRef.current = false
      wakeActiveRef.current = false
      setWakeEnabled(false)
      setWakeActive(false)
      setWakeStatus('off')
      wakeRecognitionRef.current?.stop()
      return
    }
    wakeEnabledRef.current = true
    setWakeEnabled(true)
    setWakeActive(false)
    setWakeStatus('starting')
    startWakeRecognition()
  }
  useEffect(() => () => {
    wakeEnabledRef.current = false
    wakeRecognitionRef.current?.stop()
  }, [])
  const speak = () => {
    if (!lastRun?.response || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(speechText(lastRun.response))
    utterance.rate = 0.96
    utterance.pitch = 0.96
    window.speechSynthesis.speak(utterance)
  }
  useEffect(() => {
    if (lastRun?.response && speakEnabled && window.speechSynthesis) speak()
  }, [lastRun])
  return <div className="console card"><div className="console-top"><div><div className="eyebrow"><span className="live-dot"></span> JARVIS COMMAND CENTER</div><h2>What can I take care of?</h2><p className="console-subtitle">Ask naturally. I’ll coordinate your academic workspace and explain the next best action.</p></div><div className="console-icon"><Bot size={21} /></div></div><div className={`input-wrap ${isListening ? 'listening' : ''}`}><Search size={17} /><input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="Try: plan my day around the proposal deadline" /><button className={`voice-btn ${isListening ? 'active' : ''}`} onClick={toggleVoice} aria-label={isListening ? 'Stop listening' : 'Start voice input'} title={isListening ? 'Stop listening' : 'Speak to Jarvis'}><Mic size={16} /></button><button className="primary-btn magnetic-btn" onClick={() => submit()} disabled={assistantState === 'thinking'}><Send size={15} /> {assistantState === 'thinking' ? 'Thinking…' : 'Ask'}</button></div><div className="console-meta"><span><span className="status-dot"></span> {assistantState === 'thinking' ? 'JARVIS is thinking' : 'JARVIS online'}</span><span>Voice {('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) ? 'ready' : 'unavailable'}</span><button className={`wake-btn ${wakeEnabled ? 'active' : ''}`} onClick={toggleWakeWord} disabled={!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)}>{wakeEnabled ? `Wake word ${wakeStatus === 'permission' ? 'blocked' : wakeStatus === 'error' ? 'error' : wakeActive ? 'active' : wakeStatus}` : 'Enable wake word'}</button></div>{wakeStatus === 'permission' && <div className="voice-notice">Microphone access is blocked. Click the lock icon in the address bar, allow Microphone for this site, then enable wake word again.</div>}{wakeStatus === 'error' && <div className="voice-notice">Voice recognition stopped. Check your microphone and browser permissions, then enable wake word again.</div>}<div className="conversation-memory"><span><Database size={12} /> Remembering {conversation.length ? `${Math.min(conversation.length, 8)} recent turns` : 'this conversation'}</span>{conversation.length > 0 && <button onClick={onClearConversation}>Clear memory</button>}</div><div className="quick-actions">{scenarios.map((item) => <button className="quick-btn" key={item.label} onClick={() => submit(item.prompt)}>{item.label}<ArrowUpRight size={13} /></button>)}</div>{lastRun && <div className="run-result"><div className="run-result-header"><div><Pill tone="mint">{lastRun.source === 'LLM' ? 'JARVIS' : lastRun.classification.intent}</Pill><span className="confidence">{lastRun.source === 'LLM' ? lastRun.model || 'AI model' : `${Math.round(lastRun.classification.confidence * 100)}% local confidence`}</span></div><div className="result-actions"><span className="time">{lastRun.timestamp}</span><button className="icon-btn" onClick={() => setSpeakEnabled(!speakEnabled)} aria-label={speakEnabled ? 'Mute automatic speech' : 'Enable automatic speech'}>{speakEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}</button><button className="icon-btn" onClick={speak} aria-label="Read response aloud"><Volume2 size={14} /></button></div></div><p>{lastRun.response}</p><div className="trace">{lastRun.outputs.map((item) => <span key={item.name} className="trace-chip"><Check size={12} />{item.name.replace(' Agent', '')}</span>)}</div></div>}<div className="first-inputs"><input value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTask()} placeholder="Add a task" /><input value={schedule} onChange={(e) => setSchedule(e.target.value)} placeholder="Due / time" /><input type="date" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} aria-label="Task date" /><select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Task priority"><option>High</option><option>Medium</option><option>Low</option></select><button className="secondary-btn toggle-btn" onClick={addTask}><Target size={15} /> Add task</button></div></div>
}

function LiveWorkspace({ liveMeetings, liveInbox, onAddMeeting, onRemoveMeeting, onAddInbox, onRemoveInbox }) {
  const [mode, setMode] = useState('meeting')
  const [meeting, setMeeting] = useState({ title: '', date: '', time: '', location: '' })
  const [message, setMessage] = useState({ sender: '', subject: '', body: '', urgency: 'Medium' })

  const saveMeeting = () => {
    if (!meeting.title.trim()) return
    onAddMeeting({ title: meeting.title.trim(), date: meeting.date, time: meeting.time || '09:00', location: meeting.location.trim() || 'Not specified' })
    setMeeting({ title: '', date: '', time: '', location: '' })
  }

  const saveMessage = () => {
    if (!message.sender.trim() || !message.subject.trim()) return
    onAddInbox({ sender: message.sender.trim(), subject: message.subject.trim(), body: message.body.trim() || 'No message preview added.', urgency: message.urgency })
    setMessage({ sender: '', subject: '', body: '', urgency: 'Medium' })
  }

  return <section className="live-workspace card"><SectionHeading eyebrow="LIVE WORKSPACE" title="Your meetings and inbox" detail="Updates appear instantly on Home, Planner, and Inbox." action={<Pill tone="mint"><Activity size={12} /> Live updates</Pill>} /><div className="live-tabs"><button className={mode === 'meeting' ? 'active' : ''} onClick={() => setMode('meeting')}><CalendarPlus size={14} /> Add meeting</button><button className={mode === 'inbox' ? 'active' : ''} onClick={() => setMode('inbox')}><Mail size={14} /> Add inbox item</button></div>{mode === 'meeting' ? <><div className="live-form-grid"><input value={meeting.title} onChange={(e) => setMeeting({ ...meeting, title: e.target.value })} placeholder="Meeting title" /><input type="date" value={meeting.date} onChange={(e) => setMeeting({ ...meeting, date: e.target.value })} /><input type="time" value={meeting.time} onChange={(e) => setMeeting({ ...meeting, time: e.target.value })} /><input value={meeting.location} onChange={(e) => setMeeting({ ...meeting, location: e.target.value })} placeholder="Location or link" /></div><button className="primary-btn" onClick={saveMeeting}><Plus size={15} /> Save meeting</button><div className="live-list">{liveMeetings.length ? liveMeetings.slice(-3).reverse().map((item) => <div className="live-row" key={item.id}><div className="live-row-icon"><CalendarDays size={15} /></div><div><strong>{item.title}</strong><span>{formatLiveDate(item.date)} · {item.time} · {item.location}</span>{item.status === 'passed' && <Pill>Passed</Pill>}</div><button className="icon-btn" onClick={() => onRemoveMeeting(item.id)} aria-label={`Remove ${item.title}`}><Trash2 size={14} /></button></div>) : <div className="live-empty">No live meetings added yet.</div>}</div></> : <><div className="live-form-grid inbox-form"><input value={message.sender} onChange={(e) => setMessage({ ...message, sender: e.target.value })} placeholder="Sender name or email" /><input value={message.subject} onChange={(e) => setMessage({ ...message, subject: e.target.value })} placeholder="Subject" /><select value={message.urgency} onChange={(e) => setMessage({ ...message, urgency: e.target.value })} aria-label="Email urgency"><option>High</option><option>Medium</option><option>Low</option></select><textarea value={message.body} onChange={(e) => setMessage({ ...message, body: e.target.value })} placeholder="Message preview" rows="2" /></div><button className="primary-btn" onClick={saveMessage}><Plus size={15} /> Add inbox item</button><div className="live-list">{liveInbox.length ? liveInbox.slice(-3).reverse().map((item) => <div className="live-row" key={item.id}><div className="live-row-icon"><Mail size={15} /></div><div><strong>{item.subject}</strong><span>{item.sender} · Just now</span></div><button className="icon-btn" onClick={() => onRemoveInbox(item.id)} aria-label={`Remove ${item.subject}`}><Trash2 size={14} /></button></div>) : <div className="live-empty">No live inbox items added yet.</div>}</div></>}</section>
}

function Overview({ onRun, lastRun, tasks, setTasks, schedule, setSchedule, now, liveMeetings, liveInbox, onAddMeeting, onRemoveMeeting, onAddInbox, onRemoveInbox, assistantState, conversation, onClearConversation }) {
  const time = pakistanTime(now, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const date = now.toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' })
  const todayKey = pakistanDateKey(now)
  const todayTasks = tasks.filter((task) => (!task.date || task.date === todayKey) && !task.completed)
  const openTasks = tasks.filter((task) => !task.completed)
  const visibleTasks = todayTasks.length ? todayTasks : openTasks.slice(0, 6)
  const hasTasks = openTasks.length > 0
  const updateTask = (id, changes) => setTasks((current) => current.map((task) => task.id === id ? { ...task, ...changes, autoClosed: false } : task))
  const completeTask = (id) => setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: true, completedAt: new Date().toISOString() } : task))
  const deleteTask = (id) => setTasks((current) => current.filter((task) => task.id !== id))
  return <><div className="hero"><div><div className="eyebrow">{date.toUpperCase()}</div><h1>{greeting(pakistanHour(now))}, <em>Rafay.</em></h1></div><div className="hero-side"><div className="hero-time">{time}</div><div className="hero-zone">PKT · Islamabad</div><div className="system-health"><span className="live-dot"></span>Live</div></div></div><div className="metrics-grid"><Metric value={String(openTasks.length).padStart(2, '0')} label="Tasks" detail={hasTasks ? 'Open in workspace' : 'Empty'} tone="amber" /><Metric value={String(liveMeetings.length).padStart(2, '0')} label="Meetings" detail={liveMeetings.length ? 'Live workspace' : 'Add a meeting'} /><Metric value={String(liveInbox.length).padStart(2, '0')} label="Inbox" detail={liveInbox.length ? 'Live workspace' : 'Add an inbox item'} tone="rose" /><Metric value={String(tasks.filter((task) => task.priority === 'High' && !task.completed).length).padStart(2, '0')} label="Focus" detail={hasTasks ? 'High-priority items' : 'Add your first task'} /></div><BriefingCard tasks={tasks} liveMeetings={liveMeetings} liveInbox={liveInbox} now={now} onRun={onRun} /><LiveWorkspace liveMeetings={liveMeetings} liveInbox={liveInbox} onAddMeeting={onAddMeeting} onRemoveMeeting={onRemoveMeeting} onAddInbox={onAddInbox} onRemoveInbox={onRemoveInbox} /><AssistantConsole onRun={onRun} lastRun={lastRun} tasks={tasks} setTasks={setTasks} schedule={schedule} setSchedule={setSchedule} assistantState={assistantState} conversation={conversation} onClearConversation={onClearConversation} />{visibleTasks.length ? <section className="card home-tasks"><SectionHeading eyebrow="YOUR TASKS" title={todayTasks.length ? 'Today' : 'Open tasks'} detail={todayTasks.length ? 'Change a task date directly below.' : `${openTasks.length} open task${openTasks.length === 1 ? '' : 's'} across your workspace`} action={todayTasks.length ? <button className="secondary-btn pulse-btn" onClick={() => setTasks((current) => current.map((task) => (!task.date || task.date === todayKey) ? { ...task, completed: true, completedAt: new Date().toISOString() } : task))}>Complete today</button> : null} /><div className="task-list">{visibleTasks.map((task) => <EditableTaskRow key={task.id} task={task} onUpdate={updateTask} onComplete={completeTask} onDelete={deleteTask} />)}</div></section> : <div className="empty-state card"><div className="empty-mark"><Sparkles size={24} /></div><strong>No tasks yet</strong><button className="secondary-btn magnetic-btn" onClick={() => document.querySelector('.first-inputs input')?.focus()}>Add your first task</button></div>}</>
}

function InboxView({ liveInbox, onRemoveInbox, onUpdateInbox }) {
  const allEmails = [...liveInbox, ...emails]
  const [approved, setApproved] = useState([])
  const [selected, setSelected] = useState(allEmails[0])
  useEffect(() => { setSelected((current) => allEmails.find((email) => email.id === current?.id) || allEmails[0]) }, [liveInbox])
  return <><SectionHeading eyebrow="INBOX" title="Email triage" detail={`${liveInbox.length} live item${liveInbox.length === 1 ? '' : 's'} · synthetic examples below`} action={<Pill tone="success"><ShieldCheck size={13} /> Approval gate</Pill>} /><div className="content-grid"><div className="list-panel card">{liveInbox.length > 0 && <div className="panel-label"><Activity size={12} /> LIVE INBOX</div>}{allEmails.map((email) => <button className={`email-row ${selected?.id === email.id ? 'selected' : ''}`} key={email.id} onClick={() => setSelected(email)}><div className={`priority-bar ${email.urgency.toLowerCase()}`}></div><div className="email-main"><div className="email-meta"><strong>{email.sender}</strong><span>{email.date}</span></div><h3>{email.subject}</h3><p>{email.body}</p><div className="email-tags"><Pill tone={email.urgency === 'High' ? 'rose' : email.urgency === 'Medium' ? 'amber' : 'neutral'}>{email.urgency}</Pill><Pill>{email.category}</Pill>{email.source === 'Live' && <Pill tone="mint">Live</Pill>}{email.needsReply && <Pill tone="mint">Reply</Pill>}</div></div><ChevronRight size={16} /></button>)}</div>{selected && <div className="detail-panel card"><div className="eyebrow">MESSAGE</div><div className="detail-icon"><FileText size={20} /></div><h2>{selected.subject}</h2><p className="detail-sender">{selected.sender} · {selected.date}</p>{selected.source === 'Live' && <Pill tone="mint">Live inbox item</Pill>}<div className="analysis-box"><div className="analysis-line"><span>Category</span><strong>{selected.category}</strong></div><div className="analysis-line"><span>Urgency</span><Pill tone={selected.urgency === 'High' ? 'rose' : 'amber'}>{selected.urgency}</Pill></div><div className="analysis-line"><span>Deadline</span><strong>{selected.deadline || 'None'}</strong></div></div><p className="message-body">{selected.body}</p>{selected.needsReply && <div className="reply-box"><div className="eyebrow">DRAFT REPLY</div><p>Thank you for the update. I will review this and share my comments before the requested deadline.</p><div className="reply-actions"><button className="secondary-btn" onClick={() => setApproved([...approved, selected.id])}><Check size={15} /> {approved.includes(selected.id) ? 'Approved' : 'Approve'}</button><button className="icon-btn"><X size={16} /></button></div></div>}{selected.source === 'Live' && <><div className="urgency-editor"><span>Change urgency</span><select value={selected.urgency} onChange={(e) => onUpdateInbox(selected.id, e.target.value)}><option>High</option><option>Medium</option><option>Low</option></select></div><button className="danger-btn" onClick={() => onRemoveInbox(selected.id)}><Trash2 size={14} /> Remove live item</button></>}</div>}</div></>
}

function PlannerView({ liveMeetings, onRemoveMeeting }) {
  const [dayOffset, setDayOffset] = useState(1)
  const [events, setEvents] = useState(() => meetings.map((item) => ({ ...item, id: item.id, time: item.time })))
  const [conflictResolved, setConflictResolved] = useState(false)
  const selectedDate = new Date()
  selectedDate.setDate(selectedDate.getDate() + dayOffset)
  const dateLabel = selectedDate.toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' })
  const shortDate = selectedDate.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Karachi' })
  const liveForDay = liveMeetings.filter((item) => !item.date || item.date === pakistanDateKey(selectedDate))
  const schedule = [...events.map((item) => ({ ...item, source: 'schedule' })), ...liveForDay.map((item) => ({ ...item, time: item.time || '09:00', kind: 'Live', source: 'live' }))].sort((a, b) => String(a.time).localeCompare(String(b.time)))
  const resolveConflict = () => { setEvents(events.map((item) => item.id === 'm4' ? { ...item, time: '13:00–13:40', moved: true } : item)); setConflictResolved(true) }
  const addFocusBlock = () => { const id = `focus-${Date.now()}`; setEvents([...events, { id, title: 'Protected focus block', time: '17:00–17:45', day: 'Selected day', kind: 'Focus', location: 'Deep work', added: true }]) }
  const exportCalendar = () => { const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Faculty AI//Planner//EN']; schedule.forEach((item) => lines.push('BEGIN:VEVENT', `UID:${item.id}@facultyai`, `SUMMARY:${item.title}`, `DESCRIPTION:${item.kind || 'Planning'} · ${item.location || ''}`, `DTSTART:${pakistanDateKey(selectedDate).replaceAll('-', '')}T090000`, 'END:VEVENT')); lines.push('END:VCALENDAR'); const blob = new Blob([lines.join('\n')], { type: 'text/calendar' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = `faculty-ai-${pakistanDateKey(selectedDate)}.ics`; anchor.click(); URL.revokeObjectURL(url) }
  return <><SectionHeading eyebrow="PLANNER" title="Your command schedule" detail={`${schedule.length} blocks · ${shortDate}`} action={<div className="planner-actions"><button className="secondary-btn" onClick={() => setDayOffset(0)}>Today</button><button className="secondary-btn" onClick={() => setDayOffset(dayOffset - 1)} aria-label="Previous day"><ChevronLeft size={15} /></button><button className="secondary-btn" onClick={() => setDayOffset(dayOffset + 1)} aria-label="Next day"><ChevronRight size={15} /></button><button className="secondary-btn" onClick={exportCalendar}><Download size={15} /> Export</button></div>} /><div className="planner-toolbar card"><div><span className="eyebrow">ACTIVE DAY</span><strong>{dateLabel}</strong><span className="planner-toolbar-note">Drag-free controls keep your schedule quick to edit.</span></div><button className="primary-btn" onClick={addFocusBlock}><Plus size={15} /> Add focus block</button></div>{liveMeetings.length > 0 && <section className="card live-planner"><SectionHeading eyebrow="LIVE MEETINGS" title="Connected workspace" action={<Pill tone="mint"><Activity size={12} /> Synced</Pill>} /><div className="live-list">{liveForDay.map((item) => <div className="live-row" key={item.id}><div className="live-row-icon"><CalendarDays size={15} /></div><div><strong>{item.title}</strong><span>{formatLiveDate(item.date)} · {item.time} · {item.location}</span>{item.status === 'passed' && <Pill>Passed</Pill>}</div><button className="icon-btn" onClick={() => onRemoveMeeting(item.id)} aria-label={`Remove ${item.title}`}><Trash2 size={14} /></button></div>)}</div></section>}{liveMeetings.length === 0 && <div className="inline-notice"><CalendarPlus size={16} /><span>Add a meeting from Home to place it in your live schedule.</span></div>}<div className="planner-top"><section className="card day-summary"><div className="day-header"><div><div className="day-name">{dateLabel.split(',')[0].toUpperCase()}</div><strong>{dateLabel.split(',').slice(1).join(',').trim()}</strong></div><Pill tone="mint"><Clock3 size={12} /> {schedule.length} blocks</Pill></div><div className="timeline">{schedule.map((item) => <div className={`timeline-row ${item.kind === 'Research' && !conflictResolved ? 'highlight' : ''} ${item.moved ? 'moved' : ''}`} key={item.id}><span className="timeline-mark"></span><span><strong>{item.time}</strong><small>{item.title} · {item.location || item.kind}</small></span><Pill tone={item.kind === 'Focus' ? 'mint' : item.kind === 'Research' ? 'amber' : 'neutral'}>{item.kind || 'Block'}</Pill></div>)}</div></section><section className={`card conflict-card ${conflictResolved ? 'resolved' : ''}`}><div className="eyebrow">{conflictResolved ? 'RESOLVED' : 'CONFLICT DETECTED'}</div><div className="conflict-icon">{conflictResolved ? <Check size={20} /> : <CircleAlert size={20} />}</div><h2>{conflictResolved ? 'Project review moved successfully' : 'Project review overlaps supervision'}</h2><p>{conflictResolved ? 'Your supervision window is protected and the moved block is now visible in the schedule.' : '15:30–16:30 overlaps with Research supervision.'}</p>{!conflictResolved && <button className="secondary-btn" onClick={resolveConflict}>Move to 13:00–13:40 <ChevronRight size={15} /></button>}<div className="suggested"><span>{conflictResolved ? 'New time' : 'Recommended slot'}</span><strong>{conflictResolved ? '13:00–13:40' : '13:00–13:40'}</strong></div></section></div><div className="two-col"><section className="card"><SectionHeading eyebrow="TASKS" title="Academic workload" /><div className="task-list">{academicTasks.map((task) => <div className="task-row" key={task.id}><div className={`task-check ${task.status === 'In progress' ? 'progress' : ''}`}>{task.status === 'In progress' ? <Activity size={13} /> : null}</div><div className="task-copy"><strong>{task.title}</strong><span>{task.type} · {task.estimate}</span></div><Pill tone={task.priority === 'High' ? 'rose' : task.priority === 'Medium' ? 'amber' : 'neutral'}>{task.due}</Pill></div>)}</div></section><section className="card"><SectionHeading eyebrow="STUDENTS" title="Progress" /><div className="student-list">{students.map((student) => <div className="student-row" key={student.name}><div className="avatar">{student.name.split(' ').map((n) => n[0]).join('')}</div><div className="student-copy"><strong>{student.name}</strong><span>{student.project}</span><div className="progress-line"><i style={{ width: `${student.progress}%` }}></i></div></div><div className="student-progress"><strong>{student.progress}%</strong><small>{student.status}</small></div></div>)}</div></section></div></>
}

function MemoryView({ tasks, liveMeetings, liveInbox }) {
  const titleCounts = tasks.reduce((counts, task) => { const key = task.title.trim().toLowerCase(); counts[key] = counts[key] ? { ...counts[key], count: counts[key].count + 1 } : { label: task.title, count: 1 }; return counts }, {})
  const userRecurring = Object.values(titleCounts).filter((item) => item.count > 1)
  const recurringActivities = userRecurring.length ? userRecurring.map((item) => ({ label: item.label, detail: `Added ${item.count} times`, signal: 'Detected' })) : routines.map((routine) => ({ label: routine.label, detail: `${routine.days} · ${routine.average}`, signal: routine.signal }))
  const workloadTotal = tasks.length + liveMeetings.length + liveInbox.length
  const highPriority = tasks.filter((task) => task.priority === 'High').length + liveInbox.filter((item) => item.urgency === 'High').length
  const routineSummary = tasks.length ? `Your routine currently contains ${tasks.length} saved task${tasks.length === 1 ? '' : 's'}, ${liveMeetings.length} meeting${liveMeetings.length === 1 ? '' : 's'}, and ${liveInbox.length} inbox item${liveInbox.length === 1 ? '' : 's'}. Rafay will recognize repeated task names as recurring activities.` : 'No personal tasks have been added yet. Add the same activity more than once and Rafay will identify it as recurring work.'
  return <><SectionHeading eyebrow="MEMORY" title="Routine intelligence" detail="Derived from your live workspace" action={<Pill tone="mint"><Database size={13} /> Learning</Pill>} /><div className="memory-hero card"><div className="memory-orbit"><div className="orbit-ring ring-one"></div><div className="orbit-ring ring-two"></div><div className="orbit-core"><Sparkles size={23} /><strong>{recurringActivities.length}</strong><span>patterns</span></div></div><div className="memory-copy"><div className="eyebrow">ROUTINE SUMMARY</div><h2>{userRecurring.length ? 'Repeated work detected.' : 'Your routine is ready to learn.'}</h2><p>{routineSummary}</p><div className="memory-tags"><Pill>{userRecurring.length ? `${userRecurring.length} recurring activities` : 'Baseline routines available'}</Pill><Pill tone="amber">{highPriority} high-priority items</Pill><Pill tone="mint">Live workspace analysis</Pill></div></div></div><section className="card"><SectionHeading eyebrow="WORKLOAD" title="Current workload" detail="Tasks, meetings, and inbox items combined" /><div className="metrics-grid"><Metric value={String(workloadTotal).padStart(2, '0')} label="Open items" detail="Across workspace" tone="amber" /><Metric value={String(tasks.length).padStart(2, '0')} label="Tasks" detail="Saved by you" /><Metric value={String(highPriority).padStart(2, '0')} label="High priority" detail="Needs attention" tone="rose" /></div></section><div className="two-col"><section className="card"><SectionHeading eyebrow="RECURRING ACTIVITIES" title="Detected patterns" detail={userRecurring.length ? 'Based on repeated task names' : 'Baseline routine patterns'} /><div className="routine-list">{recurringActivities.map((item) => <div className="routine-row" key={item.label}><Clock3 size={16} /><div><strong>{item.label}</strong><span>{item.detail}</span></div><Pill tone={item.signal === 'Growing' || item.signal === 'Detected' ? 'amber' : 'mint'}>{item.signal}</Pill></div>)}</div></section><section className="card"><SectionHeading eyebrow="ROUTINE WORK" title="Summary" /><div className="recommendation"><span>01</span><div><strong>Tasks</strong><p>{tasks.length} saved task{tasks.length === 1 ? '' : 's'} in your workspace.</p></div></div><div className="recommendation"><span>02</span><div><strong>Coordination</strong><p>{liveMeetings.length} meeting{liveMeetings.length === 1 ? '' : 's'} and {liveInbox.length} inbox item{liveInbox.length === 1 ? '' : 's'} tracked.</p></div></div><div className="recommendation"><span>03</span><div><strong>Next signal</strong><p>{highPriority ? 'Protect time for high-priority work.' : 'Add priorities to tasks to improve workload planning.'}</p></div></div></section></div></>
}

function EvaluationView() { return <><SectionHeading eyebrow="EVIDENCE" title="Model evidence" detail="Assignment coverage" action={<Pill tone="success"><Check size={13} /> 4 / 4</Pill>} /><div className="metrics-grid evaluation-metrics">{deepLearningMetrics.map((item) => <Metric key={item.label} value={item.value} label={item.label} detail={item.detail} />)}</div><div className="two-col"><section className="card"><SectionHeading eyebrow="PIPELINE" title="Model flow" /><div className="pipeline">{['Instruction', 'Classifier', 'Router', 'Agents + memory', 'Plan'].map((step, i) => <div className="pipeline-step" key={step}><span>0{i + 1}</span><strong>{step}</strong>{i < 4 && <ChevronRight size={16} />}</div>)}</div><div className="model-note"><Bot size={18} /><div><strong>Baseline</strong><p>TF-IDF classification and cosine retrieval are documented in the notebook.</p></div></div></section><section className="card"><SectionHeading eyebrow="CHECKLIST" title="Ready" /><div className="checklist">{['Natural language', 'Email approval', 'Academic tasks', 'Calendar conflicts', 'Routine memory', 'Multi-agent workflow', 'Deep-learning notebook', 'Report and README'].map((item) => <div className="check-row" key={item}><span><Check size={13} /></span><strong>{item}</strong><Pill tone="success">Ready</Pill></div>)}</div></section></div><div className="card scenario-table"><SectionHeading eyebrow="SCENARIOS" title="Demonstrations" /><div className="scenario-grid">{scenarios.map((item, i) => <div className="scenario-card" key={item.label}><div className="scenario-number">0{i + 1}</div><strong>{item.label}</strong><p>{item.prompt}</p><Pill tone="mint"><Check size={12} /> Covered</Pill></div>)}</div></div></> }

export default function App() {
  const [view, setView] = useState('overview')
  const [lastRun, setLastRun] = useState(null)
  const [assistantState, setAssistantState] = useState('ready')
  const assistantRequestRef = React.useRef(null)
  const [tasks, setTasks] = useStoredList('rafay-tasks')
  const [schedule, setSchedule] = useState('')
  const [now, setNow] = useState(new Date())
  const [liveMeetings, setLiveMeetings] = useStoredList('rafay-live-meetings')
  const [liveInbox, setLiveInbox] = useStoredList('rafay-live-inbox')
  const [conversation, setConversation] = useStoredList('rafay-conversation')

  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer) }, [])
  useEffect(() => {
    const expirePassedItems = () => {
      const currentTime = new Date()
      setTasks((current) => current.map((task) => hasPassed(task, currentTime) && !task.completed ? { ...task, completed: true, autoClosed: true, completedAt: currentTime.toISOString() } : task))
      setLiveMeetings((current) => current.map((meeting) => hasPassed(meeting, currentTime) && meeting.status !== 'passed' ? { ...meeting, status: 'passed', passedAt: currentTime.toISOString() } : meeting))
    }
    expirePassedItems()
    const timer = setInterval(expirePassedItems, 30_000)
    return () => clearInterval(timer)
  }, [setTasks, setLiveMeetings])

  const addMeeting = (item) => setLiveMeetings((current) => [...current, { ...item, id: `live-meeting-${Date.now()}` }])
  const removeMeeting = (id) => setLiveMeetings((current) => current.filter((item) => item.id !== id))
  const addInbox = (item) => setLiveInbox((current) => [{ ...item, id: `live-inbox-${Date.now()}`, category: 'Personal', urgency: item.urgency || 'Medium', date: 'Just now', deadline: null, needsReply: false, source: 'Live' }, ...current])
  const removeInbox = (id) => setLiveInbox((current) => current.filter((item) => item.id !== id))
  const updateInbox = (id, urgency) => setLiveInbox((current) => current.map((item) => item.id === id ? { ...item, urgency } : item))
  const current = navItems.find((item) => item.id === view)
  const run = async (text) => {
    assistantRequestRef.current?.abort()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const recentConversation = conversation.slice(-8)
    const local = runAssistant(text, { tasks, today: pakistanDateKey(now), tomorrow: pakistanDateKey(tomorrow), liveMeetings, liveInbox, conversation: recentConversation })
    const todayKey = pakistanDateKey(now)
    const tomorrowKey = pakistanDateKey(tomorrow)
    const taskCommand = parseTaskCommand(text)
    if (taskCommand?.action === 'add') {
      const title = taskCommand.title
      const date = taskDateFromText(taskCommand.datePhrase || text, todayKey, tomorrowKey, now.getFullYear()) || todayKey
      const time = taskCommand.time
      if (title) {
        setTasks((current) => [...current, { id: Date.now(), title, due: time || 'Today', date, priority: 'Medium', createdAt: new Date().toISOString() }])
        local.response = `Added the task “${title}” for ${date}${time ? ` at ${time}` : ''}.`
        local.grounded = true
      }
    } else if (taskCommand?.action === 'remove') {
      const title = taskCommand.title
      const match = tasks.find((task) => task.title.trim().toLowerCase() === title.toLowerCase()) || tasks.find((task) => task.title.trim().toLowerCase().includes(title.toLowerCase()))
      if (match) {
        setTasks((current) => current.filter((task) => task.id !== match.id))
        local.response = `Removed the task “${match.title}”.`
      } else {
        local.response = `I could not find an open task named “${title}”.`
      }
      local.grounded = true
    }
    const moveMatch = text.match(/\bmove\b.*?\bmeeting\b.*?\bto\b\s+((?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(?:,?\s+\d{4})?)/i)
    if (moveMatch) {
      const targetDate = dateFromPhrase(moveMatch[1], now.getFullYear())
      const sourceDate = dateFromPhrase(text, now.getFullYear())
      const referencedMeeting = liveMeetings.find((item) => sourceDate && item.date?.startsWith(sourceDate)) || liveMeetings.find((item) => text.toLowerCase().includes(item.title.toLowerCase())) || liveMeetings[0]
      if (referencedMeeting && targetDate) {
        const updatedMeeting = { ...referencedMeeting, date: targetDate }
        setLiveMeetings((current) => current.map((item) => item.id === referencedMeeting.id ? updatedMeeting : item))
        local.response = `Moved ${referencedMeeting.title} from ${referencedMeeting.date || 'the previous date'} to ${targetDate}.`
        local.grounded = true
      }
    }
    setConversation((current) => [...current.slice(-18), { role: 'user', content: text }, { role: 'assistant', content: local.response }])
    setLastRun({ ...local, source: 'Local fallback' })
    setAssistantState('thinking')
    setView('overview')
    if (local.grounded) {
      setAssistantState('ready')
      return
    }
    const controller = new AbortController()
    assistantRequestRef.current = controller
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    try {
      const response = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal, body: JSON.stringify({ prompt: text, context: { today: pakistanDateKey(now), tomorrow: pakistanDateKey(tomorrow), tasks, liveMeetings, liveInbox, conversation: recentConversation } }) })
      if (!response.ok) throw new Error('Assistant API unavailable')
      const data = await response.json()
      setLastRun((current) => current?.timestamp === local.timestamp ? { ...local, response: cleanAssistantText(data.answer), source: 'LLM', model: data.model } : current)
      setConversation((current) => { const next = [...current]; const index = next.map((item) => item.role).lastIndexOf('assistant'); if (index >= 0) next[index] = { ...next[index], content: cleanAssistantText(data.answer) }; return next })
    } catch {
      setLastRun((current) => current?.timestamp === local.timestamp ? { ...local, source: 'Local fallback' } : current)
    } finally {
      window.clearTimeout(timeout)
      setAssistantState('ready')
    }
  }
  const clearConversation = () => setConversation([])
  return <div className="app-shell"><header className="sidebar"><div className="brand"><div className="brand-mark"><span></span><span></span><span></span></div><div><strong>Faculty<span>AI</span></strong><small>ACADEMIC COMMAND CENTER</small></div></div><nav>{navItems.map(({ id, label, icon: Icon }) => <button className={view === id ? 'active' : ''} key={id} onClick={() => setView(id)}><Icon size={15} /><span>{label}</span>{id === 'inbox' && liveInbox.length > 0 && <b>{liveInbox.length}</b>}</button>)}</nav></header><main className="main"><div className="content"><div className="view-keyline"><span className="view-kicker"><span className="signal-line"></span>{current?.label || 'Home'} / FACULTY AI</span><span className="updated">LIVE WORKSPACE · {pakistanTime(now, { hour: '2-digit', minute: '2-digit' })} PKT</span></div>{view === 'overview' && <Overview onRun={run} lastRun={lastRun} tasks={tasks} setTasks={setTasks} schedule={schedule} setSchedule={setSchedule} now={now} liveMeetings={liveMeetings} liveInbox={liveInbox} onAddMeeting={addMeeting} onRemoveMeeting={removeMeeting} onAddInbox={addInbox} onRemoveInbox={removeInbox} assistantState={assistantState} conversation={conversation} onClearConversation={clearConversation} />}{view === 'inbox' && <InboxView liveInbox={liveInbox} onRemoveInbox={removeInbox} onUpdateInbox={updateInbox} />}{view === 'planner' && <PlannerView liveMeetings={liveMeetings} onRemoveMeeting={removeMeeting} />}{view === 'memory' && <MemoryView tasks={tasks} liveMeetings={liveMeetings} liveInbox={liveInbox} />}{view === 'evaluation' && <EvaluationView />}</div></main><footer><span>FacultyAI · JARVIS workspace</span><span><span className="live-dot"></span> Local state synced</span></footer></div>
}
