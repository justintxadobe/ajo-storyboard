# AJO Storyboard

An interactive, click-through presentation of Adobe Journey Optimizer (AJO) for Adobe sellers and SCs. It replaces static slides with an animated diagram that builds the Adobe Experience Platform (AEP) and AJO architecture step by step.

Live site: https://justintxadobe.github.io/ajo-storyboard/

## The build (about 25 steps)

- **Cover and Agenda.** The Agenda is editable and can be saved as presets.
- **Act 1, the AEP data foundation:** Profile Info, Experience Events, Audiences, Sources, Identity.
- **Act 2, AJO:** Journey Orchestration, Channels, Triggers, Custom Action, Offer Decisioning, and example screens with configurable text.
- **Loyalty:** Admin, Challenges, Loyalty Agent. The last step hands off to a live demo.
- **AI overlays:** CX Coworker, Journey Agent, Audience Agent and the AJO email agent.

## Controls

- Next and Back buttons, or the Right, Left and Space keys
- **Play** advances automatically, and `R` resets
- Click a progress dot to jump to that step
- Deep link to a step with `?stage=N` (counting from 0)

## Brands

Luma is the default brand. In the Admin screen you can import a brand JSON file, edit it and export it. Brands and agenda settings are saved in the browser's localStorage, so each person and browser keeps its own copy. To move a brand to another browser or site, export it there and import it again.

Storage keys: `ajo_brands`, `ajo_active_brand`, `ajo_agenda_items`, `ajo_agenda_presets`, `ajo_agenda_current`, `ajo_agenda_title`.

## Develop

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # output goes to dist/application/web-prod

## Deploy

Pushing to `main` builds the site and publishes it to GitHub Pages (see `.github/workflows/deploy-pages.yml`). Hard-reload the page (Cmd + Shift + R) to see the new version.

Use relative paths for anything in `public/`, such as `assets/x.png`. A leading `/` breaks the site, because it's served under `/ajo-storyboard/`.

## Password and search engines

- **Password:** the site shows a password screen before the app loads. Each browser stays unlocked after the first entry. To set or change the password, run `npm run set-password` from the project folder, then commit and push. This saves only a hash of the password in `src/site-password.js`, never the password itself. Changing it signs everyone out. There's no password during `npm run dev`.
- **Not real security:** the repo is public, so anyone who finds it can read the code and images there. The password only keeps out casual visitors and anyone with a forwarded link.
- **Search engines:** every page has a `noindex, nofollow` tag, so search engines are asked not to list it. The public GitHub repo itself can still show up in search results.

## Where things live

- `src/diagram.js`: nodes, stages, links and narration. Edit content here.
- `src/brand.js`: the brand config system, `DEFAULT_BRAND`, and the logic that applies a brand to nodes and stages.
- `src/App.jsx`: renderers, the Admin screen and `BRAND_FIELDS`.
- `src/Gate.jsx`, `src/site-password.js`, `scripts/set-password.mjs`: the password screen and its setup script.
- `src/App.css`: all styles. Nodes use CSS opacity (`.node` hidden, `.is-visible` shown). Never set opacity inline on nodes.
- `public/assets/`: images and icons.
- `public/journey_agent.html`, `public/audience_agent.html`: the standalone chat-style example pages.

The diagram uses a fixed 1170 x 690 coordinate space that scales to fit the window.
