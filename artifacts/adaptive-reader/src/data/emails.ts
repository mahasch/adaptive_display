export type EmailCategory = "newsletter" | "work" | "notification" | "personal" | "calendar";

export interface Email {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  date: string;
  category: EmailCategory;
  isRead: boolean;
  isStarred: boolean;
}

export const emails: Email[] = [
  {
    id: "1",
    from: "Sarah Chen",
    fromEmail: "sarah.chen@work.com",
    subject: "Feedback on your design proposal",
    preview: "Hey, I went through the whole doc last night and I have some thoughts...",
    body: `Hey,

I went through the whole doc last night and I have some thoughts. Overall I think the direction is right — the three-panel approach makes sense for power users and the simplified view for newcomers is a smart bifurcation.

A few things I'd push back on:

First, the onboarding flow assumes users know what "workspaces" means before they've used the product. We saw in the last round of user research that this terminology confuses people who are coming from tools like Notion or Linear. I'd suggest either renaming it or adding a one-line explainer the first time they encounter it.

Second, the notification settings are buried three levels deep. I know we've talked about simplifying this before, but I think it's worth another pass. Users who want quiet mode can't find it, and users who want more control can't find that either.

The rest looks solid. I especially like the new empty state designs — they're the best we've shipped. Can we sync Thursday to talk through the revisions?

Sarah`,
    time: "9:14 AM",
    date: "Today",
    category: "work",
    isRead: false,
    isStarred: true,
  },
  {
    id: "2",
    from: "The Weekly Dev",
    fromEmail: "digest@weeklydev.io",
    subject: "This week: AI-native IDEs, Rust adoption, and why everyone's rewriting in Go",
    preview: "Issue #312 — 6 links worth your time this week...",
    body: `Issue #312

AI-NATIVE IDEs
GitHub Copilot Workspace shipped to general availability this week. The TL;DR: it's less about autocomplete and more about letting the model hold context across your entire repo. Early reviews are mixed — power users love it, newcomers find the context management overwhelming.

RUST ADOPTION
The Linux kernel's Rust integration hit a milestone: 30,000 lines of Rust are now in mainline. The debate has mostly moved from "should we?" to "how fast?" which is a sign of genuine progress. Interesting thread on kernel.org about lifetime annotations in driver code.

THE GO REWRITE THING
Three separate blog posts this week about teams rewriting services from Node/Python to Go purely for deployment simplicity. The pattern: they don't want the language, they want the single static binary. Worth reading if you're architecting anything that needs to run in constrained environments.

QUICK LINKS
- TigerBeetle: A new financial database written in Zig
- Ghostty terminal hit 1.0
- Postgres 17 release notes are worth skimming

See you next week,
The Weekly Dev team`,
    time: "7:02 AM",
    date: "Today",
    category: "newsletter",
    isRead: false,
    isStarred: false,
  },
  {
    id: "3",
    from: "Marcus Webb",
    fromEmail: "marcus@work.com",
    subject: "Re: Q2 roadmap — need your input before Thursday",
    preview: "We're finalizing the roadmap doc and I need your section by EOD Wednesday...",
    body: `Hey,

We're finalizing the roadmap doc and I need your section by EOD Wednesday. The exec presentation is Thursday at 3pm and I need time to consolidate everything beforehand.

For context on what I need from you: the infrastructure priorities for Q2, a rough estimate of engineering time for the observability work we discussed, and your read on whether the migration can realistically ship before the end of the quarter or if we should push it to Q3.

I know you had concerns about the timeline last week — please include those in the doc, don't just give me the optimistic case. The leadership team needs to understand the real constraints.

Let me know if you need the template.

Marcus`,
    time: "Yesterday",
    date: "Yesterday",
    category: "work",
    isRead: false,
    isStarred: false,
  },
  {
    id: "4",
    from: "Google Calendar",
    fromEmail: "calendar-notification@google.com",
    subject: "Reminder: Product sync — Tomorrow at 2:00 PM",
    preview: "Product sync · Tomorrow · 2:00 – 2:45 PM · Google Meet",
    body: `Product sync
Tomorrow · 2:00 – 2:45 PM
Google Meet · meet.google.com/abc-defg-hij

Guests: You, Sarah Chen, Marcus Webb, Priya Nair, Tom Liu

Agenda:
- Q2 roadmap check-in (15 min)
- Design review: onboarding flow (20 min)
- Open discussion (10 min)

Added by: Marcus Webb`,
    time: "11:30 AM",
    date: "Yesterday",
    category: "calendar",
    isRead: false,
    isStarred: false,
  },
  {
    id: "5",
    from: "Priya Nair",
    fromEmail: "priya@work.com",
    subject: "Quick question about the API spec",
    preview: "Hey, does the /events endpoint support cursor-based pagination or only offset?",
    body: `Hey,

Does the /events endpoint support cursor-based pagination or only offset? I'm implementing the feed and want to make sure I'm using the right pattern before I get too far into it.

Also — do you know if there's a rate limit on that endpoint? Can't find it in the docs.

Thanks
Priya`,
    time: "4:22 PM",
    date: "Yesterday",
    category: "work",
    isRead: true,
    isStarred: false,
  },
  {
    id: "6",
    from: "Product Hunt",
    fromEmail: "digest@producthunt.com",
    subject: "Today's top products — May 1",
    preview: "#1 Raycast AI Pro · #2 Superbase v3 · #3 Loom for Teams...",
    body: `TOP PRODUCTS TODAY

#1 Raycast AI Pro
AI-powered command bar for Mac. 2,847 upvotes. "The only launcher I've kept installed for more than 2 weeks" — top comment.

#2 Superbase v3
Open source Firebase alternative, now with edge functions. 1,923 upvotes.

#3 Loom for Teams
Async video for the whole company, with AI transcripts and action item extraction. 1,204 upvotes.

#4 Cal.com v4
Open source Calendly. 1,089 upvotes.

#5 Linear Insights
Analytics for your engineering team's velocity. 987 upvotes.

See all 47 products launched today →`,
    time: "6:00 AM",
    date: "Yesterday",
    category: "newsletter",
    isRead: false,
    isStarred: false,
  },
  {
    id: "7",
    from: "Jamie",
    fromEmail: "jamie.r@gmail.com",
    subject: "Weekend — you around?",
    preview: "Hey! A few of us are doing brunch Saturday around 11am near the park...",
    body: `Hey!

A few of us are doing brunch Saturday around 11am near the park — that new place on Clement Street, I think it's called Souvla or something like that. Anyway, you around? Would be great to catch up, feels like it's been months.

Also Tom said you had something to tell us, mysterious. Let me know!

— J`,
    time: "3:15 PM",
    date: "Tuesday",
    category: "personal",
    isRead: false,
    isStarred: false,
  },
  {
    id: "8",
    from: "Amazon",
    fromEmail: "shipment-tracking@amazon.com",
    subject: "Your package has shipped — arriving tomorrow",
    preview: "Order #114-2847192-9938471 has shipped and will arrive by 9 PM tomorrow",
    body: `Your order has shipped!

Order #114-2847192-9938471
Estimated delivery: Tomorrow by 9 PM

Items in this shipment:
- Logitech MX Keys S Keyboard (1)

Track your package →
Manage your order →`,
    time: "2:08 PM",
    date: "Tuesday",
    category: "notification",
    isRead: false,
    isStarred: false,
  },
  {
    id: "9",
    from: "Tom Liu",
    fromEmail: "tom@work.com",
    subject: "Can you review my PR before EOD?",
    preview: "Hey, PR #847 is up — it's the auth refactor we talked about. Should be straightforward...",
    body: `Hey,

PR #847 is up — it's the auth refactor we talked about. Should be straightforward to review, I kept the diff small on purpose.

The main thing I want eyes on is the session token handling in /lib/auth.ts — I changed the expiry logic and want to make sure I'm not missing edge cases.

github.com/company/repo/pull/847

Thanks
Tom`,
    time: "1:47 PM",
    date: "Tuesday",
    category: "work",
    isRead: true,
    isStarred: false,
  },
  {
    id: "10",
    from: "Hacker Newsletter",
    fromEmail: "hi@hackernewsletter.com",
    subject: "Hacker Newsletter #677",
    preview: "The best of Hacker News, curated weekly. On software, startups, and technology...",
    body: `HACKER NEWSLETTER #677

PROGRAMMING
- John Carmack on the future of AGI (very long, very worth it)
- Why I quit my FAANG job to write a compiler
- The unreasonable effectiveness of simple hash tables
- Claude's new computer use feature in production: a retrospective

STARTUPS
- The myth of product-market fit (and what actually matters)
- How we got from 0 to $1M ARR without a sales team
- Why we sunset a feature with 40,000 users

SCIENCE & MATH
- A visual proof of why 1+2+3+...+n = n(n+1)/2
- The mathematics of juggling

TOOLS
- Ghostty terminal: the first real Terminal.app competitor in years
- Zed editor just open-sourced their collaboration engine
- uv: a Python package installer that's 10-100x faster than pip

THIS WEEK'S DISCUSSION
"Ask HN: What's the most important thing you've learned in your career?"
2,847 comments. Worth an hour.`,
    time: "8:00 AM",
    date: "Monday",
    category: "newsletter",
    isRead: false,
    isStarred: false,
  },
  {
    id: "11",
    from: "HR Team",
    fromEmail: "hr@work.com",
    subject: "Benefits enrollment closes May 15 — action required",
    preview: "Open enrollment closes in two weeks. If you don't make changes, your current elections carry over...",
    body: `Hi,

Open enrollment closes on May 15. If you don't take action, your current benefit elections will carry over for the next plan year.

What's changed this year:
- New dental plan option (Delta Dental PPO Plus)
- HSA contribution limit increased to $4,150 for individuals
- Vision coverage now includes contacts (previously glasses only)
- New mental health EAP with 12 free sessions per year

Log in to Workday to review and update your elections →

Questions? HR Office Hours are Tuesday/Thursday 2–4pm or email hr@work.com.

HR Team`,
    time: "10:00 AM",
    date: "Monday",
    category: "notification",
    isRead: false,
    isStarred: false,
  },
  {
    id: "12",
    from: "Chase Bank",
    fromEmail: "no-reply@chase.com",
    subject: "Your April statement is ready",
    preview: "Your April statement for account ending in 4821 is now available...",
    body: `Your April statement is ready.

Account ending in 4821
Statement period: April 1 – April 30

Your statement is available in the Chase Mobile app or at chase.com.

This is an automated message. Please do not reply.`,
    time: "6:00 AM",
    date: "Monday",
    category: "notification",
    isRead: false,
    isStarred: false,
  },
];

export function getSummary(email: Email): string {
  const firstSentences = email.body
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 20)
    .slice(0, 2)
    .join(" ");
  return firstSentences.substring(0, 160) + (firstSentences.length > 160 ? "…" : "");
}
