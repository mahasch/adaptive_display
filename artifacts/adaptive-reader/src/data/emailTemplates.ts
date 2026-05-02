export type EmailType = "urgent" | "newsletter" | "thread" | "promo" | "oneliner";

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

const urgentTemplates = [
  {
    from: "Alex Kim", fromEmail: "alex@work.com",
    subject: "URGENT: Production API returning 500s",
    preview: "Just got paged — the /events endpoint is throwing 500s for ~30% of requests. Need eyes on this now.",
    body: `Just got paged — the /events endpoint is throwing 500s for roughly 30% of requests. Started about 20 minutes ago.

I've looked at the logs and it seems related to the DB connection pool hitting its limit. Sentry is filling up fast.

Can you take a look? I'm in the middle of something I can't drop but this needs someone on it immediately.

Rolling back to the previous deploy didn't fix it, so it's not the recent changes — this might be a traffic spike issue.

— Alex`,
  },
  {
    from: "Marcus Webb", fromEmail: "marcus@work.com",
    subject: "URGENT: Need your sign-off before 3 PM",
    preview: "The contract needs one more signature and legal is waiting. Can you review and sign today?",
    body: `The Stripe contract needs your signature before 3 PM today — legal has been waiting since yesterday.

It's the standard MSA, nothing unusual. I've reviewed it already. Just needs your DocuSign.

Link: docusign.net/sign/abc123

If you can't get to it, let me know and I'll escalate to Sarah to sign on your behalf.

Marcus`,
  },
  {
    from: "Sarah Chen", fromEmail: "sarah@work.com",
    subject: "URGENT: Client call moved to 2 PM — you need to be there",
    preview: "Acme moved the call up. They want to discuss the Q2 deliverables. You're the only one who has context.",
    body: `Acme just moved the call to 2 PM today (it was originally Thursday). They specifically asked for you because of the API integration questions.

I know it's short notice. I can't handle the technical questions — you're the only one with full context on the integration timeline.

Zoom link is the same as last time: zoom.us/j/123456789

Please confirm you can make it.

Sarah`,
  },
  {
    from: "Priya Nair", fromEmail: "priya@work.com",
    subject: "URGENT: Deploy is blocked — merge conflict in main",
    preview: "CI is failing and we're blocked on the 4 PM deploy window. Need you to resolve the conflict in auth.ts.",
    body: `The 4 PM deploy window closes in 45 minutes and CI is failing because of a merge conflict in lib/auth.ts between your branch and the hotfix that Tom merged this morning.

I'd resolve it myself but I don't have context on the auth changes you made.

Branch: feature/user-profiles
File: lib/auth.ts lines 142-189

Can you jump on this? I'll be in #engineering if you have questions.

— Priya`,
  },
];

const newsletterTemplates = [
  {
    from: "The Browser", fromEmail: "editor@thebrowser.com",
    subject: "Five things worth reading this week",
    preview: "On AI and creativity, why cities are coming back, the best long read of the month, and more.",
    body: `THE BROWSER — Five things worth reading

1. THE CREATIVITY QUESTION
A 10,000-word piece on whether AI tools enhance or replace human creativity. The argument is more nuanced than the usual takes: the author spent six months using AI for their own work and found that the question itself was wrong. Worth the time.

2. THE CITY IS BACK
Urban economists on why foot traffic in major cities has recovered to 95% of pre-pandemic levels in 2025 — but in completely different neighborhoods than before. The old central business district is dying; the 20-minute neighborhood is thriving.

3. THE BEST LONG READ THIS MONTH
A profile of the last human chess grandmaster who still competes without AI assistance. Not really about chess.

4. WORTH KNOWING
- The WHO's new global health data is out
- A quiet breakthrough in battery chemistry that nobody covered properly
- The philosopher who predicted the attention economy in 1971

5. ONE SENTENCE
"The most dangerous phrase in any language is 'we've always done it this way.'"

See you next week.`,
  },
  {
    from: "Hacker Newsletter", fromEmail: "hi@hackernewsletter.com",
    subject: "Hacker Newsletter #682 — the best of HN this week",
    preview: "This week: a 10x faster Postgres query trick, the Rust vs Go debate reignites, and a beautiful essay on programming.",
    body: `HACKER NEWSLETTER #682

PROGRAMMING
- The Postgres query trick that 10x'd our dashboard load time (very practical, read this)
- Rust vs Go in 2025: a real comparison by someone who's shipped both
- An essay: "Programming as Theory Building" — old Naur essay, still the best thing written about what programming actually is
- uv is now the default Python tool for serious projects. Here's why.

STARTUPS & BUSINESS
- How Arc browser got to 1M users without paid acquisition
- The anatomy of a $0-to-$10M ARR SaaS in 18 months
- Why most "AI wrappers" will fail (and the ones that won't)

SCIENCE
- Quantum error correction just crossed a key threshold
- A new type of superconductor was confirmed in three independent labs

ASK HN THIS WEEK
"What's the most underrated productivity tool you use?" — 1,200 comments, surprisingly good signal-to-noise ratio

TOOL OF THE WEEK
Ghostty terminal: finally, a terminal emulator that gets out of your way.`,
  },
  {
    from: "Dense Discovery", fromEmail: "dense@densediscovery.com",
    subject: "Dense Discovery #189 — design, tech, culture",
    preview: "This week: a beautiful app, a sharp essay on digital minimalism, a tool for thinking, and more.",
    body: `DENSE DISCOVERY #189

DESIGN
A redesigned transit map for Tokyo that's actually usable on a phone. The methodology behind it is more interesting than the map itself — the designer spent three months riding every line before touching a tool.

ESSAY
"Digital Minimalism is a Privilege" — on who gets to opt out of the attention economy and who doesn't. Uncomfortable but worth reading slowly.

TOOL FOR THINKING
Heptabase: a visual note-taking tool that actually makes sense for non-linear thinking. It's not trying to be Notion. Recommend trying it for a month.

SOMETHING BEAUTIFUL
A composer who writes music for specific buildings. The pieces are designed to interact with the acoustics of the space. There's a piece for a concrete car park in Berlin that's genuinely moving.

QUOTE
"The goal of design is not to make things look nice. It's to make things work better."

Until next week.`,
  },
];

const threadTemplates = [
  {
    from: "Tom Liu", fromEmail: "tom@work.com",
    subject: "Re: Re: Re: Q3 planning — final decision needed",
    preview: "Okay we've been going back and forth on this for two weeks. Can we just decide?",
    body: `Okay we've been going back and forth on this for two weeks. Can we just decide?

Here's where we are:
- Option A (Marcus's proposal): Ship in October, full feature set, higher risk
- Option B (my proposal): Ship in September, 80% feature set, lower risk
- Option C (Sarah's proposal): Split the release, September for web, November for mobile

I've laid out the tradeoffs three times now. Everyone agrees on the tradeoffs. The disagreement is about risk tolerance.

Marcus is +1 for A. I'm +1 for B. Sarah says she's fine with either B or C.

Can whoever has the final call just make the call? We're burning time.

— Tom

------- Original Message -------
From: Marcus Webb
This is the third time I'm explaining why Option A is better...`,
  },
  {
    from: "Design Team", fromEmail: "design@work.com",
    subject: "Re: Onboarding flow — round 4 of feedback",
    preview: "I've incorporated all the feedback from the last round. New Figma link inside.",
    body: `I've incorporated all the feedback from round 3. Here's the new Figma link:
figma.com/file/abc123/onboarding-v4

Changes from last round:
- Removed the "workspace" terminology (replaced with "project")
- Condensed steps 3 and 4 into a single step
- Added progress indicator throughout
- Fixed the mobile overflow issue on step 2
- Notification settings are now surfaced on step 5 instead of buried in settings

Outstanding issues I haven't addressed yet:
- The copywriter still needs to review the welcome email
- We haven't decided on the default notification cadence
- Tom's question about the API key setup step is still open

Hoping this is the last round before we move to dev. Let me know if there are blockers.

— Design Team

[Thread started 3 weeks ago, 14 messages]`,
  },
];

const promoTemplates = [
  {
    from: "Linear", fromEmail: "noreply@linear.app",
    subject: "Linear 2025: everything we shipped this year",
    preview: "Cycles, Triage mode, new integrations, and a completely new mobile app. A year in review.",
    body: `WHAT WE SHIPPED IN 2025

New this year:
→ Cycles 2.0 — a completely redesigned sprint system
→ Triage Mode — never miss something important
→ New mobile apps for iOS and Android
→ GitHub PR sync that actually works
→ 47 new integrations
→ 30% performance improvement across the board

Thank you for being a Linear user. We're just getting started.

The Linear Team

— Unsubscribe · View in browser`,
  },
  {
    from: "Figma", fromEmail: "no-reply@figma.com",
    subject: "Your Figma plan renews in 7 days",
    preview: "Your Professional plan renews on May 8. $15/month. No action needed.",
    body: `Your Figma Professional plan renews in 7 days.

Plan: Professional
Amount: $15.00 / month
Renewal date: May 8, 2025
Payment method: Visa ending in 4821

No action needed. Your subscription will automatically renew.

Questions? Visit figma.com/billing or contact support.

Figma, Inc.`,
  },
  {
    from: "Vercel", fromEmail: "notifications@vercel.com",
    subject: "Your deployment succeeded — adaptive-reader",
    preview: "adaptive-reader was deployed to production 2 minutes ago. Build time: 34s.",
    body: `Your deployment was successful.

Project: adaptive-reader
Environment: Production
Branch: main
Commit: a3f9c12 — "fix: update email behavior tracking"
Build time: 34 seconds
Status: Ready ✓

Preview: adaptive-reader.vercel.app
Deployment URL: adaptive-reader-git-main.vercel.app

Vercel`,
  },
];

const onelinerTemplates = [
  {
    from: "Tom Liu", fromEmail: "tom@work.com",
    subject: "Re: Standup notes",
    preview: "Sounds good, thanks for sending these over.",
    body: "Sounds good, thanks for sending these over.",
  },
  {
    from: "Marcus Webb", fromEmail: "marcus@work.com",
    subject: "Re: Lunch on Thursday?",
    preview: "Works for me. See you at 12:30.",
    body: "Works for me. See you at 12:30.",
  },
  {
    from: "Priya Nair", fromEmail: "priya@work.com",
    subject: "Re: PR review",
    preview: "LGTM, approved and merged.",
    body: "LGTM, approved and merged.",
  },
  {
    from: "GitHub", fromEmail: "noreply@github.com",
    subject: "Your PR was merged",
    preview: "feature/user-profiles was merged into main by tom.",
    body: "feature/user-profiles was merged into main by tom.",
  },
  {
    from: "Alex Kim", fromEmail: "alex@work.com",
    subject: "Re: Friday retro",
    preview: "Can't make it — I'll async in the doc after.",
    body: "Can't make it — I'll async in the doc after.",
  },
  {
    from: "Sarah Chen", fromEmail: "sarah@work.com",
    subject: "Re: Invoice",
    preview: "Got it, passing to finance now.",
    body: "Got it, passing to finance now.",
  },
];

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateEmail(): Email {
  const types: EmailType[] = ["urgent", "newsletter", "thread", "promo", "oneliner"];
  const weights = [0.15, 0.2, 0.2, 0.25, 0.2];
  const rand = Math.random();
  let cumulative = 0;
  let type: EmailType = "promo";
  for (let i = 0; i < types.length; i++) {
    cumulative += weights[i];
    if (rand < cumulative) { type = types[i]; break; }
  }

  let template;
  switch (type) {
    case "urgent": template = randomFrom(urgentTemplates); break;
    case "newsletter": template = randomFrom(newsletterTemplates); break;
    case "thread": template = randomFrom(threadTemplates); break;
    case "oneliner": template = randomFrom(onelinerTemplates); break;
    default: template = randomFrom(promoTemplates); break;
  }

  return {
    id: uid(),
    ...template,
    type,
    timestamp: new Date(),
    isRead: false,
    isArchived: false,
    isNew: true,
  };
}

export const initialEmails: Email[] = [
  {
    id: "1", from: "Sarah Chen", fromEmail: "sarah@work.com", type: "urgent",
    subject: "URGENT: Feedback needed on proposal before 5 PM",
    preview: "I sent you the updated proposal this morning. Client is waiting on our response.",
    body: `I sent you the updated proposal this morning — did you get a chance to look at it?

The client (Acme) is waiting on our response. They want to know if we can hit the September deadline for the API integration. Their legal team also had questions about the SLA terms.

I've addressed everything from the last round of comments. The main outstanding question is whether we can commit to 99.9% uptime on the new infrastructure — I need your read on that.

Can you review and respond before 5 PM? I'd rather give them a same-day response.

Sarah`,
    timestamp: new Date(Date.now() - 1200000), isRead: false, isArchived: false,
  },
  {
    id: "2", from: "The Browser", fromEmail: "editor@thebrowser.com", type: "newsletter",
    subject: "Five things worth reading this week",
    preview: "On AI creativity, the city comeback, the best long read of the month.",
    body: newsletterTemplates[0].body,
    timestamp: new Date(Date.now() - 3600000), isRead: false, isArchived: false,
  },
  {
    id: "3", from: "Tom Liu", fromEmail: "tom@work.com", type: "thread",
    subject: "Re: Re: Q3 planning — final decision needed",
    preview: "Okay we've been going back and forth on this for two weeks. Can we just decide?",
    body: threadTemplates[0].body,
    timestamp: new Date(Date.now() - 7200000), isRead: false, isArchived: false,
  },
  {
    id: "4", from: "Linear", fromEmail: "noreply@linear.app", type: "promo",
    subject: "Linear 2025: everything we shipped",
    preview: "Cycles, Triage mode, new integrations, and a completely new mobile app.",
    body: promoTemplates[0].body,
    timestamp: new Date(Date.now() - 10800000), isRead: false, isArchived: false,
  },
  {
    id: "5", from: "Marcus Webb", fromEmail: "marcus@work.com", type: "urgent",
    subject: "URGENT: Need your decision on the infrastructure proposal",
    preview: "We need to decide by EOD or we lose the pricing window with AWS.",
    body: `We have until end of day to lock in the AWS enterprise pricing. After that, the discount expires and we're back to standard rates — that's roughly $40k more per year.

I've sent you the proposal twice. The short version: move the data pipeline to us-east-2, add a read replica, and pre-commit to 2-year reserved instances.

The risk is low. The savings are real. I just need a yes or no so I can respond to our rep.

What's the call?

Marcus`,
    timestamp: new Date(Date.now() - 900000), isRead: false, isArchived: false,
  },
  {
    id: "6", from: "Hacker Newsletter", fromEmail: "hi@hackernewsletter.com", type: "newsletter",
    subject: "Hacker Newsletter #682",
    preview: "The best of HN this week: Postgres tricks, Rust vs Go, and an essay on programming.",
    body: newsletterTemplates[1].body,
    timestamp: new Date(Date.now() - 14400000), isRead: false, isArchived: false,
  },
  {
    id: "7", from: "Vercel", fromEmail: "notifications@vercel.com", type: "promo",
    subject: "Your deployment succeeded",
    preview: "adaptive-reader was deployed to production. Build time: 34s.",
    body: promoTemplates[2].body,
    timestamp: new Date(Date.now() - 1800000), isRead: true, isArchived: false,
  },
  {
    id: "8", from: "Alex Kim", fromEmail: "alex@work.com", type: "oneliner",
    subject: "Re: PR review",
    preview: "LGTM, approved and merged.",
    body: "LGTM, approved and merged.",
    timestamp: new Date(Date.now() - 5400000), isRead: false, isArchived: false,
  },
  {
    id: "9", from: "Figma", fromEmail: "no-reply@figma.com", type: "promo",
    subject: "Your Figma plan renews in 7 days",
    preview: "Your Professional plan renews on May 8. $15/month. No action needed.",
    body: promoTemplates[1].body,
    timestamp: new Date(Date.now() - 18000000), isRead: false, isArchived: false,
  },
  {
    id: "10", from: "Design Team", fromEmail: "design@work.com", type: "thread",
    subject: "Re: Onboarding flow — round 4 of feedback",
    preview: "I've incorporated all the feedback from the last round. New Figma link inside.",
    body: threadTemplates[1].body,
    timestamp: new Date(Date.now() - 21600000), isRead: false, isArchived: false,
  },
];
