export interface Article {
  id: string;
  title: string;
  category: string;
  readingTime: number;
  teaser: string;
  summary: string[];
  body: string[];
  tags: string[];
  relatedIds: string[];
  accentColor: string;
}

export const articles: Article[] = [
  {
    id: "1",
    title: "The Quiet Revolution in Software Interfaces",
    category: "Technology",
    readingTime: 6,
    teaser:
      "Before coding agents, every user of a piece of software interacted with the same interface. That era is ending — and it's ending faster than anyone expected.",
    summary: [
      "Coding agents are now capable enough to let users become their own forward-deployed engineers",
      "Future software will ship as primitives with the intention that users heavily modify the interface",
      "The one-size-fits-all paradigm isn't just inefficient — it's increasingly indefensible",
    ],
    body: [
      "For decades, software has operated under an unspoken social contract: you get the interface we built, and you adapt to it. The closest thing to personalization was a light theme, a dark theme, and maybe a notification preference. Enterprise software occasionally broke this mold — forward-deployed engineers would spend weeks customizing a CRM or analytics dashboard for a specific client — but for consumer software, uniformity was the default.",
      "That contract is cracking. The combination of large language models that can write production-quality code and deployment infrastructure that can serve individualized experiences at scale is changing the calculus. We are entering a period where the interface you see doesn't have to be the interface anyone else sees.",
      "Consider what this means at the extremes. Your email client, right now, looks nearly identical to the email client a college freshman uses, despite your workflows being completely different. You process hundreds of messages a day with complex thread management, labels, and integrations. They mostly get notifications about dining hall hours. The same UI serves both of you, poorly.",
      "The software companies that figure out how to ship modifiable primitives — interfaces with enough structure to be coherent but enough flexibility to be radically rearranged — will define what software feels like over the next decade. The rest will feel increasingly like hand-me-downs.",
    ],
    tags: ["AI", "UX", "Future of Software", "Personalization"],
    relatedIds: ["2", "4", "7"],
    accentColor: "#6c63ff",
  },
  {
    id: "2",
    title: "Why Your Brain Processes Information at the Wrong Speed for Your Screen",
    category: "Neuroscience",
    readingTime: 5,
    teaser:
      "The screen refresh rate is 60hz. Your attention cycles are roughly 4 per second. The mismatch is ruining how you read.",
    summary: [
      "Human attention operates in bursts, not continuously — software ignores this entirely",
      "Screen-based reading triggers a 'scan-first' mode in the brain that bypasses comprehension pathways",
      "Information density that works on paper often fails on screens because of how we track motion",
    ],
    body: [
      "When you read a physical page, your eyes move in a predictable pattern: left to right, with occasional regressions when something catches your attention. The brain behind those eyes is doing something complex — it's constantly predicting what the next word will be, pre-loading likely meanings, and updating a mental model of the text's structure. This is why you can lose track of a sentence in the middle and still reconstruct its meaning from context.",
      "Screen reading breaks this process in subtle ways. The most significant is what researchers call 'screen-induced scan mode' — a state where the brain prioritizes pattern recognition over meaning extraction. You scan for structure: bold text, bullet points, short paragraphs, anything that signals information without requiring sustained attention.",
      "The irony is that most of the content worth reading is incompatible with scan mode. Long-form arguments, nuanced analysis, anything requiring the reader to hold multiple ideas simultaneously — all of it suffers when consumed in short bursts between other tabs.",
      "The question isn't how to make content shorter or punchier. It's whether interfaces can adapt to when you're actually in a state to read — and step back when you're not.",
    ],
    tags: ["Neuroscience", "Reading", "Attention", "UX Research"],
    relatedIds: ["1", "6", "8"],
    accentColor: "#10b981",
  },
  {
    id: "3",
    title: "The Myth of the Average User",
    category: "Design",
    readingTime: 4,
    teaser:
      "The 'average user' is a statistical artifact that describes almost nobody. Yet every software team designs for them anyway.",
    summary: [
      "The average user is a fiction — real users cluster into distinct behavioral archetypes",
      "Designing for the mean produces interfaces that satisfy no one completely",
      "The tools to serve multiple archetypes simultaneously now exist and are becoming affordable",
    ],
    body: [
      "In the early days of consumer software, designing for an 'average user' was a practical necessity. You shipped a product; it ran on hardware you didn't control, to users you'd never meet, with needs you could only approximate through research and intuition. The average was a compression function — a way to collapse a distribution of users into a single design target.",
      "The problem, well-documented in human factors research since the 1950s, is that the average person doesn't exist. When the Air Force measured 4,063 pilots across 140 physical dimensions in 1950, they found that not a single pilot fell within the average range for all ten of the dimensions they considered most important. Zero out of 4,063.",
      "Software UX research has replicated this finding repeatedly. Users cluster into behavioral archetypes — power users, casual browsers, task-focused operators, explorers — and designing for the mean produces an interface that none of these groups finds natural.",
      "What's changed is that we no longer have to. The cost of serving multiple interface paradigms has dropped dramatically. The remaining barrier isn't technical; it's a failure of imagination about what software can be.",
    ],
    tags: ["Design", "UX Research", "Personalization", "History"],
    relatedIds: ["1", "7", "5"],
    accentColor: "#f59e0b",
  },
  {
    id: "4",
    title: "Scroll Speed as Signal: What Your Behavior Reveals Without You Knowing",
    category: "Behavioral Science",
    readingTime: 7,
    teaser:
      "Within 30 seconds of someone landing on a page, their scroll behavior alone can classify them into one of four reading archetypes with roughly 80% accuracy.",
    summary: [
      "Scroll velocity, pause patterns, and hover duration form a reliable behavioral fingerprint",
      "Fast scrollers consistently prefer headline-dense layouts; slow scrollers perform better with long-form",
      "No form, no login, no consent popup required — the signals are implicit in normal navigation",
    ],
    body: [
      "Scroll speed is not a preference. It's a reflex. When you land on a page and start scrolling, you're not consciously choosing a velocity — you're responding to the information density in front of you, your current cognitive state, and dozens of environmental factors you're not aware of. This makes it an unusually pure signal.",
      "Research into behavioral analytics suggests that scroll velocity correlates strongly with reading intent. Users scrolling faster than 800 pixels per second are almost always in acquisition mode — scanning for relevance, not reading for meaning. Users below 200 pixels per second have usually found something worth stopping for. The middle range is where it gets interesting: moderate velocity often indicates someone following a familiar pattern, navigating by memory rather than fresh exploration.",
      "Combine scroll speed with hover duration — how long the cursor lingers on different sections — and you start to build something more nuanced. A user who scrolls quickly but hovers long on certain headlines is demonstrating selective attention: they're screening aggressively but signaling genuine interest when something breaks through. That's different from a user who hovers evenly, which suggests they're reading everything at the same depth.",
      "Time of day adds another layer. The same user reads differently at 7am than at 11pm. Morning sessions tend to be shorter, more purpose-driven, higher velocity. Late-night sessions are slower, more exploratory, more likely to follow tangents. The interface that serves morning-you is actively hostile to late-night-you.",
      "None of this requires any data collection beyond what the browser already exposes. No tracking pixels, no user IDs, no databases. Just: where is the mouse, how fast is the page moving, and what time is it.",
    ],
    tags: ["Behavioral Science", "Analytics", "UX", "Privacy"],
    relatedIds: ["1", "2", "6"],
    accentColor: "#ef4444",
  },
  {
    id: "5",
    title: "The Attention Economy Is Broken. Here Is What Comes After.",
    category: "Media",
    readingTime: 8,
    teaser:
      "The attention economy optimized for engagement, got it, and discovered that engagement isn't actually what anyone wanted.",
    summary: [
      "Engagement metrics measure clicks and time-on-site, not whether users got what they came for",
      "The systems that won the engagement game are producing measurable cognitive harm at scale",
      "A post-engagement internet looks more like a library than a casino — but it requires different infrastructure",
    ],
    body: [
      "For about fifteen years, the implicit theory of the internet was that attention was the scarce resource and engagement was the proxy metric for capturing it. Build something that people can't stop using; figure out the economics later. This theory produced extraordinary wealth for a small number of companies and an extraordinary amount of regret for almost everyone else.",
      "The regret is now quantifiable. Research on 'time well spent' versus 'time spent' shows consistent divergence: users report feeling worse after high-engagement, algorithmically-fed content than after low-engagement, self-directed reading. The platforms optimized for the metric they could measure and got exactly what they measured — engagement without satisfaction.",
      "What replaces the engagement model isn't obvious, but the outlines are becoming clearer. The post-engagement internet looks less like a slot machine and more like a library. The question it answers isn't 'what will keep you here?' but 'what did you actually come to find?' This requires different infrastructure, different incentives, and different interface paradigms.",
      "The interesting constraint is that the library model requires knowing something about the patron — not their identity, but their current state. What are they in the mood to read? How much time do they have? Are they here to discover or to retrieve? These questions can't be answered by a form or a preference panel. They have to be inferred from behavior, in real time.",
      "The technology to do this exists. What's been missing is the conviction that it's worth building — that the value of serving users well is worth more than the value of keeping them engaged.",
    ],
    tags: ["Media", "Attention Economy", "Technology", "Society"],
    relatedIds: ["2", "3", "8"],
    accentColor: "#8b5cf6",
  },
  {
    id: "6",
    title: "When Software Knows You Better Than You Know Yourself",
    category: "AI",
    readingTime: 6,
    teaser:
      "Recommendation systems have become so accurate that they surface preferences the user didn't know they had. The implications are stranger than they appear.",
    summary: [
      "Modern recommendation systems can predict taste in unexplored categories based on behavior in known ones",
      "This creates a paradox: the system's model of you is often more accurate than your self-report",
      "The question of who 'owns' inferred preferences is legally and philosophically unresolved",
    ],
    body: [
      "In 2012, a statistician at a major retailer created a pregnancy prediction model so accurate that it surfaced personalized offers to a teenage girl before her father knew she was pregnant. The story circulated widely as a cautionary tale about data privacy. What received less attention was what the story actually demonstrated: that behavioral data contains information the individual isn't consciously aware of.",
      "This is now a routine capability. Recommendation systems routinely predict preferences in categories users have no experience with. A user who has only rated science fiction novels can have their fantasy novel preferences predicted with high accuracy. A music listener's reaction to an unfamiliar genre can be modeled before they've heard a single track. The model's representation of you encodes something real about you that you yourself haven't yet articulated.",
      "The philosophical strangeness of this is underappreciated. Your self-model — the story you tell about what you like and don't like, what you're interested in and not interested in — is in some ways less accurate than the model a well-trained algorithm builds from your behavior. You may think of yourself as someone who doesn't like experimental music. Your listening history, click patterns, and hover times might tell a more complicated story.",
      "What this means for interface design is that the traditional 'preference center' — the settings page where you tell the software what you want — is increasingly a ritual rather than a signal. The real signal is in behavior. The form exists to make users feel heard. The model is built from what they do.",
    ],
    tags: ["AI", "Recommendation Systems", "Privacy", "Philosophy"],
    relatedIds: ["1", "4", "7"],
    accentColor: "#06b6d4",
  },
  {
    id: "7",
    title: "The Disappearing Interface",
    category: "Design",
    readingTime: 5,
    teaser:
      "The best interface is one you don't notice. We're further from that ideal than we've ever been — and also, potentially, closer.",
    summary: [
      "The most successful interfaces in history receded into the background of the task they supported",
      "Current software does the opposite: interfaces compete for attention rather than support the task",
      "Ambient computing and adaptive UI point toward a future where the interface fits the moment",
    ],
    body: [
      "Don Norman's concept of 'invisible design' — interfaces so well-fitted to their purpose that users don't notice them — has been a north star for UX practitioners for thirty years. The idea is that a well-designed tool disappears; you see through it to the work, not at it. A good hammer feels like an extension of your arm. A bad one keeps reminding you it's there.",
      "By this standard, most contemporary software is failing. Notification systems, engagement loops, permission dialogs, cookie banners, upsell prompts — the modern interface is increasingly an obstacle between the user and their goal. The interface has become a product to be consumed rather than a medium to think through.",
      "The path forward isn't minimalism as aesthetic. Minimalism often just hides complexity without resolving it. The path forward is contextual adaptation — interfaces that sense what the user is trying to do and reshape themselves to support it. An interface that shows you exactly what you need when you need it, and moves out of the way when you don't.",
      "This is technically harder than it sounds. It requires models of user intent sophisticated enough to distinguish 'browsing' from 'searching' from 'reading' from 'working.' It requires the willingness to serve users rather than engage them. And it requires software teams to measure success by whether users got what they came for, not by how long they stayed.",
    ],
    tags: ["Design", "UX", "Technology", "Future"],
    relatedIds: ["1", "3", "5"],
    accentColor: "#64748b",
  },
  {
    id: "8",
    title: "Morning Brain vs. Night Brain: How Time Shapes Your Best Thinking",
    category: "Psychology",
    readingTime: 5,
    teaser:
      "Chronobiology has mapped the peaks and valleys of cognitive performance through the day. The software you use ignores all of it.",
    summary: [
      "Analytical thinking peaks in late morning for most chronotypes; creative and associative thinking peaks late at night",
      "Forced task-switching during cognitive peaks has a measurable cost equivalent to moderate sleep deprivation",
      "Context-aware systems that adapt to circadian state could recover hours of productivity per user per week",
    ],
    body: [
      "The science of chronobiology — how biological processes cycle through time — has produced a fairly clear map of cognitive performance through the day. For most people with typical sleep schedules, analytical performance peaks in the late morning, roughly between 9am and noon. Attention, working memory, and the ability to suppress distractions are all near their maximums. This is when you should be doing the hardest thinking you have to do.",
      "Creative and associative thinking follows a different curve. It peaks when inhibitory control is lower — typically in the evening and late at night. This is when connections between distant concepts feel more accessible, when a single idea can cascade into a dozen others, when the unusual association doesn't seem as unusual. It's also why many writers, programmers, and researchers report doing their best exploratory work late at night.",
      "The software you use is blind to all of this. Your email client sends you the same density of information at 7am as at 11pm. Your news feed is structured the same way before your first coffee as after your third. The interface that would serve you best in the morning — focused, high-information-density, with clear task structure — is different from the interface that would serve you best after midnight.",
      "Adapting to circadian state doesn't require asking users to log their sleep schedules. Time of day is a reasonable proxy, adjusted for self-reported chronotype if you want more precision. The infrastructure is trivial. What's been missing is the recognition that the same interface, at different times, is effectively a different interface — one that fits the moment and one that doesn't.",
    ],
    tags: ["Psychology", "Productivity", "Chronobiology", "Software"],
    relatedIds: ["2", "4", "6"],
    accentColor: "#f97316",
  },
];

export const getArticle = (id: string) => articles.find((a) => a.id === id);
export const getRelated = (article: Article) =>
  article.relatedIds.map((id) => articles.find((a) => a.id === id)).filter(Boolean) as Article[];
