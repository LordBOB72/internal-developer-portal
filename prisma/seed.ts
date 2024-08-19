import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const platform = await prisma.team.upsert({
    where: { slug: 'platform' },
    update: {},
    create: {
      name: 'Platform',
      slug: 'platform',
      description: 'Owns core infrastructure, CI/CD, and developer tooling.',
      oncallLink: 'https://app.pagerduty.com/teams/platform',
      members: {
        create: [
          { name: 'Ada Osei',    email: 'ada@example.com',    role: 'lead' },
          { name: 'Kenji Mori',  email: 'kenji@example.com',  role: 'member' },
        ],
      },
    },
  })

  const billing = await prisma.team.upsert({
    where: { slug: 'billing' },
    update: {},
    create: {
      name: 'Billing',
      slug: 'billing',
      description: 'Payments, invoicing, and subscription management.',
      members: {
        create: [
          { name: 'Fatima Al-Rashid', email: 'fatima@example.com', role: 'lead' },
        ],
      },
    },
  })

  const apiGateway = await prisma.service.upsert({
    where: { slug: 'api-gateway' },
    update: {},
    create: {
      name: 'api-gateway',
      slug: 'api-gateway',
      description: 'Entry point for all external traffic. Handles auth, rate limiting, and routing.',
      repoUrl: 'https://github.com/example/api-gateway',
      language: 'Go',
      deployTarget: 'k8s',
      tier: 1,
      teamId: platform.id,
      slos: {
        create: [
          { name: 'Availability', type: 'availability', target: 99.9, currentValue: 99.95, errorBudget: 72.0 },
          { name: 'p99 latency',  type: 'latency',       target: 99.0, currentValue: 98.8,  errorBudget: 18.5 },
        ],
      },
      runbooks: {
        create: [{
          title: 'High error rate',
          content: `## High error rate runbook

### Symptoms
- Error rate > 1% for more than 5 minutes
- Alerts firing in #platform-alerts

### Steps

1. Check the dashboard for which upstream is returning errors:
   \`\`\`bash
   kubectl logs -l app=api-gateway --tail=200 | grep ERROR
   \`\`\`
2. If it's the auth service, page the platform on-call.
3. If it's a downstream service, check their status page and notify their team.

### Rollback
\`\`\`bash
kubectl rollout undo deployment/api-gateway
\`\`\`
`,
        }],
      },
      checklists: {
        create: [
          { title: 'Read the architecture doc',          order: 1 },
          { title: 'Set up local kubeconfig',            order: 2, description: 'Ask @platform for the dev cluster kubeconfig.' },
          { title: 'Run the smoke test suite locally',   order: 3 },
          { title: 'Shadow an on-call rotation',         order: 4 },
        ],
      },
    },
  })

  const paymentService = await prisma.service.upsert({
    where: { slug: 'payment-service' },
    update: {},
    create: {
      name: 'payment-service',
      slug: 'payment-service',
      description: 'Handles charge, refund, and dispute workflows via Stripe.',
      repoUrl: 'https://github.com/example/payment-service',
      language: 'TypeScript',
      deployTarget: 'k8s',
      tier: 1,
      teamId: billing.id,
      slos: {
        create: [
          { name: 'Availability', type: 'availability', target: 99.99, currentValue: 99.99, errorBudget: 95.0 },
        ],
      },
    },
  })

  // api-gateway -> payment-service dependency
  await prisma.serviceDependency.upsert({
    where: { sourceId_targetId: { sourceId: apiGateway.id, targetId: paymentService.id } },
    update: {},
    create: { sourceId: apiGateway.id, targetId: paymentService.id },
  })

  console.log('seed done')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
