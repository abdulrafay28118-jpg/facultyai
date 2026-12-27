export const emails = [
  { id: 'e1', sender: 'Dr. Ayesha Khan', subject: 'Research proposal feedback — due Friday', category: 'Research', urgency: 'High', date: 'Today, 08:42', body: 'Please review the attached proposal and share your comments before Friday at 17:00. The grant portal closes Monday.', deadline: 'Friday 17:00', needsReply: true },
  { id: 'e2', sender: 'Department Office', subject: 'Faculty meeting agenda', category: 'Administrative', urgency: 'Medium', date: 'Today, 07:15', body: 'The monthly faculty meeting is scheduled for Wednesday at 14:00. Please add agenda items by Tuesday noon.', deadline: 'Tuesday noon', needsReply: true },
  { id: 'e3', sender: 'Learning Portal', subject: 'Assignment 2 submissions available', category: 'Academic', urgency: 'Medium', date: 'Yesterday, 16:20', body: 'Submissions for Deep Learning Assignment 2 are available for review. Marks are due next week.', deadline: 'Next week', needsReply: false },
  { id: 'e4', sender: 'Sara Ahmed', subject: 'Question about research direction', category: 'Research', urgency: 'Low', date: 'Yesterday, 11:04', body: 'Could we discuss the revised experiment design during our regular supervision slot?', deadline: null, needsReply: true },
  { id: 'e5', sender: 'Library Services', subject: 'Renewal confirmation', category: 'Personal', urgency: 'Low', date: 'Mon, 09:10', body: 'Your reserved research books have been renewed until the end of the month.', deadline: null, needsReply: false }
]

export const academicTasks = [
  { id: 'a1', title: 'Review research proposal feedback', type: 'Research', due: 'Tomorrow', priority: 'High', owner: 'Dr. Ayesha Khan', status: 'Pending', estimate: '45 min' },
  { id: 'a2', title: 'Prepare Deep Learning lecture 12', type: 'Teaching', due: 'Tomorrow', priority: 'High', owner: 'Faculty', status: 'In progress', estimate: '90 min' },
  { id: 'a3', title: 'Grade Assignment 2 submissions', type: 'Assessment', due: 'Next week', priority: 'Medium', owner: 'Faculty', status: 'Pending', estimate: '2 hr' },
  { id: 'a4', title: 'Update departmental meeting agenda', type: 'Administration', due: 'Tuesday noon', priority: 'Medium', owner: 'Faculty', status: 'Pending', estimate: '20 min' },
  { id: 'a5', title: 'Supervision check-in with Sara Ahmed', type: 'Research', due: 'Thursday', priority: 'Low', owner: 'Sara Ahmed', status: 'Planned', estimate: '30 min' }
]

export const meetings = [
  { id: 'm1', title: 'Deep Learning lecture', time: '09:00–10:30', day: 'Tomorrow', kind: 'Teaching', location: 'Room B-204' },
  { id: 'm2', title: 'Faculty meeting', time: '14:00–15:00', day: 'Tomorrow', kind: 'Administration', location: 'Senate Room' },
  { id: 'm3', title: 'Research supervision', time: '16:00–16:30', day: 'Tomorrow', kind: 'Research', location: 'Online' },
  { id: 'm4', title: 'Project review', time: '15:30–16:30', day: 'Tomorrow', kind: 'Research', location: 'Online' }
]

export const routines = [
  { label: 'Morning email triage', days: 'Mon–Fri', average: '25 min', signal: 'Stable' },
  { label: 'Lecture preparation', days: 'Mon, Wed', average: '90 min', signal: 'Recurring' },
  { label: 'Research supervision', days: 'Tue, Thu', average: '45 min', signal: 'Recurring' },
  { label: 'Administrative follow-up', days: 'Friday', average: '40 min', signal: 'Growing' }
]

export const students = [
  { name: 'Sara Ahmed', project: 'Robustness in multimodal classifiers', progress: 72, status: 'On track', next: 'Discuss revised experiment design' },
  { name: 'Bilal Hussain', project: 'Efficient transformer fine-tuning', progress: 48, status: 'Needs attention', next: 'Confirm baseline results' },
  { name: 'Mariam Noor', project: 'Educational data mining', progress: 86, status: 'On track', next: 'Review paper outline' }
]

export const deepLearningMetrics = [
  { label: 'Intent classification accuracy', value: '91.7%', detail: '55 labeled examples' },
  { label: 'Urgency F1 score', value: '0.88', detail: 'High / medium / low' },
  { label: 'Memory retrieval precision@3', value: '0.83', detail: '12 routine queries' },
  { label: 'Scenario pass rate', value: '4 / 4', detail: 'Assignment scenarios' }
]
