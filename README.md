# Flashcard Bank

**Combine Obsidian's knowledge management capabilities with Anki's spaced repetition system.**

Anki is excellent at helping you remember what you've learned. But as your flashcard collection grows, it also becomes something else: a substantial body of knowledge that you might want to explore, organize, connect, and build upon.

Flashcard Bank brings that collection into Obsidian, leveraging its metadata, linking, and visualization capabilities to turn your flashcards into a connected, explorable knowledge base, while sending the cards you choose to Anki for spaced repetition.

![The bank: concepts on the left, cards in the middle, the editor on the right](images/bank.png)

## The idea behind Flashcard Bank

### A flashcard collection is a knowledge base

A serious learning practice can produce thousands of flashcards. Together, they represent a substantial investment in understanding and organizing a subject. Yet most flashcard tools are designed primarily around reviewing individual questions and answers, rather than exploring the knowledge contained in the collection as a whole.

Flashcard Bank is built around the idea that your flashcards should be useful beyond spaced repetition. You should be able to search them, organize them, discover connections, and use them as a resource for further learning and thinking.

### Thousands of cards, without thousands of notes

Flashcard Bank takes a different approach to representing cards in Obsidian.

Instead of requiring a separate note for every flashcard, it recognizes cards written as Markdown list items, identified by a tag and a simple question–answer format. Each card can also carry inline metadata, such as its source, related cards, or Anki deck.

This means you can keep multiple cards together in the notes where they belong, while still treating each one as an individual, searchable and filterable item.

And although your cards can live anywhere in your vault, you can manage them all from one central interface. Flashcard Bank automatically gathers cards from across your notes into a unified view, where you can browse, search, filter, create, and edit them without having to open the notes they live in. New cards are added to whichever note you choose.

Your cards remain part of your notes, without turning your vault into an overwhelming collection of tiny files or sacrificing the convenience of a centralized card manager.

### A web of knowledge emerges from your cards

Flashcards don't have to exist as isolated questions and answers.

By including ordinary Obsidian `[[wikilinks]]` in a card's question or answer, you connect it to the concepts it addresses. Cards that refer to the same concepts become connected automatically, even when they live in different notes.

The links also build knowledge trees. A card that asks about a concept in its question and names other concepts in its answer makes them parts of the first one: "What are the three components of `[[Regulatory capital]]`? – `[[Common Equity Tier 1]]`, `[[Additional Tier 1]]` and `[[Tier 2 capital]]`" gives Regulatory capital its three parts. Each part's own cards hang under it, and its own parts under those.

This is how Flashcard Bank deals with a dilemma of spaced repetition: cards work best when they're atomic, one small fact each, but atomic cards lose sight of the whole. Your cards stay atomic, and the tree keeps the whole in view. You can see where any card sits, what surrounds it, and which parts don't have cards yet.

The trees and the network emerge from the way you write your cards. There's no need to maintain a separate graph or manually catalog every relationship.

![Regulatory capital in its tree: its parts, and its cards with one answer showing](images/concept-tree.png)

### Your notes remain the source of truth

Cards are ordinary Markdown content stored in your Obsidian notes. Flashcard Bank doesn't maintain a separate database of them: it reads the cards from your notes and writes edits directly back to their original locations.

This allows you to work with your flashcards as part of your broader personal knowledge base, using Obsidian's linking and organizational capabilities.

### Obsidian for knowledge, Anki for memory

Flashcard Bank doesn't replace Anki. It complements it.

Obsidian provides the environment for creating, connecting, organizing, and exploring your knowledge. Anki provides the spaced repetition system that helps you retain it.

You decide which cards to synchronize, and Obsidian remains the source of truth for their content.

Anki helps you remember your knowledge. Obsidian helps you work with it.

## Installation

From Obsidian: Settings → Community plugins → Browse, search for **Flashcard Bank**, install it, then enable it.

Manually: download `main.js`, `manifest.json` and `styles.css` from the [latest release](../../releases/latest) into `<vault>/.obsidian/plugins/flashcard-bank/`, then enable **Flashcard Bank** in Settings → Community plugins.

It requires Obsidian 1.7.2 or later.

## Network use

The plugin makes no network requests except for the optional Anki sync. When you sync, it talks to the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on running inside Anki on your own computer (by default `http://127.0.0.1:8765`). Nothing is sent anywhere else, and there's no telemetry.

## Getting started

- The **layers** icon in the ribbon (*Open flashcard bank*), or
- Command palette → **Flashcard Bank: Open bank**
- Command palette → **Flashcard Bank: New card** opens the bank with an empty card form.

## What counts as a card

Any list item that carries the card tag (`#flashcard` by default):

```markdown
- What does [[Tier 2 capital]] measure? – Losses once the bank is no longer a going concern [Source:: [[Book.pdf]]] [Related:: ] [Deck:: Finance] #flashcard ^e57187
```

- **Question and answer** are split on the first ` – ` or ` — ` (or, if there's none, the first ` - `), with a space on each side. Dashes inside a `[[link]]`, inline `` `code` `` or `$math$` don't count, so an alias like `[[Basel III|Basel III – overview]]` or a formula like `$x - 1 = 0$` is safe. A spaced dash in the plain text of the question would be taken as the split: use a colon or parentheses there instead, or, for minus signs written as plain text, turn off *Split at a spaced hyphen* in the settings.
- **Fields** are inline fields (`[Name:: value]`). The three the plugin uses (source, related, deck) have configurable names (see *Field names*). Any other inline field on the line is left untouched.
- **Block id**: the `^id` at the end of the card. A card whose id sits alone on the next line (no blank line in between) is read correctly too.
- **A list marker or checkbox** before the question (`- `, `- [ ] `, `- [?] `…) is kept as is.
- **Indentation** doesn't mean anything: a card indented under another card is read exactly like any other card.
- **Skipped**: folders listed under *Excluded folders*, fenced code blocks, frontmatter, and list items without the tag (`#flashcards` doesn't count).

## How cards connect

| Connection | How you write it | Meaning |
|------------|------------------|---------|
| **Concepts** | `[[links]]` to notes in the question or answer | The card is about that concept. Every card that mentions the same concept is grouped around it, without you having to know which cards exist. |
| **Parts** | `[[links]]` in the answer of a card whose question links a concept | The answer's concepts are parts of the question's. Together they make the concept's [knowledge tree](#wholes-and-parts). |
| **Related** | Block links (`[[Note#^id]]`) in the *Related* field, or in the question or answer | A direct link to one specific card. It's written on one card; the card map shows it from both sides. |

### Concepts

A concept is a note linked from a card's question or answer. Links in fields (the source, for example) don't count, and neither do embeds (`![[image.png]]`).

- **Matched through Obsidian.** Links are resolved like any other link, so different spellings that lead to the same note (its aliases, a different capitalization, a link to one of its headings) are the same concept.
- **The note doesn't have to exist.** A link to a note you haven't created yet is still a concept, marked "no note yet" (and dashed in the editor and the card map). It's matched by name, ignoring capitalization. Once you create the note, it becomes a normal concept.
- **Specific is better.** A concept mentioned by every card doesn't tell you anything; links work best on precise ideas.

Since they're ordinary links, concepts also work outside the plugin: a concept note's backlinks list every card that mentions it, and the graph view shows the notes your cards live in connected to their concepts.

### Wholes and parts

The concepts a card's question links are the whole; the concepts only its answer links are that whole's parts.

```markdown
- What are the three components of [[Regulatory capital]]? – [[Common Equity Tier 1]], [[Additional Tier 1]] and [[Tier 2 capital]] #flashcard
- What does the [[Capital ratio]] measure? – A bank's [[Regulatory capital]] relative to its risk-weighted assets #flashcard
```

These two cards make a tree three levels deep: Capital ratio → Regulatory capital → its three components.

- **Which cards a concept has.** A card asks about the concepts its question links. When the question links none, the card asks about its answer's concepts instead, and they aren't parts of anything.
- **Where a card shows.** A card that asks about a concept and one of its parts shows under the part, the more precise place. One that asks about two parts shows under both.
- **A whole and its part in one question.** When a question links a concept and one of its parts, the concepts its answer links become parts of the part only, for the same reason. "How is [[Expected loss]] calculated in [[Credit risk]]? – [[Probability of default]] × [[Exposure at default]] × [[Loss given default]]" puts the three under Expected loss, once another card makes Expected loss a part of Credit risk.
- **Order.** A concept's parts are listed in the order your cards first ask about them, or about anything under them, going through your notes line by line. Parts no card asks about yet come last. Under each concept, its cards keep the order of your notes too.
- **Parts of several wholes.** A concept can be a part of more than one whole; it then shows in each tree. Loops (A's part is B, and B's part is A) are fine too: each concept shows once per tree.
- **Gaps.** A part that no card asks about yet shows with 0 and an orange outline, so you see where to write next.
- **Concepts in no tree** (neither a whole nor a part) are listed apart, after the trees.

## The bank

| Area | What it does |
|------|--------------|
| **Header** | Where you are: *All cards* (or the deck and concept you're filtering by), a concept with the path down its tree (click a step to go up), or *Card map*. On the right, **Sync with Anki**. Obsidian's back and forward buttons retrace your steps between the list, concepts and card maps. |
| **Search bar** | Searches questions, answers and every field. **Filter** opens a source filter (each linked file, plus any plain-text source) and a note filter; the button shows how many are on. **New card** opens an empty card. |
| **Decks and concepts** (left) | *All cards* at the top shows the whole bank and clears the deck, concept and *Unanswered* filters. *Unanswered*, right below it, shows the cards that don't have an answer yet (it appears when there's at least one). Below it, two sections you can fold (the plugin remembers which are open). **Decks** lists every Anki deck your cards use, with sub-decks indented under their parent (`Finance::Banking` under *Finance*); click one to show its cards, sub-decks included. *No deck* lists the cards that aren't synced with Anki. The section only appears when some card has a deck. **Concepts** shows your concepts as [trees](#wholes-and-parts): each whole with its parts indented under it, biggest tree first, then *Not in a tree* with the rest. The number is how many cards ask about the concept. Click a name to see the concept [in its tree](#concept-trees), or the filter icon next to it to filter the list instead. *No concepts* lists the cards that don't link to any. |
| **Filters** | A deck and a concept filter combine (for example, the *Regulatory capital* cards in *Finance::Banking*), and they also combine with the search and the source and note filters. The active ones show as chips above the list, each with its own ×; a concept chip's name shows the concept in its tree. The numbers next to each deck and concept count the cards that the other filters leave, and the ones with none are dimmed. |
| **List** (middle) | The matching cards. **List** and **Map** at the top switch between rows and [a map](#the-list-as-a-map) of these cards under their concepts. As rows, the cards show as plain text. A card without an answer shows *No answer yet* in its place. **Compact** shows one line of question and one of answer; **Expanded** shows them in full, with the source, deck and note (each with its icon), the number of related cards, and **no id** when the card has no block id. A source that's a `[[link]]` opens its note when clicked, and the note's name opens the note at the card. Both show the card's Anki status (*Anki: new*, *Anki: changed*, *Synced with Anki*, *Anki: will be deleted*). The choice is remembered. Ctrl-click or Shift-click cards to [select several](#selecting-several-cards). |
| **Concept tree or card map** (middle) | Clicking a concept shows it [in its tree](#concept-trees) in place of the list, and **Map** in the editor shows [the card's map](#the-card-map). **Flashcard bank** in the header, a filter or a search brings the list back. |
| **Editor** (right) | Opens when you click a card, beside the list, a concept tree or a card map. |

In a narrow pane (or on a phone) the bank shows one panel at a time: opening a card replaces the list or the concept tree with the editor, and **Back** at its top brings you back where you left it, with the same search, filters and scroll position. A narrow pane has no card map. In a very narrow pane the decks and concepts become strips above the list.

The bank's three panels (decks and concepts, list, editor) sit side by side with a small gap between them, which goes away in a narrow pane. They use your theme's colors and accent color, in light and dark mode.

## Concept trees

Clicking a concept anywhere (in the left panel, a tree, an answer, the editor's concepts or a card map) shows it in its knowledge tree, in the middle column, as in the [picture above](#a-web-of-knowledge-emerges-from-your-cards). The editor stays open beside it.

- **The whole tree, drawn downward**: from the top of the tree the concept belongs to, each concept with the number of cards that ask about it, and its parts below it. The header shows the path from the top, each step clickable, and *part of* under the title goes one level up. A concept in no tree shows on its own.
- **Cards**: the concept you're on shows its cards; the arrow next to any other concept shows or hides its cards. Click a question to open the card in the editor (the tree stays, with the card marked); the **+** shows its answer, where linked concepts are clickable too. A card without an answer shows *No answer yet* with an **Answer it** link. When you open a card from elsewhere and click one of its concepts, the tree unfolds to show where the card is.
- **Gaps**: a part that no card asks about yet has 0 and an orange outline; when it's the concept you're on, the page names the cards that list it as a part. A dot next to a concept means one of its cards has no answer yet; click it to list them. A key above the tree explains both marks.
- **Open note** opens the concept's note (or **Create note**, if it doesn't exist yet).

## The list as a map

**Map**, at the top of the list, shows the listed cards under their concepts: the trees these cards make, then the concepts in no tree, then *No concept* with the cards that link none. It's drawn like a concept tree, but it only uses the cards in the list. So picking a source in **Filter** and switching to **Map** gives you the structure of what you took from that source, in the order you wrote its cards, and a deck or a search works the same way.

![A source's cards as a map: the tree they make, with one answer showing](images/source-map.png)

The arrows fold a concept's cards away, a question opens its card, and the **+** shows the answer. Concept names show the concept in its full tree. The bank remembers whether you last used **List** or **Map**.

## The card map

**Map**, at the top of the editor, shows the open card's map in the middle column. The card is on the left, its concepts in the middle, and the other cards that mention each concept on the right (up to eight per concept). A card sharing several concepts is drawn once with a line from each, so the cards that bridge concepts stand out. Related cards get ↔, or a dashed line when they share no concept.

![The card map: the open card, its concepts, and the other cards that address them](images/card-map.png)

Clicking a concept shows it in its tree; clicking a card opens it and centers the map on it. In a narrow column the map keeps its size and scrolls sideways.

## The editor

The editor has the question and answer at the top, and three sections below that you can fold away. Which ones are open is remembered. **Map**, next to the note's name at the top, shows [the card's map](#the-card-map).

- **Question / Answer**: single line each. Enter doesn't add line breaks (Ctrl/Cmd+Enter saves).
- **Source and deck**
  - **Source**: free text, or type part of a file name and pick it (↓ and Enter, or a click) to insert `[[file]]`. Tab keeps what you typed. Separate several sources with commas.
  - **Deck**: the Anki deck. Click the field to see the decks already in use; pick one with ↓/↑ and Enter (or a click), or type a new one. Tab keeps what you typed, so a card never gets a deck you didn't choose. Only cards with a deck are synced.
- **Connections**
  - **Concepts**: the concepts linked in the question and answer, updated as you type. Click one to see it in its tree; the note icon opens its note (or creates it, if it doesn't exist yet).
  - **Related**: the links in this card's own *Related* field (× removes one). Type in the search box to add a link. Links written on other cards to this one aren't listed here; they show in the card map.
  - Below them, how many other cards share these concepts: **Show** lists them, grouped by concept.
- **Advanced details**: the exact line that Save will write to the note, the note and line, the card's block id (or the one it will get on save), and its Anki status.
- **Open in note** opens the note at the card's line in a new tab.

### Creating cards

**New card** opens an empty form with two fields that say where the card goes:

- **Note**: defaults to the note of the card you had open, or the last note you added to. Click it to pick another; notes that already have cards are listed first.
- **Section**: **End of note**, or one of the note's headings, indented by level. A card added to a section goes at the end of that heading's own content, right before the next heading of any level. So picking a heading that has subheadings puts the card before the first subheading. The section you last used for each note is selected next time.

The card goes right after the last line of that section (or of the note). If that line belongs to a list, such as other cards, the new card joins the list; otherwise it's set off by a blank line. If the section disappeared from the note before you saved, nothing is written and the plugin asks you to pick another place.

New cards start with the *New card prefix* from the settings, the source and related fields (empty ones as `[Field:: ]`), the deck if you gave one, the card tag, and a fresh block id.

## Selecting several cards

In the list (the **List** layout, on desktop), Ctrl-click a card (Cmd-click on Mac) to select it, or to unselect it; Shift-click another to select every card in between. A plain click still opens a card in the editor, and clears the selection.

While cards are selected, a bar above the list says how many there are and how many have no block id. **Give ids** writes an id on each selected card that has none, the same as **Save** would, without changing anything else on their lines. If the card open in the editor has unsaved changes, it's left out so the edit isn't lost. **Clear** or Esc unselects.

## What the plugin writes, and when

The plugin only writes when you click **Save** or **Give ids** (or confirm a sync), and only these things:

1. **The edited card's line, rewritten in place.** Only the parts you changed are replaced; everything else on the line stays byte-for-byte the same, including indentation, other fields, tags, spacing and an id on its own line. A field the card doesn't have yet (for example the deck) is added after its last field, but only if you gave it a value.
2. **A block id**, when the card has none: 6 random lowercase letters and digits, checked against every `^id` already in that note.
3. **A block id on a related card**, when you link to a card that has none (the chip shows `+id`).
4. **Block ids on the cards you select**, when you click **Give ids** (see below): the same ids as Save, on the selected cards that have none. Nothing else on their lines changes.
5. **New cards**, appended to the end of a note.

The plugin never moves existing lines.

### Conflict protection

When the editor opens a card, it remembers the card's exact text. On save, the plugin finds the card again (by block id, or by line if it has none) and checks that the text is unchanged. If the line was edited in the note in the meantime, **nothing is written**: you get a notice and the editor reloads with the current text.

The bank refreshes on its own when you edit a note directly. An open card without unsaved changes reloads automatically.

### Undo

A save from the bank is a normal file write, so Ctrl/Cmd+Z inside the note doesn't undo it. Fix the card from the bank, or edit the line by hand.

## Anki sync

One-way sync, Obsidian → Anki, through the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on. Obsidian always wins: edits made to these notes inside Anki are overwritten by the next sync.

### Setup

1. In Anki: Tools → Add-ons → Get Add-ons…, code `2055492159`, then restart Anki.
2. In the plugin settings, under **Anki**, click **Connect**. That reads your Anki's note types so you can pick the type and the fields that get the question and the answer. The defaults are `Basic` / `Front` / `Back`; on Anki in another language they're named differently (e.g. `Básico` / `Anverso` / `Reverso`).
3. Anki must be open whenever you sync.

### Which cards sync

Only cards with a **deck**. Writing `[Deck:: Finance::Risk]` on a card, or filling the Deck field in the editor, is what opts it in. Use Anki's `::` for subdecks. Missing decks are created.

Each card shows its state in the bank:

| Status | Meaning |
|------|---------|
| `Anki: new` | Has a deck, not in Anki yet |
| `Synced with Anki` | In Anki and up to date |
| `Anki: changed` | Question, answer or deck changed since the last sync |
| `Anki: will be deleted` | Was synced, but its deck was cleared; the next sync deletes it from Anki |

### Syncing

Click **Sync with Anki** (the circular arrows at the top of the bank), or run **Flashcard Bank: Sync with Anki**. The plugin reads Anki and shows a summary before changing anything:

![The sync summary shown before anything changes in Anki](images/anki-sync.png)

- **Will be created**: new cards. Cards with a deck but no block id get one written into their note first, since the pairing needs it.
- **Will be updated**: content changed, deck changed (the note is moved to the new deck), or the card moved to another note. A card that keeps its block id and content when moved stays paired with the same Anki note and keeps its history.
- **Will be re-created**: synced cards whose Anki note was deleted by hand.
- **Will be deleted from Anki**: cards whose deck was cleared, or that were deleted from Obsidian. This also deletes their review history in Anki, so the button then reads **Sync and delete N**. Nothing outside this list is ever deleted.

Cards without an answer are synced too, with an empty back: the summary lists them under **No answer yet** so you can answer them first if you prefer. The **created** and **deleted** lists show every card, with its note; cards that are no longer in Obsidian are named by their question as it is in Anki.

Cancel and nothing happens. If everything is already in sync, you just get a notice.

When you confirm, the plugin reads Anki and your notes again before changing anything (deletions stay limited to the ones you confirmed). A notice shows the progress, and the sync button shows it's busy: only one sync runs at a time. If some cards fail, a window lists them with the reason (with a **Copy** button), and the details also go to `error.log`.

### What goes into Anki

- **Front:** the question. **Back:** the answer.
- **Text:** plain text, HTML-escaped. Wikilinks become their alias, or the note name if they have no alias.
- **Tags:** each note gets the plugin's tag (default `flashcard-bank`), and no other tags.

### Ringfencing

The plugin only updates or deletes an Anki note when **both** of these are true:

- It's in the plugin's own register of notes it created. That register is stored in the plugin's `data.json` as `ankiMap`: card `note.md#^id` → Anki note id.
- It still carries the plugin's tag in Anki.

The register follows your notes: renaming or moving a note, or a folder, updates it, so the cards stay paired with their Anki notes and keep their review history.

Everything else is never edited or deleted. That includes notes you made by hand, and notes from which you removed the tag; the latter are listed as *left untouched*. Notes that carry the tag but aren't in the register (for example after reinstalling the plugin) are only reported.

## Settings

| Setting | Default | Meaning |
|---------|---------|---------|
| Card tag | `#flashcard` | The tag that marks a list item as a card |
| Excluded folders | *(none)* | One folder per line; cards inside are ignored (e.g. your templates folder) |
| New card prefix | `- ` | Text before the question on new cards (e.g. `- [?] ` for a custom checkbox) |
| Split at a spaced hyphen | On | When a card has no ` – ` or ` — `, a spaced hyphen (` - `) splits question and answer. Turn it off if you write minus signs in plain text (`If x - 1 = 0, what is x?`) |
| **Field names** | | |
| Source | `Source` | Field for where the card comes from |
| Related | `Related` | Field for direct links to other cards |
| Deck | `Deck` | Field for the Anki deck (cards without it don't sync) |
| **Anki** | | |
| Connection address | `http://127.0.0.1:8765` | Where AnkiConnect listens |
| Note type, fields | `Basic`, `Front`, `Back` | Note type and the fields for question and answer. **Connect** lists the real ones |
| Anki tag | `flashcard-bank` | The ringfence tag. Changing it leaves notes with the old tag protected (untouched) |

Field names let the plugin work with cards you've already written in any language, such as `[Fuente:: …] [Conexiones:: …]`. Changing a field name doesn't rename anything in your notes. It only tells the plugin which field to read and write.

## Troubleshooting

If something goes wrong while the bank is open, the error is shown inside the tab and appended to `error.log` in the plugin folder, with the time and the full stack trace.

## How it works

| File | Role |
|------|------|
| `src/card.ts` | Pure card logic, with no Obsidian imports: finding cards in a note, splitting a line into question/answer/fields/tags/id, links in the text, rewriting only changed parts, ids, conflict-checked replacement, appending. |
| `src/store.ts` | The index of all cards (rebuilt on load, then per note when Obsidian reports a change). Also: concepts (a cached index of concept → cards, rebuilt after any change and when notes are created, renamed or deleted), related cards in both directions (with a cached reverse index), and save/create, which use `vault.process` so each write is atomic. |
| `src/tree.ts` | Knowledge trees from the cards' links, with no Obsidian imports: wholes and parts, which cards show under which concept, and the trees of the whole bank or of any set of cards. |
| `src/view.ts` | The bank tab: the decks and concepts panel, the card list (as rows or as a map), concept trees, the card map's page, the editor, and the state Obsidian's back and forward buttons retrace. |
| `src/map.ts` | The card map (SVG). |
| `src/sync.ts` | Anki sync logic, with no Obsidian imports: `planSync` works out what a sync would do from the cards, the register and Anki's state; `runSync` applies it, updating the register step by step. |
| `src/anki.ts` | AnkiConnect client, using Obsidian's `requestUrl` (no CORS setup needed). |
| `src/ankiui.ts` | The sync flow: checks, summary modal, id assignment, apply, result notice. |
| `src/suggest.ts` | The suggestion dropdown used by the editor inputs. |
| `src/main.ts` | Plugin entry: view, ribbon icon, commands, settings tab, change listeners. |

The index only reads notes whose metadata cache contains the card tag, so large vaults stay fast.

## Development

Requires Node.js 20 or later.

```bash
npm install
npm run dev         # rebuild main.js on every change
npm run build       # typecheck, then a production build of main.js
npm run lint        # ESLint with Obsidian's plugin rules
npm test            # unit tests (tests/card.test.ts, tests/tree.test.ts, and tests/sync.test.ts against an in-memory fake AnkiConnect)
npm test -- path/to/note.md   # also checks that every card in that note round-trips unchanged
```

Run `npm test` with a few of your own notes after changing the parser: every card in them must come back identical when rewritten without changes.

To release, bump the version (`npm version patch`, or `minor` / `major`) and push, then publish a release whose tag is the new version, either with `git push --follow-tags` or from the repository's Releases page. The release workflow builds the plugin and attaches `main.js`, `manifest.json` and `styles.css` to that release (or creates a draft release with them, if none exists yet). Include the version in the release name.

## About the development

I built Flashcard Bank with Claude Code, working through a careful, iterative process of discussion, implementation, testing, and refinement.

The ideas and vision behind the plugin are my own. Claude Code was instrumental in turning them into working software, but the project has been guided throughout by my own experience, needs, and decisions.

### Support

If you find this plugin useful or the ideas behind it interesting, [consider buying me a coffee](https://ko-fi.com/jcesguerram). I'd really appreciate it!

## License

[MIT](LICENSE) © 2026 Juan Carlos Esguerra
