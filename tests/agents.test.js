import test from 'node:test'
import assert from 'node:assert/strict'
import { classifyIntent, runAssistant } from '../src/agents.js'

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
