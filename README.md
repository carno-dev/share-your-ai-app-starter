# Packing List: a starter app to make your own with AI and share

A small, polished trip packing list you can open in any browser, change by
asking your AI (Claude, ChatGPT, Cursor, Claude Code, Codex...), and share with
friends as a link. Plain HTML, CSS and JavaScript: no build step, no
dependencies, no account needed to run it. Built to be shared with
[Carno](https://www.carno.ai).

![Packing List on desktop: a "Weekend away" trip, 7 of 16 items packed, grouped into Clothes and Toiletries](docs/screenshot.png)

<img src="docs/screenshot-mobile.png" alt="Packing List on a phone" width="260" align="right">

**What it does**

- Several trips, each with its own list (switch with the picker at the top)
- Start a trip from a template: weekend away, beach holiday, work trip, or empty
- Items grouped by category, with a count per category and a progress ring
- Filter by *To pack* / *Packed*, uncheck everything for the trip home
- *Copy as text* to paste the list into a chat or notes app
- Works on phones, in dark mode, and with a keyboard; labelled for screen readers
- Runs offline when opened from your computer (no network requests at all)
- Prints cleanly (the buttons are hidden)

**Where your data lives:** in your browser's `localStorage`. Nothing is sent
anywhere. That also means everyone who opens the app has their own separate
copy of the lists. If you want a list the whole group edits together, ask your
AI to add a small backend (there's a prompt for that below).

<br clear="right">

## Run it locally

Download or clone this repo and open `index.html` in your browser. That's it.

```bash
git clone https://github.com/carno-dev/share-your-ai-app-starter.git
cd share-your-ai-app-starter
open index.html          # macOS (Windows: start index.html, Linux: xdg-open index.html)
```

Prefer a local server? Any static server works, for example
`npx serve .` or `python3 -m http.server`.

You can also click **Use this template** on GitHub to get your own copy of the
repo.

## Files

| File | What's in it |
| --- | --- |
| `index.html` | The page structure: header, trip summary, add form, list, "New trip" dialog |
| `app.js` | All behaviour: state, templates, rendering, saving to `localStorage` |
| `styles.css` | All styling. Colours are CSS variables at the top, with a dark-mode set |
| `AGENTS.md` / `CLAUDE.md` | Short instructions for AI coding agents working in this folder |

## Make it yours with your AI

Open this folder in Claude Code, Cursor, Codex or another coding agent (or
paste the three files into Claude or ChatGPT) and ask for what you want. Some
prompts that work well with this app:

- *"Turn this into a camping checklist: replace the templates with tent
  camping, backpacking and car camping, and rename the app."*
- *"Add a quantity to each item (like '3x socks') that I can tap to change."*
- *"Let me drag items to reorder them within a category, and make it work on
  touch screens."*
- *"Change the colour scheme to a warm orange, and keep dark mode working."*
- *"Add a 'Share as link' button that encodes the current list in the URL, so
  opening the link imports it."*
- *"Add a small backend so everyone who opens the link sees and edits the same
  list. Keep it simple and tell me what it needs to run."*
- *"Make this a different app entirely: a team lunch poll where people add
  places and vote. Keep the same look and file structure."*

Tip: the templates are a plain object at the top of `app.js` (`TEMPLATES`), and
the categories are the `CATEGORIES` list right above it, so small changes there
are easy to make by hand too.

## Share it

When it looks right, put it online and send the link to whoever's coming on
the trip. Two ways, using [Carno](https://www.carno.ai):

**From your AI.** Add Carno to your AI once
([how to connect it](https://www.carno.ai/help/connect); the connector address
is `https://mcp.carno.ai/mcp`), then say:

> Put this app on Carno and give me a link.

**From a terminal**, in this folder (needs Node.js 20+, no account):

```bash
npx carno-ai deploy
```

You get back a link to share (it carries an access code, so only people you
send it to can open the app) and a claim link. An app deployed without an
account lasts 7 days; open the claim link and sign in to keep it.

Coding agents can use the machine-readable form:
`npx -y carno-ai@latest --json deploy .`

`.carnoignore` keeps the README, docs and license out of the upload, so only
the app itself goes online.

## License

MIT. See [LICENSE](LICENSE). Questions about sharing with Carno:
support@carno.ai
