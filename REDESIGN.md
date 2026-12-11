# Fixify redesign notes

- Same content, routes, SEO scripts, form API and dataLayer events as before.
- Unchanged on purpose: logo files, favicon files, the five pillars (Measure, Govern, Protect, Connect, Decide) and all copy.
- `src/styles.css` is a clean rewrite on one set of design tokens (navy + amber brand colours).
- `src/magic.tsx` holds dependency-free ports of Magic UI patterns: Marquee, Border Beam, Number Ticker, Meteors, Animated Grid Pattern, Blur Fade reveal, Magic Card spotlight and scroll progress.
- Fonts changed to Sora (headings) and Plus Jakarta Sans (body) in every page head and in `scripts/generate-pages.mjs`.
- Animations respect `prefers-reduced-motion`.

Build: `pnpm install && pnpm build` (output in `dist`).
