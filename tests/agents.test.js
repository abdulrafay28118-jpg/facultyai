import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyIntent, parseTaskCommand, runAssistant } from '../src/agents.js'

test('parses natural-language task creation commands', () => {
  assert.deepEqual(parseTaskCommand('Jarvis, please add this task: Review proposal on December 29 at 5 PM'), {
    action: 'add',
    title: 'Review proposal',
    datePhrase: 'December 29',
    time: '5 PM',
  })
})

test('parses natural-language task removal commands', () => {
  assert.deepEqual(parseTaskCommand('Can you remove Jogging from my tasks?'), {
    action: 'remove',
    title: 'Jogging',
    datePhrase: '',
    time: '',
  })
})

test('classifies email triage requests', () => {
  const result = classifyIntent('Review my inbox and draft replies')
  assert.equal(result.intent, 'Email triage')
  assert.ok(result.confidence > 0.9)
  assert.ok(result.agents.includes('Email Agent'))
})

test('routes a cross-domain tomorrow plan to multiple agents', () => {
  const result = runAssistant('Review my emails, identify urgent academic tasks, check my meetings, and prepare a complete plan for tomorrow.')
  const names = result.outputs.map((item) => item.name)
  assert.equal(result.classification.intent, 'Email triage')
  assert.ok(names.includes('Email Agent'))
  assert.ok(names.includes('Academic Agent'))
  assert.ok(names.includes('Scheduling Agent'))
  assert.match(result.response, /Tomorrow/)
})

test('recognizes routine analysis', () => {
  const result = runAssistant('Analyze my routine activities and task history')
  assert.equal(result.classification.intent, 'Routine analysis')
  assert.ok(result.outputs.some((item) => item.name === 'Memory Agent'))
})

test('lists all live tasks when asked for today tasks', () => {
  const result = runAssistant('show my tasks today', {
    tasks: [
      { title: 'Jogging', due: 'Today', priority: 'Low' },
      { title: 'Email proposal before 3 today', due: 'Before 3 PM', priority: 'High' },
    ],
  })
  assert.match(result.response, /Jogging/)
  assert.match(result.response, /Email proposal before 3 today/)
  assert.match(result.response, /all tasks added for today/i)
})

test('understands singular task for today wording', () => {
  const result = runAssistant('show my task for today', {
    tasks: [{ title: 'Jogging', due: 'Today', priority: 'Low' }],
  })
  assert.match(result.response, /Jogging/)
})

test('includes live workspace context in task briefings', () => {
  const result = runAssistant('show my tasks today', {
    tasks: [{ title: 'Review proposal', due: 'Before 3 PM', priority: 'High' }],
    liveMeetings: [{ title: 'Faculty sync' }],
    liveInbox: [{ subject: 'Urgent request' }],
  })
  assert.match(result.response, /1 live meeting/)
  assert.match(result.response, /1 live inbox item/)
})

test('answers today meeting questions from live meetings', () => {
  const result = runAssistant('What is my meeting today?', {
    today: '2026-12-28',
    tomorrow: '2026-12-29',
    liveMeetings: [
      { title: 'Meeting with head', date: '2026-12-28', time: '09:00', location: 'F Block' },
      { title: 'Meeting with department', date: '2026-12-29', time: '09:00', location: 'B Block' },
    ],
  })
  assert.match(result.response, /Meeting with head/)
  assert.doesNotMatch(result.response, /Meeting with department/)
  assert.equal(result.grounded, true)
})

test('combines June 12 tasks and meetings without an inaccurate no-task claim', () => {
  const result = runAssistant('What do I have on June 12?', {
    today: '2026-12-28',
    tasks: [{ title: 'Submit progress report', date: '2026-06-12T00:00:00.000Z', due: 'June 12', priority: 'High' }],
    liveMeetings: [{ title: 'Meeting with department', date: '2026-06-12', time: '09:00', location: 'B Block' }],
  })
  assert.match(result.response, /Submit progress report/)
  assert.match(result.response, /Meeting with department/)
  assert.doesNotMatch(result.response, /No saved tasks/)
})

test('does not present passed meetings as upcoming', () => {
  const result = runAssistant('What meetings do I have today?', {
    today: '2026-12-28',
    liveMeetings: [
      { title: 'Meeting with head', date: '2026-12-28', time: '09:00', location: 'F Block', status: 'passed' },
      { title: 'Department meeting', date: '2026-12-28', time: '15:00', location: 'B Block' },
    ],
  })
  assert.match(result.response, /Department meeting/)
  assert.doesNotMatch(result.response, /Meeting with head/)
})
