export const sampleProfile = { name: 'Alex Morgan', email: 'alex@opstrack.demo', role: 'Operations Lead' }
export const sampleTeam = [
  { name: 'Alex Morgan', email: 'alex@opstrack.demo', role: 'Operations Lead', color: 'bg-[#f8e6eb] text-embers' },
  { name: 'Taylor Park', email: 'taylor@opstrack.demo', role: 'Site Reliability Engineer', color: 'bg-[#eee] text-black' },
  { name: 'Jordan Lee', email: 'jordan@opstrack.demo', role: 'Platform Engineer', color: 'bg-[#f8e6eb] text-embers' },
  { name: 'Sam Rivera', email: 'sam@opstrack.demo', role: 'Support Engineer', color: 'bg-[#eee] text-black' },
]

const recent = [
  ['Payment gateway timeout', 'Payment Services', 'Critical', 'Open', 'Taylor Park'],
  ['Elevated API latency in EU region', 'Platform API', 'High', 'In Progress', 'Jordan Lee'],
  ['Email notification delivery delays', 'Notifications', 'Medium', 'Open', ''],
  ['Intermittent authentication failures', 'Identity & Access', 'High', 'Resolved', 'Alex Morgan'],
  ['Stale search results after deployment', 'Search Infrastructure', 'Low', 'Resolved', 'Sam Rivera'],
]
const examples = [
  ['Database connection pool saturation', 'Database'],
  ['Delayed event processing', 'Event Pipeline'],
  ['Cache invalidation failure', 'Platform API'],
  ['Elevated sign-in errors', 'Identity & Access'],
  ['Background task queue backlog', 'Job Processing'],
  ['Dashboard data refresh delayed', 'Analytics'],
  ['Webhook delivery retries increased', 'Integrations'],
  ['Scheduled export did not complete', 'Reporting'],
]

export function buildSample(now = new Date()) {
  let index = 0
  const targets = [86, 18, 24]
  return [17, 25, 14, 24, 15, 21, 12].flatMap((size, week) =>
    Array.from({ length: size }, (_, position) => {
      const i = index++
      const first = week === 0 ? recent[position] : undefined
      const example = examples[(i + week) % examples.length]
      let status = first?.[3]
      if (!status) {
        const order = i % 3 === 0 ? [1, 0, 2] : i % 5 === 0 ? [2, 0, 1] : [0, 1, 2]
        status = ['Resolved', 'In Progress', 'Open'][order.find((n) => targets[n] > 0)]
      }
      targets[['Resolved', 'In Progress', 'Open'].indexOf(status)]--
      const created = new Date(now)
      created.setDate(created.getDate() - week * 4 - (first ? 0 : 1 + position % 3))
      created.setHours(created.getHours() - (first ? position + 1 : position % 5))
      const ref = `INC-${1048 - i}`
      return {
        id: ref, ref, title: first?.[0] || example[0], category: first?.[1] || example[1],
        priority: first?.[2] || (i % 16 === 0 ? 'Critical' : ['Medium', 'High', 'Low'][i % 3]),
        status, assignee: first ? first[4] : sampleTeam[i % sampleTeam.length].name,
        reporter: i % 4 === 0 ? sampleProfile.email : sampleTeam[(i % 3) + 1].email,
        description: 'The operations team identified unexpected behavior in this service. Review service health and confirm recovery before closing the incident.',
        createdAt: created.toISOString(),
        resolvedDate: status === 'Resolved' ? new Date(Math.min(now.getTime(), created.getTime() + (2.2 + (i % 5)) * 3600000)).toISOString() : null,
        resolutionNotes: status === 'Resolved' ? 'Service health was restored and verified by the on-call engineer.' : '',
      }
    }),
  )
}

// Used only for the sample workspace and as a non-authoritative form preview.
export function estimatePriority(impact, urgency) {
  const score = ['Low', 'Medium', 'High'].indexOf(impact) + ['Low', 'Medium', 'High'].indexOf(urgency)
  return ['Low', 'Medium', 'Medium', 'High', 'Critical'][Math.max(0, score)]
}
