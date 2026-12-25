/* mdb.d.ts — the typed bindings for this scope (`specs/site.md` §4.5).
 *
 * Written beside `mdb.js` by every producer and never authored (`L027`).
 * **Derived from the tree, the wires and `site.md`'s `reads:` alone, never
 * from the run set**, so `mdb site init`, `mdb site build` and `mdb site show
 * --types` write the same bytes for one tree — a binding is a fact of the
 * graph, not of what has run. With `reads:`, only the listed endpoints.
 *
 * Never loaded by a page. An editor that checks JavaScript reads it through
 * one line at the top of `index.html`'s module:
 *
 *     /// <reference path="mdb.d.ts" />
 *
 * Then a misspelled endpoint, or `table()` on a `Json`, is a red squiggle
 * where the page is written rather than an absence at render time.
 */

// scope ""
// Only the endpoints site.md lists in `reads:`; the SDK refuses the rest (§4.2).

// ── the endpoints (§3.1) ─────────────────────────────────────────────────
//
// Every endpoint of this level, in scope order, split by what its port
// carries. `never` where the scope has none of a kind: nothing is assignable
// to it, so the reader that takes it rejects every endpoint, which is the
// truth about a scope with no `Table` in it.

/** The `Table` sources of this scope. */
type MdbTableEndpoint =
  | "ingest.data";      // → featurize.raw

/** The `Json` sources of this scope. */
type MdbJsonEndpoint =
  | "evaluate.metrics"; // → report.metrics, @out.metrics

/** The `Bytes` sources of this scope. */
type MdbBytesEndpoint =
  | "report.dashboard"; // → @out.dashboard

/** The params of this scope's block: `value()` reads them inline. */
type MdbParamEndpoint = never;

/** Sources naming a port the tree does not declare (`L200`/`L201`): named so
 *  `entry()` reaches them, and in no reader's union. */
type MdbUndeclaredEndpoint = never;

/** Every endpoint `site.md` lists in `reads:`, in scope order. */
type MdbEndpoint =
  | MdbTableEndpoint
  | MdbJsonEndpoint
  | MdbBytesEndpoint
  | MdbParamEndpoint
  | MdbUndeclaredEndpoint;

// ── what the files hold (§3.3–§3.7) ──────────────────────────────────────

type MdbWireType = "Table" | "Json" | "Bytes";

/** `export.md` §6's five causes; `latest.json` carries one, never a blank. */
type MdbAbsence = "never ran" | "not in run" | "gc" | "too-large" | "withheld";

/** `data/manifest.json` (§3.3). `workflow` is `null` at the project scope. */
interface MdbManifest {
  format: 1;
  workflow: string | null;
  scope: string;
  title?: string;
  reads: string[] | null;
  runs: string[];
  asOf: string | null;
  live: boolean;
  carried: { endpoints: number };
  /** The chart module's path, or `null` for a site with no chart spec (§4.7). */
  chart: string | null;
}

/** One block of `data/tree.json` (§3.4): its ports, and its params by dtype. */
interface MdbBlock {
  kind: "leaf" | "composite";
  execution: "transform" | "io" | null;
  ports: { in: Record<string, MdbWireType>; out: Record<string, MdbWireType> };
  params: Record<string, "string" | "int" | "float" | "bool">;
}

/** `data/tree.json` (§3.4). `edges` holds each fence's lines verbatim. */
interface MdbTree {
  scope: string;
  blocks: Record<string, MdbBlock>;
  edges: Record<string, string[]>;
}

/** One line of `data/sites.json` (§3.5) — derived from the folders. */
interface MdbSite {
  path: string;
  title: string;
}

/** One entry of `data/latest.json` (§3.6): what the endpoint carries, where
 *  it came from, and — when it did not travel — which cause says why. */
interface MdbEntry {
  type: MdbWireType | "Param";
  feeds: string[];
  producer?: string;
  /** A param's value, inline. */
  value?: unknown;
  /** A bound `@in`: the binding the selected run supplied. */
  binding?: string;
  object?: string;
  /** The producing row's execution class — which provenance shape follows. */
  execution?: "transform" | "io";
  how?: "outputs" | "result entry";
  /** A `transform`'s provenance: the result key and the sources behind it
   *  (`store.md` §5.1). `components` is absent once gc took the entry. */
  outputKey?: string;
  components?: Record<string, string>;
  /** An `io` block's provenance: no recipe exists, so it is the event
   *  (decision `lifecycle-3`). */
  attempt?: number;
  at?: string;
  bytes?: number;
  href?: string;
  /** A carried `Table`'s `{columns, rows}` form, under the ceiling (§3.8). */
  json?: string;
  absent?: MdbAbsence;
  reason?: string;
}

/** Which run answered one workflow's endpoints (§3.6, decision
 *  `lifecycle-1`). `run` is `null` when no run of it could answer. */
interface MdbResolved {
  run: string | null;
  recordedAt: string | null;
  status: string | null;
}

/** `data/latest.json` (§3.6) — one entry per endpoint, in scope order.
 *
 *  **One run answers a workflow's whole share of the file** (decision
 *  `lifecycle-1`): the run is in `resolved`, keyed by the workflow prefix the
 *  endpoints carry — `""` at a workflow scope — and never on an entry, so a
 *  page cannot compose a state that never existed. `{}` under `--no-values`. */
interface MdbLatest {
  format: 1;
  scope: string;
  resolved: Record<string, MdbResolved>;
  endpoints: Record<MdbEndpoint, MdbEntry>;
}

/** One line of `data/runs/index.json` (§3.7), newest first. `metrics` maps a
 *  relative block name to its last value per metric name. */
interface MdbRunLine {
  run: string;
  workflow?: string;
  status: string;
  counts?: { finished: number; cache_hit: number; failed: number; skipped: number };
  started?: string;
  duration_ms?: number;
  first_failure?: string | null;
  note?: string;
  metrics: Record<string, Record<string, number>>;
}

/** `data/runs/<id>/record.json` (§3.7), projected to this scope. The fields
 *  the projection pins; the rest of `run-records.md` §2 rides along. */
interface MdbRecord {
  run: string;
  scope: string;
  status: string;
  blocks: Array<{
    block: string;
    status: string;
    /** Per-run hrefs (§3.7): a `Table`'s `.arrow` file relative to *this*
     *  file, or the absence its producer's reach explains — `not latest` from
     *  an export, `gc` from a store that lost the object. */
    outputs?: Record<string, MdbReference>;
    [key: string]: unknown;
  }>;
  /** The object key of each bound `@in` port (`run-records.md` §2). */
  input_objects?: Record<string, string>;
  /** Their hrefs, beside rather than inside (§3.7) — written at a workflow
   *  root and the project scope, and nowhere below one. */
  input_hrefs?: Record<string, MdbReference>;
  params?: Record<string, unknown>;
  first_failure: string | null;
  [key: string]: unknown;
}

/** One object a record names, in the one shape both halves of §3.7 take. */
interface MdbReference {
  object?: string;
  bytes?: number;
  href?: string;
  absent?: "gc" | "withheld";
  reason?: string;
}

/** A **curated** value: one meant to be committed and reviewed rather than to
 *  disappear with the cache (§4.4.1, §4.4.3, decision 306). The host writes it
 *  under the workflow's `data/` or as one entry of a declared `files` dataset,
 *  and a human confirms which on the Run screen — the page proposes the name
 *  and never the destination.
 *
 *  A bare `ArrayBuffer` is the ephemeral spelling and stays the default: a
 *  host MUST default to ephemeral, so nothing reaches the tree unless a page
 *  says `durable`. */
interface MdbDurable {
  bytes: ArrayBuffer;
  /** The file's own name at the destination — `specs/datasets.md` §2.1's
   *  `files_path` grammar: no leading or trailing `/`, no empty segment, no
   *  `.` or `..` segment, no `\` separator, no control character. */
  name: string;
  durable: true;
}

/** The one option `value`, `table` and `bytes` take (§4.2.1): read a specific
 *  run rather than the resolver's answer over the whole run set. */
interface MdbAt {
  /** A run id from `runs()`, or from the `mdb:change` a dispatch was answered
   *  with. Absent: `latest.json` answers. */
  run?: string;
}

/** A `Table` as a page reads it (§3.8). */
interface MdbTableValue {
  columns: string[];
  rows: unknown[][];
}

// ── the SDK, typed per endpoint (§4.2) ───────────────────────────────────

/** A drawn chart's handle (§4.7): how a site's own code reaches its params. */
interface MdbChart {
  /** Sets a variable param the spec declares at its top level, and redraws. */
  set(name: string, value: unknown): Promise<void>;
  /** Calls back each time that variable param's value changes. */
  on(name: string, callback: (value: unknown) => void): void;
}

/** `export.md` §3.2's seam. `auto` is resolved before it reaches here. */
type MdbRenderer = "table" | "json" | "html" | "image" | "text";

/** `block-md.md` §3's closed shaping vocabulary, applied at render time. */
interface MdbDisplay {
  columns?: string[];
  /** A column name, `-`-prefixed for descending — the table's *initial*
   *  order; a reader may sort it by any header (decision 292). */
  sort?: string;
  limit?: number;
}

interface Mdb {
  /** MUST be awaited before any other call. */
  ready(): Promise<{ manifest: MdbManifest; tree: MdbTree; sites: MdbSite[] }>;
  /** Provenance, size and absence, without a fetch. Any endpoint. */
  entry(endpoint: MdbEndpoint): MdbEntry;
  /** Which run answered this endpoint's workflow (§3.6), without a fetch.
   *  One run answers a workflow's endpoints, so it is not on the entry. */
  resolved(endpoint: MdbEndpoint): MdbResolved;
  /** A parsed `Json`, one field of it (§3.1), or a param's value. Throws on an
   *  absent entry, and on a field the value doesn't have. */
  value(name: MdbJsonEndpoint | `${MdbJsonEndpoint}.${string}` | MdbParamEndpoint, at?: MdbAt): Promise<unknown>;
  /** A `Table`'s `{columns, rows}` form. Throws on an absent entry. */
  table(endpoint: MdbTableEndpoint, at?: MdbAt): Promise<MdbTableValue>;
  /** The octets behind any endpoint. Throws on an absent entry. */
  bytes(endpoint: MdbEndpoint, at?: MdbAt): Promise<{ type: MdbWireType; bytes: ArrayBuffer; href: string }>;
  runs(): Promise<MdbRunLine[]>;
  run(id: string): Promise<MdbRecord>;
  /** One block's metric across the run set, newest first; `at` is the run's
   *  `started`, the only timestamp `runs/index.json` carries (§3.7). */
  metrics(block: string, name: string): Promise<Array<{ run: string; at?: string; value: number }>>;
  sites(): MdbSite[];
  /** An `Error` — an absence, or a name `reads:` does not list — is drawn as
   *  the absence block, and needs no renderer. */
  render(el: Element, value: Error): void;
  render(el: Element, value: unknown, options: { renderer: MdbRenderer; display?: MdbDisplay }): void;
  /** Fires only under `mdb ui`; inert in an export (§4.4). `requested` is
   *  present on a run this frame asked for (decision 302). */
  on(
    event: "change",
    callback: (message: { type: "mdb:change"; run?: string; requested?: true }) => void,
  ): void;
  /** Asks the host for a run, in the preset's own vocabulary (§4.4, decisions
   *  290/302). The host opens its Run screen and a **human** confirms, so the
   *  promise resolves with the run they confirmed or with the reason it never
   *  became one — closing the screen is a normal outcome, not an error. An
   *  `in` value may carry bytes: an `ArrayBuffer` is **ephemeral** and goes to
   *  host scratch (§4.4.1), while [`MdbDurable`] is **curated** and the host
   *  writes it where a human confirms (§4.4.3). An export throws (§4.4). */
  dispatch(request?: {
    preset?: string;
    bindings?: {
      in?: Record<string, string | ArrayBuffer | MdbDurable>;
      params?: Record<string, unknown>;
      config?: Record<string, unknown>;
    };
  }): Promise<{ run: string | null; declined: string | null }>;
  /** Draws every `data-value` and `data-prov` element below `root` — `document`
   *  when omitted (§4.2.2). The markup is the declaration: `data-value` names
   *  the endpoint or a field, `data-renderer` is `auto` when absent, resolved
   *  against the endpoint's declared type, `data-display` is one JSON object.
   *  `data-chart` names a chart's spec file (§4.7). Called and never
   *  automatic: a live page redraws in its `mdb.on("change", …)` handler by
   *  awaiting `mdb.ready()` and then `mdb.bind()`. */
  bind(root?: ParentNode): Promise<void>;
  /** Draws the Vega-Lite spec at `path`, relative to `index.html`, into `el`,
   *  or replaces the rows of the chart already there (§4.7). Each endpoint the
   *  spec names is read as `table()` or `value()` reads it; what keeps the
   *  chart from drawing is stated in `el`. */
  chart(el: Element, path: string, options?: { run?: string }): Promise<MdbChart>;
  /** One endpoint's provenance sentence, or which of the four causes says why
   *  its value is not here (§4.2.2). No fetch — it reads `latest.json`. */
  provenance(endpoint: MdbEndpoint): string;
  fmtBytes(n: number): string;
  readonly manifest: MdbManifest;
  readonly tree: MdbTree;
  readonly latest: MdbLatest;
}

declare const mdb: Mdb;
