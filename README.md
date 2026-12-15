# Dub Aperture

Compare intended story information against dialogue, embedded text and subtitle events for each dubbed release to flag omissions and repetitions.

As a localization producer, you have three dubbed editions of a mystery. A handwritten address appears in every picture. One dub says it aloud, another needs a translated overlay and the third has both. Decide which cue requests to send to each language team.

## Check what each channel carries

A release-level comparison identifies required facts that depend on one channel even when several items repeat them. The Italian Address survives loss of its overlay through I1. Losing spoken coverage leaves the Mexican Address unsupported.

A release summary counts the required facts that would disappear if each channel failed.

![Dub Aperture offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `channelLoss` in Results. Read each column beginning with “without” as a separate channel removal. A new gap means all confirmed evidence comes from one channel. Check the named items before switching tracks.

Sort channelSummary by newlyMissing to prioritize replacement deliveries. Compare alreadyMissing with totalMissing before contacting the translator.

Unconfirmed evidence stays outside the simulation. The table cannot verify media playback or translation quality. The three removal estimates are independent. Simultaneous failures can uncover additional facts.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**A reviewer confirms the German address** — The reviewer confirms that D1 conveys the address. The German address leaves the worklist, while the German banner still needs translation and both Italian checks remain.

Choose **Compare examples** to load the second case and inspect `requests`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Use the evidence log to count individual items when an identifier contains a pipe. Confirm that each item conveys the intended meaning before removing an overlay.

## Input reference

- **`releases`** · Each unique release names the delivery version and carries a language label. The release field cannot contain a pipe or leading or trailing whitespace.
  
  Headers — `release`, `language`
- **`events`** · Each unique event describes one story fact in detail and lists excluded release identifiers in omit, separated by pipes. Leave omit blank when every release needs it.
  
  Headers — `event`, `detail`, `omit`
- **`evidence`** · Each unique item links an event and release to channel spoken, embedded or overlay. Set conveys to true only after a reviewer confirms the meaning in that edition.
  
  Headers — `item`, `event`, `release`, `channel`, `conveys`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `coverage` · 6 sample rows
- `requests` · 4 sample rows
- `evidenceLog` · 6 sample rows
- `channelLoss` · 6 sample rows
- `channelSummary` · 9 sample rows

First row of `channelLoss` from the included example

```json
{
  "release": "MX",
  "language": "Spanish",
  "event": "Address",
  "status": "Covered",
  "withoutSpoken": "New gap",
  "withoutEmbedded": "No change",
  "withoutOverlay": "No change",
  "essentialChannel": "spoken",
  "spokenItems": "M1",
  "embeddedItems": "",
  "overlayItems": "",
  "unconfirmed": "",
  "action": "Verify replacement before removing channel"
}
```

The producer checks coverage by edition and sends requests with supporting item identifiers to reviewers. Confirm an ambiguous spoken line and rerun before commissioning a replacement overlay.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv channelLoss
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace releases=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `dub-aperture --demo`. Remove it with `npm uninstall --global dub-aperture`.

## Method and limits

Expand every event across releases, up to 50,000 combinations. Group evidence by pair and count confirmed items. Separate missing coverage, single coverage, possible repetition and exclusions. Flag an extra overlay on excluded events. Preserve unconfirmed references for review.

A translation reviewer establishes equivalence. Repetition can be intentional, and this planning check cannot establish caption accessibility or exact timing.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
