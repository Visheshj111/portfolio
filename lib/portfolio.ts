export const siteOrigin = "https://portfolio-ashen-asasphi-67.vercel.app";

export const profile = {
  name: "Vishesh Jangid",
  email: "vishesh3126jangid@gmail.com",
  github: "https://github.com/Visheshj111",
  linkedin: "https://linkedin.com/in/vishesh-jangid",
  location: "Pune, India",
};

export type Project = {
  id: string;
  number: string;
  name: string;
  category: "Systems" | "Extensions" | "Desktop";
  headline: string;
  description: string;
  stack: string[];
  repository: string;
  live?: { label: string; href: string };
  status: string;
  problem: string;
  decisions: { title: string; description: string }[];
  validation: string;
  boundary: string;
};

export const projects: Project[] = [
  {
    id: "queueshield", number: "01", name: "API Rate Limiting Gateway", category: "Systems",
    headline: "One limit. Every instance.",
    description: "An API gateway with per-client and per-route request budgets. Redis shares limits across API instances, and MongoDB stores request decisions and job history.",
    stack: ["TypeScript", "React", "Express", "MongoDB", "Redis", "BullMQ"],
    repository: `${profile.github}/api-rate-limiting-gateway`, status: "Personal project",
    problem: "API clients need consistent request budgets across multiple API processes. The gateway makes each admission decision against shared state and records the result.",
    decisions: [
      { title: "Atomic admission", description: "Token Bucket and Sliding Window use Redis Lua scripts and Redis time so concurrent checks share the same budget." },
      { title: "A durable handoff", description: "MongoDB stores an admitted probe before BullMQ enqueues it. Reconciliation recovers jobs after a queue outage." },
      { title: "Account boundaries", description: "Revocable sessions, owner-scoped queries, and encryption for API keys keep management data tied to its account." },
    ],
    validation: "Verified with unit tests, live MongoDB and Redis integration tests, and desktop and mobile browser checks. Concurrent requests through two API processes had the expected admission and rejection counts.",
    boundary: "The job worker runs a simulated task. The gateway forwards standard HTTP requests to operator-approved upstreams.",
  },
  {
    id: "candle", number: "02", name: "Candle Goes Out", category: "Extensions",
    headline: "A focus timer you can watch burn down.",
    description: "Choose a candle and set a timer, or hide the countdown with a surprise duration. A Chrome extension keeps the candle visible across tabs.",
    stack: ["JavaScript", "CSS", "Vite", "Manifest V3"],
    repository: `${profile.github}/candle-goes-out`, status: "Web app + extension",
    live: { label: "Light a candle", href: "https://candle-goes-out.vercel.app" },
    problem: "I wanted to see how much of a study session was left without watching the seconds tick down.",
    decisions: [
      { title: "Keep time across reloads", description: "The timer saves its deadline and recalculates the time remaining when the page resumes." },
      { title: "Hide the clock", description: "Each candle has a duration range. Mystery mode picks a time within that range and shows the candle as the progress indicator." },
      { title: "Follow the work", description: "The optional extension draws a transparent candle over supported pages. The site also offers picture-in-picture and a popup." },
    ],
    validation: "Seven local tests passed, covering timer deadlines and mystery durations.",
    boundary: "The overlay requires extension access to the page. Browser settings and internal Chrome pages do not allow it.",
  },
  {
    id: "uptime", number: "03", name: "Uptime and Incident Monitor", category: "Systems",
    headline: "When does a failed check become an outage?",
    description: "A service monitor that shows the latest HTTP check alongside the incident timeline, so you can see when recovery is still pending.",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    repository: `${profile.github}/Uptime-and-Incident-Monitor`, status: "Personal project",
    problem: "One failed request can be a blip. A single successful retry can also make an unstable service look healthy too soon.",
    decisions: [
      { title: "Confirm the outage", description: "Three consecutive failures open an incident. An earlier success resets the failure count." },
      { title: "Confirm recovery", description: "The first passing check updates the dashboard. The incident stays open until the next check also passes." },
      { title: "Bound the history", description: "A worker runs one check at a time. MongoDB retains the latest 100 checks and 100 incidents." },
    ],
    validation: "All 13 server tests passed locally, including incident transitions and worker behavior.",
    boundary: "This version monitors one configured service. The server tests do not establish production availability.",
  },
  {
    id: "claude", number: "04", name: "Claude Usage", category: "Extensions",
    headline: "A little less quota guesswork.",
    description: "A published Chrome extension that brings usage signals, reset windows, alerts, and history into the Claude workflow.",
    stack: ["TypeScript", "Manifest V3", "Chrome APIs", "Vitest"],
    repository: `${profile.github}/claude-usage`, status: "Published extension",
    live: { label: "Chrome Web Store", href: "https://chromewebstore.google.com/detail/claude-usage-tracker-stat/lhmabonbcohkgnifkjhknalkekeeigko" },
    problem: "Usage information arrives through different interfaces and can change as a web application evolves. The extension brings those signals into one place without treating an estimate as an authoritative reading.",
    decisions: [
      { title: "Multiple sources, explicit confidence", description: "Network observations, usage responses, and DOM signals are combined through a source-priority model, with estimation as a fallback." },
      { title: "Built for extension constraints", description: "A Manifest V3 service worker coordinates content scripts, local history, notifications, and a separate dashboard. Bundled assets avoid runtime CDN dependencies." },
      { title: "Privacy with a clear boundary", description: "Usage history is stored locally. Optional prompt refinement is an explicit action that calls the Anthropic API; it is separate from tracking." },
    ],
    validation: "The complete check command passes TypeScript, lint with warnings, 218 tests, and the production build. Published on the Chrome Web Store.",
    boundary: "The extension is independent of Anthropic. Detection depends on upstream interfaces, so monitoring changes and maintaining fallbacks remain part of the work.",
  },
  {
    id: "eld", number: "05", name: "ELD Trip Planner", category: "Systems",
    headline: "A route is only half the trip.",
    description: "A trip-planning prototype that combines routing with a Python scheduling engine and readable daily duty logs.",
    stack: ["Django", "Python", "React", "TypeScript", "Leaflet"],
    repository: `${profile.github}/eld-trip-planner`, status: "Planning prototype",
    problem: "A driving route needs more than a distance and arrival time. Driving windows, breaks, rest, and fuel stops all affect how a multi-day plan unfolds.",
    decisions: [
      { title: "The scheduler is its own module", description: "A Python state machine models driving and duty transitions separately from the Django API and React presentation." },
      { title: "Make the plan inspectable", description: "Route maps and SVG daily logs help a person see the schedule rather than interpreting a raw sequence of timestamps." },
      { title: "Test the transitions", description: "Focused tests exercise scheduling boundaries and rest transitions, where a small timing mistake can change the rest of the plan." },
    ],
    validation: "25 passing scheduling-engine tests exercise the planning logic. Map-provider integration and deployed API behavior need separate end-to-end verification.",
    boundary: "This is a scheduling prototype, not a certified ELD or a compliance guarantee. It does not model a complete rolling history of prior duty days.",
  },
  {
    id: "olivier", number: "06", name: "Olivier", category: "Desktop",
    headline: "Keep the follow-up close.",
    description: "An offline-first desktop lead manager with local storage, deadline notifications, a system tray, and release-based updates.",
    stack: ["Electron", "React", "Vite", "Local storage"],
    repository: `${profile.github}/OlivierApp`, status: "Windows release",
    live: { label: "View releases", href: `${profile.github}/OlivierApp/releases` },
    problem: "A small lead-management workflow should remain available without a browser tab or a network connection. Olivier makes that workflow a local desktop tool.",
    decisions: [
      { title: "Local by design", description: "Records live locally, with import and schema-migration handling instead of depending on a remote service for every interaction." },
      { title: "Use the desktop", description: "Native notifications, tray behavior, startup integration, and a single-instance lifecycle connect the interface to the operating system." },
      { title: "Ship beyond the development server", description: "Packaged Windows releases and update handling make distribution part of the application workflow." },
    ],
    validation: "Packaged Windows release assets are available on GitHub, with native desktop integration implemented in the source.",
    boundary: "The Windows installation and update cycle still need end-to-end regression testing. Local persistence and automated coverage are areas for further hardening.",
  },
];
