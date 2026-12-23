// A small, in-memory version of how Ceiba plans and runs a query.

export type Doc = { slug: string; name: string; lang: string; type: string; tech: string[] };
export type Filter = Record<string, unknown>;
export type Leaf = { key: string; doc: Doc }[];
export type Tree = { separators: string[]; leaves: Leaf[] };
export type Result = {
  docs: Doc[];
  /** Index used, or null when every page was read. */
  index: "lang" | "type" | null;
  tree: Tree;
  /** Positions of the leaves that were read. */
  visited: number[];
};

export class UnsupportedOperator extends Error {
  readonly op: string;
  constructor(op: string) {
    super(`Unsupported operator: ${op}`);
    this.op = op;
  }
}

const LEAF_SIZE = 2;
const isObject = (v: unknown): v is Filter => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export function parseFilter(text: string): Filter {
  const value: unknown = JSON.parse(text.trim() || "{}");
  if (!isObject(value)) throw new SyntaxError("A filter must be an object");
  return value;
}

/** Text is compared without case, which is friendlier here than Ceiba's exact match. */
function equals(field: unknown, wanted: unknown): boolean {
  const norm = (v: unknown) => (typeof v === "string" ? v.toLowerCase() : v);
  return (Array.isArray(field) ? field : [field]).some((v) => norm(v) === norm(wanted));
}

function matchesCondition(field: unknown, condition: unknown): boolean {
  if (!isObject(condition)) return equals(field, condition);
  return Object.entries(condition)
    .map(([op, arg]) => {
      switch (op) {
        case "$eq": return equals(field, arg);
        case "$ne": return !equals(field, arg);
        case "$in": return list(arg).some((v) => equals(field, v));
        case "$nin": return !list(arg).some((v) => equals(field, v));
        default: throw new UnsupportedOperator(op);
      }
    })
    .every(Boolean);
}

export function matches(doc: Doc, filter: Filter): boolean {
  return Object.entries(filter)
    .map(([key, value]) => {
      if (key === "$and") return list(value).map((f) => matches(doc, f as Filter)).every(Boolean);
      if (key === "$or") return list(value).map((f) => matches(doc, f as Filter)).some(Boolean);
      if (key.startsWith("$")) throw new UnsupportedOperator(key);
      return matchesCondition((doc as Record<string, unknown>)[key], value);
    })
    .every(Boolean);
}

export function buildTree(docs: Doc[], field: "lang" | "type" | null): Tree {
  const entries = docs
    .map((doc) => ({ key: field ? doc[field] : doc.name, doc }))
    .sort((a, b) => a.key.localeCompare(b.key, "en") || a.doc.name.localeCompare(b.doc.name, "en"));
  const leaves: Leaf[] = [];
  for (let i = 0; i < entries.length; i += LEAF_SIZE) leaves.push(entries.slice(i, i + LEAF_SIZE));
  return { separators: leaves.slice(1).map((leaf) => leaf[0]!.key), leaves };
}

/** Values an index can look up directly, or null when it cannot help. */
function lookupValues(condition: unknown): string[] | null {
  const values = isObject(condition)
    ? "$eq" in condition ? [condition.$eq] : "$in" in condition ? list(condition.$in) : null
    : [condition];
  return values?.every((v) => typeof v === "string") ? (values as string[]) : null;
}

/** Leaves holding a key. When there are none, the leaf where it would be: that one is still read. */
function leavesFor(tree: Tree, value: string): number[] {
  const holding = tree.leaves.flatMap((leaf, i) => (leaf.some((entry) => equals(entry.key, value)) ? [i] : []));
  if (holding.length > 0) return holding;
  return [tree.separators.filter((key) => key.localeCompare(value, "en", { sensitivity: "base" }) <= 0).length];
}

export function run(docs: Doc[], filter: Filter): Result {
  const found = docs.filter((doc) => matches(doc, filter));
  for (const index of ["lang", "type"] as const) {
    const values = index in filter ? lookupValues(filter[index]) : null;
    if (!values) continue;
    const tree = buildTree(docs, index);
    const visited = tree.leaves.map((_, i) => i).filter((i) => values.some((v) => leavesFor(tree, v).includes(i)));
    return { docs: found, index, tree, visited };
  }
  const tree = buildTree(docs, null);
  return { docs: found, index: null, tree, visited: tree.leaves.map((_, i) => i) };
}
