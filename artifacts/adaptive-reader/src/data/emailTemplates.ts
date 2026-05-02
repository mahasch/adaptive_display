export type EmailType = "urgent" | "newsletter" | "thread" | "notification" | "personal" | "promo";

export interface Email {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  body: string;
  type: EmailType;
  timestamp: Date;
  isRead: boolean;
  isArchived: boolean;
  isNew?: boolean;
}

function uid() {
  return `e_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

// ── Recurring senders ──────────────────────────────────────────────────────
// Priya: urgent colleague
const priyaTemplates = [
  {
    subject: "URGENT: Need your call on the Acme proposal",
    preview: "They're waiting for a decision on the SLA terms. Can you respond before 3 PM?",
    body: `They're waiting for a decision on the SLA terms — specifically the 99.9% uptime clause.

I've reviewed the contract and I think we can commit. But it needs sign-off from you before I send anything back.

Can you respond before 3 PM? I'll be on Slack.

— Priya`,
  },
  {
    subject: "Quick action needed — deploy window closes at 5",
    preview: "The CI is green but someone needs to hit approve. Tom is unavailable.",
    body: `CI is green and the PR has been reviewed. Tom is in back-to-back meetings.

Someone with deploy access needs to approve and merge before the 5 PM freeze.

PR: github.com/org/repo/pull/482

— Priya`,
  },
  {
    subject: "Can you cover the standup at 10?",
    preview: "I'm going to be stuck in the client call. Just need someone to relay the sprint status.",
    body: `I'm going to be stuck in the Hartwell client call until at least 10:30. 

Can you cover the 10am standup? Just relay where we are on the feature sprint — no prep needed, you know the status.

Thanks — Priya`,
  },
  {
    subject: "Heads up: client wants a call today",
    preview: "Meridian are asking for an emergency sync. They flagged a bug in the integration.",
    body: `Meridian just emailed. They've found a bug in the payment integration — transactions are duplicating under load.

They want an emergency call today. I've proposed 2pm or 4pm. Do either work?

I'll need you on the call — you built the integration.

— Priya`,
  },
];

// Tom: manager, threads and meeting requests
const tomTemplates = [
  {
    subject: "Re: Re: Q3 roadmap — are we aligned?",
    preview: "I've added my comments on the doc. The main question is still prioritisation.",
    body: `I've added comments to the doc. My main concern is still the prioritisation — we're trying to do too much in Q3.

Key question I'd like us to answer before Friday: do we ship the new onboarding or the analytics dashboard? We can't staff both well.

I'd like a decision by EOD Thursday so I can tell the team.

— Tom

---
From: Sarah (earlier in thread):
"Both are on the roadmap, is there a reason we can't do both?"`,
  },
  {
    subject: "1:1 rescheduled to Thursday 3pm",
    preview: "Had to move it — board prep taking over tomorrow morning. Same agenda.",
    body: `Had to move our 1:1 to Thursday at 3pm — board prep is taking over Tuesday morning.

Same agenda: sprint retrospective, the resourcing ask, and your career development check-in.

Let me know if Thursday doesn't work.

— Tom`,
  },
  {
    subject: "Feedback on your presentation draft",
    preview: "Good structure overall. A few slides need work before we show it to stakeholders.",
    body: `Good structure overall. Here's my feedback before you share with stakeholders:

Slide 3: The market size claim needs a source. Someone will ask.
Slide 7: The roadmap dates are too specific — use quarters, not months.
Slide 11: This one's strong. Lead with it if you can.

Otherwise I think it's ready. Send me the revised version and I'll add it to the board deck.

— Tom`,
  },
  {
    subject: "Team offsite — can you join Thursday–Friday?",
    preview: "We're doing two days in Bristol. Strategy + team building. Your input would be valuable.",
    body: `We're doing two days in Bristol next week (Thursday–Friday) for the quarterly strategy offsite. Flights and hotel sorted.

Agenda: morning sessions on Q4 priorities, afternoon team sessions. Dinner together Thursday night.

Can you confirm you're available? I want your input on the product strategy section specifically.

— Tom`,
  },
];

// Medium: newsletter
const mediumTemplates = [
  {
    subject: "Medium Daily Digest — May 2",
    preview: "Top stories: Why great engineers write boring code, the API design mistake everyone makes.",
    body: `MEDIUM DAILY DIGEST

YOUR TOP STORIES TODAY

1. Why Great Engineers Write Boring Code
The counterintuitive principle behind maintainable systems. 8 min read. ★★★★★

2. The API Design Mistake Everyone Makes (And How to Fix It)
Pagination, versioning, error shapes — a field guide. 6 min read.

3. I Spent a Month Trying to Focus. Here's What Actually Worked.
Not another productivity framework. An honest account. 5 min read.

4. The Quiet Revolution in Database Design
How event sourcing went from niche to mainstream. 10 min read.

─────────────────────────────
CURATED FOR YOU
Based on: Software Engineering, Productivity, Design
─────────────────────────────

Unsubscribe · View in browser · medium.com`,
  },
  {
    subject: "Stories you'll love this week",
    preview: "The problem with 'move fast and break things', a beautiful essay on deep work.",
    body: `MEDIUM WEEKLY PICKS

The problem with "move fast and break things" — and what to replace it with. A long read from a former early Facebook engineer. 14 min.

A beautiful essay on deep work: what we lose when we optimise for output over understanding. 7 min.

Why your API documentation is lying to your users — and a practical fix. 5 min.

The science of habit stacking, explained for engineers. 4 min.

─────
Browse all stories at medium.com
Unsubscribe`,
  },
  {
    subject: "Because you read 'Clean Code'...",
    preview: "New from the authors you follow: a piece on the limits of TDD, and more.",
    body: `BECAUSE YOU READ CLEAN CODE

New stories from writers you follow:

Kent Beck on the limits of TDD (when it helps and when it slows you down). 6 min.

The case against code comments — and the case for them. A debate. 8 min.

On programming languages: why Rust is hard, and why that's the point. 5 min.

─────
medium.com | Unsubscribe`,
  },
];

// GitHub: automated notifications
const githubTemplates = [
  {
    subject: "PR #491 approved — ready to merge",
    preview: "feature/payment-refactor was approved by @tom and @priya. CI passing.",
    body: `Your pull request feature/payment-refactor (#491) was approved.

Reviewers: @tom, @priya
CI status: ✅ All checks passed
Conflicts: None

Review at: github.com/org/repo/pull/491`,
  },
  {
    subject: "[repo/api] Issue #204 opened by @dependabot",
    preview: "Bump express from 4.18.1 to 4.18.3 — security patch.",
    body: `@dependabot opened issue #204 in org/repo

Title: Bump express from 4.18.1 to 4.18.3
Type: Security patch
Severity: Moderate

Review and merge: github.com/org/repo/pull/492`,
  },
  {
    subject: "Your scheduled workflow failed",
    preview: "nightly-backup failed on main. 1 step errored. View logs.",
    body: `Workflow: nightly-backup
Branch: main
Status: ❌ Failed
Step: "Upload to S3" — AccessDenied

View full logs: github.com/org/repo/actions/runs/9812345`,
  },
  {
    subject: "[org/repo] @priya mentioned you in a comment",
    preview: "\"@you can you double-check the auth logic on line 142?\"",
    body: `@priya mentioned you in a comment on PR #491:

> @you can you double-check the auth logic on line 142? I'm not sure the refresh token handling is correct when the session expires mid-request.

Reply: github.com/org/repo/pull/491#issuecomment-1234567`,
  },
];

// Sarah: friend, casual
const sarahTemplates = [
  {
    subject: "weekend?",
    preview: "Are you around Saturday? Thinking of doing that hike we keep postponing.",
    body: "Are you around Saturday? Thinking of doing that hike we keep postponing. Weather looks good finally.",
  },
  {
    subject: "Re: dinner Thursday",
    preview: "Works for me! Same place as last time?",
    body: "Works for me! Same place as last time?",
  },
  {
    subject: "you need to watch this",
    preview: "Just send me a link trust me. 18 minutes. It's about attention spans.",
    body: "Just send me a link trust me. 18 minutes. It's about attention spans. You'll think about it for days.",
  },
  {
    subject: "quick question",
    preview: "Do you still have that book I lent you? The one about habits?",
    body: "Do you still have that book I lent you? The one about habits? Someone else wants to borrow it.",
  },
];

// Figma: product updates / promos
const figmaTemplates = [
  {
    subject: "Figma Config 2025 — save your spot",
    preview: "Our annual conference is back. Two days of design, code, and community. Register now.",
    body: `FIGMA CONFIG 2025

June 18–19 · San Francisco + Online

Two days of talks, workshops, and community. Topics this year: AI in design, design systems at scale, the future of design-to-code, and more.

Early bird tickets available until May 15.

Register: figma.com/config

— The Figma Team

Unsubscribe · figma.com`,
  },
  {
    subject: "What's new in Figma — May update",
    preview: "Dev Mode improvements, component search, and AI fill suggestions are now live.",
    body: `WHAT'S NEW IN FIGMA

This month:
→ Dev Mode: better code snippets for React, Vue, and Android
→ Component search across all libraries
→ AI fill suggestions (beta) — describe what you need, Figma fills it
→ Performance: 40% faster canvas on large files

Read the full release notes at figma.com/whats-new

The Figma Team | Unsubscribe`,
  },
  {
    subject: "Your Figma plan renews in 3 days",
    preview: "Professional plan · $15/month · renews May 5. No action needed.",
    body: `Your Figma Professional plan renews in 3 days.

Plan: Professional
Amount: $15.00 / month
Renewal: May 5, 2025
Card: Visa ending 4821

No action needed.

Manage billing at figma.com/billing | Unsubscribe`,
  },
];

// Mum: personal
const mumTemplates = [
  {
    subject: "Are you eating well?",
    preview: "Just checking in. Your aunt asked about you. Call when you can.",
    body: `Just checking in. Your aunt asked about you at Sunday lunch — I told her you're very busy with work but doing well.

Are you eating properly? You always forget to eat when you're stressed.

Call when you get a chance. No rush, just miss your voice.

Love, Mum`,
  },
  {
    subject: "News from home",
    preview: "The garden is coming along. Dad fixed the fence. We saw an old friend of yours.",
    body: `The garden is coming along beautifully this year. Your dad finally fixed the back fence (only took him three years).

We ran into Jamie at the market — they're doing well, have a little one now. Time flies.

Nothing much else to report. Hope work is going well. We're proud of you.

Love always, Mum`,
  },
  {
    subject: "Can you make it for Easter?",
    preview: "We're doing a small lunch. Your cousin will be here. It would mean a lot.",
    body: `We're doing a small Easter lunch — just family, nothing big. Your cousin is coming down from Edinburgh.

It would mean a lot if you could make it. You haven't been home since Christmas.

Let me know soon so I can plan the food. 

Love, Mum`,
  },
];

const SENDER_TEMPLATES: Record<string, { from: string; fromEmail: string; type: EmailType; templates: typeof priyaTemplates }> = {
  priya: { from: "Priya Nair", fromEmail: "priya@work.com", type: "urgent", templates: priyaTemplates },
  tom: { from: "Tom Lee", fromEmail: "tom@work.com", type: "thread", templates: tomTemplates },
  medium: { from: "Medium Daily Digest", fromEmail: "noreply@medium.com", type: "newsletter", templates: mediumTemplates },
  github: { from: "GitHub", fromEmail: "noreply@github.com", type: "notification", templates: githubTemplates },
  sarah: { from: "Sarah Park", fromEmail: "sarah@personal.com", type: "personal", templates: sarahTemplates },
  figma: { from: "Figma", fromEmail: "noreply@figma.com", type: "promo", templates: figmaTemplates },
  mum: { from: "Mum", fromEmail: "mum@gmail.com", type: "personal", templates: mumTemplates },
};

export const SENDER_KEYS = Object.keys(SENDER_TEMPLATES);

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const senderCycle = [...SENDER_KEYS, ...SENDER_KEYS, "priya", "github", "medium"]; // weighted
let cycleIdx = 0;

export function generateEmail(): Email {
  const key = senderCycle[cycleIdx % senderCycle.length];
  cycleIdx++;
  const sender = SENDER_TEMPLATES[key];
  const tpl = randomFrom(sender.templates);
  return {
    id: uid(),
    from: sender.from,
    fromEmail: sender.fromEmail,
    type: sender.type,
    subject: tpl.subject,
    preview: tpl.preview,
    body: tpl.body,
    timestamp: new Date(),
    isRead: false,
    isArchived: false,
    isNew: true,
  };
}

// ── Initial inbox ──────────────────────────────────────────────────────────
// Mix of senders to give the learning system something to display from the start
export const initialEmails: Email[] = [
  {
    id: "i1", from: "Priya Nair", fromEmail: "priya@work.com", type: "urgent",
    subject: "URGENT: Need your call on the Acme proposal",
    preview: "They're waiting for a decision on the SLA terms. Can you respond before 3 PM?",
    body: priyaTemplates[0].body,
    timestamp: new Date(Date.now() - 900_000), isRead: false, isArchived: false,
  },
  {
    id: "i2", from: "Tom Lee", fromEmail: "tom@work.com", type: "thread",
    subject: "Re: Re: Q3 roadmap — are we aligned?",
    preview: "I've added my comments on the doc. The main question is still prioritisation.",
    body: tomTemplates[0].body,
    timestamp: new Date(Date.now() - 3_600_000), isRead: false, isArchived: false,
  },
  {
    id: "i3", from: "Medium Daily Digest", fromEmail: "noreply@medium.com", type: "newsletter",
    subject: "Medium Daily Digest — May 2",
    preview: "Top stories: Why great engineers write boring code, the API design mistake everyone makes.",
    body: mediumTemplates[0].body,
    timestamp: new Date(Date.now() - 7_200_000), isRead: false, isArchived: false,
  },
  {
    id: "i4", from: "GitHub", fromEmail: "noreply@github.com", type: "notification",
    subject: "PR #491 approved — ready to merge",
    preview: "feature/payment-refactor was approved by @tom and @priya. CI passing.",
    body: githubTemplates[0].body,
    timestamp: new Date(Date.now() - 1_800_000), isRead: false, isArchived: false,
  },
  {
    id: "i5", from: "Mum", fromEmail: "mum@gmail.com", type: "personal",
    subject: "Are you eating well?",
    preview: "Just checking in. Your aunt asked about you. Call when you can.",
    body: mumTemplates[0].body,
    timestamp: new Date(Date.now() - 10_800_000), isRead: false, isArchived: false,
  },
  {
    id: "i6", from: "Sarah Park", fromEmail: "sarah@personal.com", type: "personal",
    subject: "weekend?",
    preview: "Are you around Saturday? Thinking of doing that hike we keep postponing.",
    body: sarahTemplates[0].body,
    timestamp: new Date(Date.now() - 5_400_000), isRead: false, isArchived: false,
  },
  {
    id: "i7", from: "Figma", fromEmail: "noreply@figma.com", type: "promo",
    subject: "Figma Config 2025 — save your spot",
    preview: "Our annual conference is back. Two days of design, code, and community.",
    body: figmaTemplates[0].body,
    timestamp: new Date(Date.now() - 14_400_000), isRead: false, isArchived: false,
  },
  {
    id: "i8", from: "Priya Nair", fromEmail: "priya@work.com", type: "urgent",
    subject: "Can you cover the standup at 10?",
    preview: "I'm going to be stuck in the client call. Just need someone to relay the sprint status.",
    body: priyaTemplates[2].body,
    timestamp: new Date(Date.now() - 600_000), isRead: false, isArchived: false,
  },
  {
    id: "i9", from: "GitHub", fromEmail: "noreply@github.com", type: "notification",
    subject: "Your scheduled workflow failed",
    preview: "nightly-backup failed on main. 1 step errored. View logs.",
    body: githubTemplates[2].body,
    timestamp: new Date(Date.now() - 2_700_000), isRead: false, isArchived: false,
  },
  {
    id: "i10", from: "Figma", fromEmail: "noreply@figma.com", type: "promo",
    subject: "What's new in Figma — May update",
    preview: "Dev Mode improvements, component search, and AI fill suggestions are now live.",
    body: figmaTemplates[1].body,
    timestamp: new Date(Date.now() - 18_000_000), isRead: false, isArchived: false,
  },
];
