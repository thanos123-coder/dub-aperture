export const example = {
  releases: [
    {
      release: "MX",
      language: "Spanish",
    },
    {
      release: "DE",
      language: "German",
    },
    {
      release: "IT",
      language: "Italian",
    },
  ],
  events: [
    {
      event: "Address",
      detail: "The note gives the address as Pier 11.",
      omit: "",
    },
    {
      event: "Banner",
      detail: "The banner announces the last train.",
      omit: "IT",
    },
  ],
  evidence: [
    {
      item: "M1",
      event: "Address",
      release: "MX",
      channel: "spoken",
      conveys: true,
    },
    {
      item: "D1",
      event: "Address",
      release: "DE",
      channel: "embedded",
      conveys: false,
    },
    {
      item: "I1",
      event: "Address",
      release: "IT",
      channel: "spoken",
      conveys: true,
    },
    {
      item: "I2",
      event: "Address",
      release: "IT",
      channel: "overlay",
      conveys: true,
    },
    {
      item: "I3",
      event: "Banner",
      release: "IT",
      channel: "overlay",
      conveys: false,
    },
    {
      item: "M2",
      event: "Banner",
      release: "MX",
      channel: "embedded",
      conveys: true,
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function lookup(map, key, label) {
  check(map.has(key), "Unknown " + label + " " + key);
  return map.get(key);
}

function group(rows, key) {
  const out = new Map();
  for (const row of rows) {
    const k = key(row);
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(row);
  }
  return out;
}

function list(text) {
  if (!text.trim()) return [];
  const parts = text.split("|").map((x) => x.trim());
  check(parts.every(Boolean), "Empty item in pipe-separated list");
  return parts;
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

export function analyze(input) {
  const { releases, events, evidence } = input,
    versions = ids(releases, "release"),
    facts = ids(events, "event");
  ids(evidence, "item");
  check(releases.length > 0, "Specify at least one dubbed release");
  check(releases.length * events.length <= 50000, "Review no more than 50,000 event and release pairs");
  for (const v of releases) {
    fields(v, "language");
    check(v.release === v.release.trim(), "Release identifiers cannot contain leading or trailing spaces");
    check(!v.release.includes("|"), "Release identifiers cannot include pipes");
  }
  for (const item of evidence) {
    lookup(versions, item.release, "release");
    lookup(facts, item.event, "event");
    check(["spoken", "embedded", "overlay"].includes(item.channel), "Invalid channel for " + item.item);
  }
  const items = group(evidence, (r) => r.event);
  for (const [event, rows] of items)
    items.set(
      event,
      group(rows, (r) => r.release),
    );
  const channels = ["spoken", "embedded", "overlay"];
  const channelSummary = releases.flatMap(({ release }) =>
    channels.map((removedChannel) => ({
      release,
      removedChannel,
      required: 0,
      excluded: 0,
      alreadyMissing: 0,
      newlyMissing: 0,
      remainingCovered: 0,
      totalMissing: 0,
    })),
  );
  const byRelease = group(channelSummary, (r) => r.release);
  const coverage = [],
    requests = [],
    evidenceLog = [],
    channelLoss = [];
  for (const { event, detail, omit } of events) {
    fields({ detail }, "detail");
    const excluded = new Set(list(omit));
    for (const key of excluded) lookup(versions, key, "excluded release");
    for (const { release, language } of releases) {
      const evidenceRows = items.get(event)?.get(release) ?? [];
      const confirmed = evidenceRows.filter((r) => r.conveys),
        uncertain = evidenceRows.filter((r) => !r.conveys);
      const skip = excluded.has(release),
        extra = skip && evidenceRows.some((r) => r.channel === "overlay");
      const status = skip
        ? "Excluded"
        : !confirmed.length
          ? "Missing"
          : confirmed.length === 1
            ? "Covered"
            : "Possible repetition";
      for (const item of evidenceRows) evidenceLog.push({ ...item, language, status });
      const displayIds = (rows) =>
        rows.map((r) => (/[|"]/.test(r.item) ? JSON.stringify(r.item) : r.item)).join(" | ");
      const row = {
        release,
        language,
        event,
        detail,
        status,
        confirmed: confirmed.length,
        channels: confirmed.map((r) => r.channel).join(" | "),
        confirmedItems: displayIds(confirmed),
        unconfirmed: displayIds(uncertain),
        extraOverlay: extra,
      };
      coverage.push(row);
      const essential = [];
      function without(channel) {
        if (skip) return "Excluded";
        if (!confirmed.length) return "Already missing";
        const keep = confirmed.filter((r) => r.channel !== channel);
        if (!keep.length) {
          essential.push(channel);
          return "New gap";
        }
        return keep.length === confirmed.length ? "No change" : "Still covered";
      }
      const withoutSpoken = without("spoken"),
        withoutEmbedded = without("embedded"),
        withoutOverlay = without("overlay");
      for (const row of byRelease.get(release)) {
        if (skip) {
          row.excluded++;
          continue;
        }
        row.required++;
        if (!confirmed.length) row.alreadyMissing++;
        else if (row.removedChannel === essential[0]) row.newlyMissing++;
        else row.remainingCovered++;
        row.totalMissing = row.alreadyMissing + row.newlyMissing;
      }
      const itemsFor = (channel) => displayIds(confirmed.filter((r) => r.channel === channel));
      channelLoss.push({
        release,
        language,
        event,
        status,
        withoutSpoken,
        withoutEmbedded,
        withoutOverlay,
        essentialChannel: essential[0] ?? "",
        spokenItems: itemsFor("spoken"),
        embeddedItems: itemsFor("embedded"),
        overlayItems: itemsFor("overlay"),
        unconfirmed: row.unconfirmed,
        action: skip
          ? extra
            ? "Inspect excluded overlay"
            : "Outside scope"
          : !confirmed.length
            ? "Resolve original gap"
            : essential.length
              ? "Verify replacement before removing channel"
              : "Covered after any single loss",
      });
      const action = extra
        ? "Review excluded overlay"
        : skip
          ? ""
          : !confirmed.length
            ? uncertain.length
              ? "Verify meaning before requesting overlay"
              : "Request translation"
            : confirmed.length > 1
              ? "Check repetition"
              : uncertain.length
                ? "Review unconfirmed material"
                : "";
      if (action) requests.push({ ...row, action });
    }
  }
  return { coverage, requests, evidenceLog, channelLoss, channelSummary };
}
