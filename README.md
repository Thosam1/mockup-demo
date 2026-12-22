# Compliance demo

Clickable frontend demo (Next.js, TypeScript). German by default, English via the toggle. All data is invented; nothing is saved, and a reload resets everything.

    npm run build   # once, after changes
    npm start       # http://localhost:3210
    npm test        # numbers, translations, sign-off logic

`app/macro.css`, one icon and the class recipes in `components/ui.tsx` come from
[macro-inc/macro](https://github.com/macro-inc/macro) (AGPL-3.0 at the root, "All rights reserved" in `apps/web/LICENSE`).
Private demo only: replace them before publishing or selling anything.

## Tours

The start page (`#/`) offers four guided workflows. Their texts and steps are in `lib/tours.ts`. Each step names a screen, a highlighted element (`data-tour`) and what, why and how. `lib/source.ts` links each value to a document line. `lib/adv.ts` holds the Form ADV example, `lib/chat.ts` the prepared chat answers. The chat does not call a model.
