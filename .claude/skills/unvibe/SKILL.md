---
name: unvibe
description: House design rules for this project's UI. Use when building, restyling or auditing any page or component so it looks like its own brand, not an AI template. Build mode designs with the rules from the start; audit mode lists every problem as where, rule, fix, then fixes it.
---

# Unvibe

Adapted from "Unvibe" by Koladele Olaitan (@publikphigor), free to use, share and change.

Make the interface look like **its own brand**, finished to a high standard, with every sign of an AI template removed.
Order of authority: **the person's brief > the 11 house rules > the design principles > the finish defaults.**

## Before you design anything
1. Write one line that defines quality for this project and use it to settle trade-offs.
   For Support Trainer OS: *"A trainer opens this at 9am and knows in one glance which skill to train next, why, and what is already running today."* (It's at the top of `app/globals.css`.)
2. List what the screen must do and who uses it. Cut, merge and rename until every section has one job.
3. Pick the look from the subject, not from habit.

## The 11 house rules
1. **No middot pills.** No `Label · Label` chips or badge rows. Metadata goes in a sentence, caption, table row or margin note.
2. **No eyebrow text.** No small uppercase letter-spaced label above a heading. The heading stands on its own.
3. **One creative highlight**, tied to the project's idea, used sparingly. Here it's a grader's red-pen circle (`.marked`), used once.
4. **No thick vertical borders** on cards, quotes, alerts or list items.
5. **Avoid unnecessary horizontal lines.** Use space, type size and background changes to separate things. Keep lines only where they do a job: tables, forms, ledgers.
6. **No common fonts:** Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Archivo, DM Sans, Manrope, Plus Jakarta Sans, Space Grotesk, any "Grotesk", Geist, Funnel, Instrument Serif, Playfair Display, Fraunces. Pick faces that suit the subject and say why in one line. Here it's Atkinson Hyperlegible Next, with Mono for clock times.
7. **Cool palettes that pass WCAG.** No beige, cream, sand, amber, terracotta grounds or accents. Every text/background pair meets WCAG 2.2 AA (4.5:1 body, 3:1 large text, 3:1 UI parts and focus rings). Calculate the ratios; never eyeball them.
8. **No gradients** or glowing blobs. Use flat colour, photography, texture and type.
9. **Subtle animation.** 150–400ms, eased, moving 16px or less, opacity/transform only. No bouncing, no endless pulsing. With `prefers-reduced-motion: reduce`, remove the movement.
10. **No numbering for decoration** (01 / 02 / 03). Real sequences may keep their numbers.
11. **Restrained primary colour.** The accent marks the one action that matters on the screen. Everything else stays neutral.

### Other tells to remove
- The template page: centred hero, two buttons, a "trusted by" row, three icon cards, a testimonial carousel, "Most popular".
- Emoji as icons, sparkle icons for "AI", glassmorphism, big soft shadows on everything, large rounded corners on every box.
- Every card the same size in a 3-up grid. Vary the rhythm and scale.
- Decoration with no job. Purple-to-blue anything. Dark mode with neon accents by default.
- Copy tells: "Unlock", "Empower", "Seamless", "Elevate", "Supercharge", "In today's fast-paced world", three-part slogans, self-praise ("premium", "world-class"). Show quality; never claim it.

## Design principles
- **Purpose:** people feel safe and get their task done, then enjoy the look.
- **Wayfinding:** where am I, what can I do, how do I get back. Mark the current nav item with `aria-current`.
- **Navigation:** nav goes to places (links); actions get their own buttons.
- **Content:** show the useful 20% first; pick a list, grid or table by the content.
- **Hierarchy:** one visual anchor per screen. Squint at a screenshot to check it.
- **Feedback:** show status, confirm completion, explain errors next to the field.
- **Consistency, affordance, craft:** if something looks clickable, it does something. The 404 page and footer get the same care as the hero.

## Finish standard
Define everything as tokens (CSS custom properties) named by job: `--text`, `--text-muted`, `--bg`, `--surface`, `--line`, `--accent`, `--danger`.
- **Type:** one rem scale, body 16–18px, nothing people must read under 12px, measure 45–75ch, `text-wrap: balance` on headings, `tabular-nums` where digits line up, two families at most.
- **Spacing:** 4, 8, 12, 16, 24, 32, 48, 64, 96. Space inside a group is smaller than space between groups.
- **Colour:** no raw hex inside components. Never carry meaning with colour alone.
- **Controls:** tap targets at least 44×44px. Every control has hover, pressed, focus-visible and disabled states. Labels sit above fields. Validate on blur, keep what was typed, show the error next to the field.
- **Copy:** buttons are verbs that name the result. No "Submit", "Click here" or "Oops".
- **Finishing:** favicon, `theme-color`, `::selection`, a designed 404, reduced motion respected, no horizontal scroll at 390px.

## Audit mode
Report each finding as `where — rule — what to change`, then fix:
1. Search for `linear-gradient|radial-gradient|background-clip: text`, `border-left: [3-9]px`, `<hr>` and `border-bottom` (judge each one), `text-transform: uppercase` on small text, `·` or `•` in markup, banned font names, `01–09` in headings, `animation: … infinite`, a missing `prefers-reduced-motion`, `transition: all`, `outline: none` with no `:focus-visible` replacement.
2. List every text/background pair and calculate its contrast ratio.
3. Count where the primary colour appears. Flag anything other than the main action and the one highlight.
4. Check at 390px and 1440px wide and run the squint test: does it look like *this product*, or like a template?

## Finish checklist
- [ ] One clear visual anchor per screen
- [ ] Every text size and space comes from the scale
- [ ] Every text pair passes WCAG AA (calculated)
- [ ] No gradients, eyebrows, middot pills, thick side borders, decorative numbers or stray lines
- [ ] Fonts are off the banned list, with the choice explained in one line
- [ ] Every button and link has hover, pressed and visible focus states and a pointer cursor
- [ ] Every tap target is at least 44×44px on a phone
- [ ] Forms have visible labels, the right keyboards, inline errors and a success message
- [ ] No layout shift; no horizontal scroll at 390px; readable at 200% zoom
- [ ] Reduced motion removes movement
- [ ] No hype words, no "Submit", "Oops" or "Click here", no three-part slogans
- [ ] The 404 page, empty states and footer got the same care
- [ ] It looks like its own brand and meets the one-line definition of quality
