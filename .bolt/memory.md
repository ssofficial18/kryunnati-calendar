# Project memory

## Product intent & audience

- **KRYUNNATI Calendar** — a modern productivity web application centered on calendar, tasks, goals, and focus.
- Primary modules: Dashboard, Calendar, My Tasks, Goals, Focus, Settings.
- Audience: productivity-focused users wanting a premium, polished daily planning experience.
- Foundation phase only — backend and real features are deferred.

## Brand personality & voice

- Premium, professional, calm, and modern.
- Name "KRYUNNATI" treated as the primary brand mark (logo + wordmark in sidebar).
- Tone favors clean structure and refined detail over playful or casual language.

## Visual design & UX direction

- **Theme:** Light theme by default; soft warm-neutral background with teal accent colors.
- **Typography:** Plus Jakarta Sans for headings, Inter for body text.
- **Layout:** Fixed left sidebar on desktop; slide-out drawer with hamburger toggle on tablet/mobile. Pinned header with frosted-glass effect.
- **Components:** Rounded corners, subtle borders, card-based grid for dashboard sections.
- **Dashboard sections:** Today's Schedule, Upcoming Tasks, Daily Progress, Quick Add Task.
- **Interaction feedback:** All buttons and links require hover, focus-ring, and press/click animations. Subtle entrance animations on content.
- **Other nav pages:** Polished "Coming soon" placeholders so navigation never dead-ends.
- **Responsive:** Must adapt cleanly across desktop, tablet, and mobile.
- **Avoid:** Cookie-cutter templates, fake backend logic, hydration mismatch warnings (e.g. `class`/`style` extra attributes).

## Decisions, constraints & rationale

- **Stack:** Next.js (latest stable) + TypeScript + Tailwind CSS + Lucide React icons + shadcn/ui; Supabase and PWA to be integrated later.
- **No backend yet:** Supabase integration deferred; no fake/mock functionality wired in.
- **Client components:** Must include `"use client"` directive when using `useState`/`useEffect` to avoid Server Component errors.
- **Folder structure:** Clean and scalable app-router structure; stub pages created for all six nav destinations.
- **Verification:** Project builds and passes full type check with zero errors at foundation stage.
- Global UI/UX conventions and package restrictions live in `.bolt/prompt` and are authoritative — not restated here.

## Open questions & assumptions

- Supabase schema, auth strategy, and data model not yet defined.
- PWA requirements (offline, install prompt, caching) unspecified.
- Calendar, My Tasks, Goals, Focus, and Settings pages are placeholders — actual UX and functionality to be designed later.
- Quick Add Task interaction behavior pending backend integration.
- Dark theme support not requested yet; currently light-only.
- Notification and search behaviors are visual-only placeholders for now.