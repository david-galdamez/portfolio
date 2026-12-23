import assert from "node:assert/strict";
import { test } from "node:test";
import { type Doc, UnsupportedOperator, buildTree, parseFilter, run } from "../src/lib/query.ts";

const doc = (name: string, lang: string, type: string, tech: string[]): Doc => ({ slug: name.toLowerCase(), name, lang, type, tech });
const docs = [
  doc("Ceiba", "Rust", "systems", ["Rust", "Tokio"]),
  doc("Redil", "TypeScript", "product", ["Astro", "PostgreSQL"]),
  doc("Scout", "Rust", "systems", ["Rust", "sled"]),
  doc("Community", "TypeScript", "product", ["React"]),
  doc("Finance", "Go", "product", ["Go", "PostgreSQL"]),
];
const names = (filter: string) => run(docs, parseFilter(filter)).docs.map((d) => d.name);

test("an empty filter returns everything and reads every page", () => {
  const r = run(docs, parseFilter("  "));
  assert.equal(r.docs.length, 5);
  assert.equal(r.index, null);
  assert.deepEqual(r.visited, [0, 1, 2]);
});

test("equality on an indexed field reads only the matching leaves", () => {
  const r = run(docs, parseFilter('{"lang":"rust"}'));
  assert.deepEqual(r.docs.map((d) => d.name), ["Ceiba", "Scout"]);
  assert.equal(r.index, "lang");
  assert.deepEqual(r.visited, [0, 1]);
});

test("every match is inside a visited leaf", () => {
  for (const f of ['{"lang":"Go"}', '{"type":"product"}', '{"lang":{"$in":["Go","Rust"]}}', '{"lang":"Rust","tech":"sled"}']) {
    const r = run(docs, parseFilter(f));
    const seen = new Set(r.visited.flatMap((i) => r.tree.leaves[i]!.map((e) => e.doc.slug)));
    assert.ok(r.docs.length > 0 && r.docs.every((d) => seen.has(d.slug)), f);
  }
});

test("operators", () => {
  assert.deepEqual(names('{"tech":"PostgreSQL"}'), ["Redil", "Finance"]);
  assert.deepEqual(names('{"lang":{"$ne":"Rust"}}'), ["Redil", "Community", "Finance"]);
  assert.deepEqual(names('{"lang":{"$nin":["Rust","Go"]}}'), ["Redil", "Community"]);
  assert.deepEqual(names('{"$or":[{"lang":"Go"},{"tech":"sled"}]}'), ["Scout", "Finance"]);
  assert.deepEqual(names('{"$and":[{"lang":"Rust"},{"tech":"sled"}]}'), ["Scout"]);
  assert.deepEqual(names('{"lang":"COBOL"}'), []);
});

test("bad input is rejected", () => {
  assert.throws(() => parseFilter("{lang:"), SyntaxError);
  assert.throws(() => parseFilter("[1]"), SyntaxError);
  assert.throws(() => names('{"lang":{"$regex":"R"}}'), UnsupportedOperator);
  assert.throws(() => names('{"$nor":[]}'), UnsupportedOperator);
});

test("separators are the first key of each leaf after the first", () => {
  assert.deepEqual(buildTree(docs, null).separators, ["Finance", "Scout"]);
});

test("a value that does not exist still reads the leaf where it would be", () => {
  const r = run(docs, parseFilter('{"lang":"COBOL"}'));
  assert.equal(r.docs.length, 0);
  assert.deepEqual(r.visited, [0]);
});
