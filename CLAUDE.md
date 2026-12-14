# Support Trainer OS

Next.js (app router) prototype. `npm run dev` to run, `npm run build` to check.

## Design
All UI work follows the Unvibe house rules in `.claude/skills/unvibe/SKILL.md` (invoke it with `/unvibe`).
In short: no eyebrow labels, middot pills, gradients, thick side borders or decorative numbers; cool tokens only, with contrast calculated;
one accent, used for the main action; Atkinson Hyperlegible Next (plus Mono for clock times); 44px tap targets; reduced motion respected.
Tokens and the contrast ratios are at the top of `app/globals.css`. Use the tokens, never raw hex in components.
