# Dub Aperture

Creative production · Product report · Version 0.2.0 · 15 December 2026

**Compare intended story information against dialogue, embedded text and subtitle events for each dubbed release to flag omissions and repetitions.**

## Who would open it

As a localization producer, you have three dubbed editions of a mystery. A handwritten address appears in every picture. One dub says it aloud, another needs a translated overlay and the third has both. Decide which cue requests to send to each language team.

## Check what each channel carries

The release producer must decide which story facts would disappear if a translated overlay track were omitted or replaced. A single Covered status can mean that the dub speaks the fact, that the picture conveys it or that only an overlay carries it. Counting confirmed entries also treats two captions on one track as two pieces of evidence.

A release-level comparison identifies required facts that depend on one channel even when several items repeat them.

Select `channelLoss` in **Results**. Read each column beginning with “without” as a separate channel removal. A new gap means all confirmed evidence comes from one channel. Check the named items before switching tracks.

**Worked example** — The Italian Address survives loss of its overlay through I1. Losing spoken coverage leaves the Mexican Address unsupported.

## Research and comparison

* [Netflix on forced narrative subtitles](https://partnerhelp.netflixstudios.com/hc/en-us/articles/217558918-Understanding-Forced-Narrative-Subtitles) — On this service the forced narrative file and a selected full subtitle file play under different conditions. Story information carried only by the forced track deserves a check in other deliveries.

* [HandBrake subtitle documentation](https://handbrake.fr/docs/en/latest/advanced/subtitles.html) — HandBrake distinguishes subtitles rendered into the picture from separate passed-through tracks. An overlay can have different dependencies from text already visible in a picture.

HandBrake describes track handling. Dub Aperture has editorial judgments by event, release and channel, enough information to test channel loss without opening a media file.

## Design and verification for version 0.2

Add a release-specific dependency review. Simulate withholding each confirmed channel in turn and list the surviving evidence, any newly uncovered fact and the exact items to verify in the replacement delivery.

Index confirmed items by channel for each event and release. Evaluate independent single-channel losses as adjacent columns, grouping repeated items on one channel before testing coverage. Preserve exclusions, distinguish existing gaps from new ones and retain unconfirmed identifiers as questions. Each evidence item participates in a bounded number of checks.

**Check this case** — The Italian Address survives loss of its overlay through I1. Losing spoken coverage alone exposes the Mexican Address. If two confirmed overlays are the only evidence for a required fact, losing that channel exposes it even though the original row reports repetition. An excluded Banner creates no dependency.

This models evidence removal. It cannot infer a player’s behavior, the contents of a separate subtitle file or whether a translation communicates the intended meaning.

**Implementation limits** — Unconfirmed evidence stays outside the simulation. The table cannot verify media playback or translation quality.

## Follow-up review

A release summary counts the required facts that would disappear if each channel failed.

Sort channelSummary by newlyMissing to prioritize replacement deliveries. Compare alreadyMissing with totalMissing before contacting the translator.

**Regression case** — Two overlays carrying the same Italian fact create one new gap when removed. The excluded banner stays outside the required total.

The three removal estimates are independent. Simultaneous failures can uncover additional facts.

## Alternate example · A reviewer confirms the German address

The reviewer confirms that D1 conveys the address. The German address leaves the worklist, while the German banner still needs translation and both Italian checks remain.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `requests` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Use the evidence log to count individual items when an identifier contains a pipe. Confirm that each item conveys the intended meaning before removing an overlay.

## Why build a separate tool

A release-by-event matrix distinguishes information already spoken in each dub from overlays that are still needed.

Try that task with [SubtitleEdit/subtitleedit](https://github.com/SubtitleEdit/subtitleedit) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`forced subtitles stars:>=1000`](https://github.com/search?type=repositories&q=forced+subtitles+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`forced subtitles in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=forced+subtitles+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`releases`** — Each unique release names the delivery version and carries a language label. The release field cannot contain a pipe or leading or trailing whitespace.

* **`events`** — Each unique event describes one story fact in detail and lists excluded release identifiers in omit, separated by pipes. Leave omit blank when every release needs it.

* **`evidence`** — Each unique item links an event and release to channel spoken, embedded or overlay. Set conveys to true only after a reviewer confirms the meaning in that edition.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Expand every event across releases, up to 50,000 combinations. Group evidence by pair and count confirmed items. Separate missing coverage, single coverage, possible repetition and exclusions. Flag an extra overlay on excluded events. Preserve unconfirmed references for review.

## What to do with the result

The producer checks coverage by edition and sends requests with supporting item identifiers to reviewers. Confirm an ambiguous spoken line and rerun before commissioning a replacement overlay.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`releases`** — `release` (string), `language` (string)

* **`events`** — `event` (string), `detail` (string), `omit` (string)

* **`evidence`** — `item` (string), `event` (string), `release` (string), `channel` (string), `conveys` (boolean)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`coverage`** · 6 → 6 rows. `release`, `language`, `event`, `detail`, `status`, `confirmed`, `channels`, `confirmedItems`, `unconfirmed`, `extraOverlay`.

* **`requests`** · 4 → 3 rows. `release`, `language`, `event`, `detail`, `status`, `confirmed`, `channels`, `confirmedItems`, `unconfirmed`, `extraOverlay`, `action`.

* **`evidenceLog`** · 6 → 6 rows. `item`, `event`, `release`, `channel`, `conveys`, `language`, `status`.

* **`channelLoss`** · 6 → 6 rows. `release`, `language`, `event`, `status`, `withoutSpoken`, `withoutEmbedded`, `withoutOverlay`, `essentialChannel`, `spokenItems`, `embeddedItems`, `overlayItems`, `unconfirmed`, `action`.

* **`channelSummary`** · 9 → 9 rows. `release`, `removedChannel`, `required`, `excluded`, `alreadyMissing`, `newlyMissing`, `remainingCovered`, `totalMissing`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

A translation reviewer establishes equivalence. Repetition can be intentional, and this planning check cannot establish caption accessibility or exact timing.

## Acceptance cases

A confirmed spoken line alone covers a required event. A matching overlay adds a repetition flag. Two unconfirmed items still leave a gap. An excluded event never requests a translation.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Review a missing address, repetition and excluded overlay independently
* Two unconfirmed forms do not establish coverage
* Unknown exclusions are errors
* A pipe inside one item cannot create a third piece of evidence
* Loss is evaluated independently per release and channel
* Multiple overlays can share a single dependency
* Every simulated loss agrees with removing the complete channel
* A channel roll-up separates newly missing, previously missing and excluded facts
* Reject excessive exported text before serialization
* A padded release identifier cannot silently select a different item in a list

## Pilot before broader release

Compare one scene with a bilingual review log. Measure unnecessary cue requests and uncovered story facts per release.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
