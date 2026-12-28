import assert from "node:assert/strict";
import { test } from "node:test";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { portfolioServer } from "../src/lib/mcp.ts";
import type { Job, Project } from "../src/lib/portfolio.ts";

const both = (text: string) => ({ en: `${text} en`, es: `${text} es` });
const project = (id: string, order: number): Project => ({
  id,
  data: {
    order, name: both(id), summary: both("summary"), role: both("role"), status: both("status"), lang: "Rust", type: "systems",
    tech: ["Rust"], links: [{ label: both("code"), url: "https://github.com/x" }], intro: both("intro"),
    points: [{ title: both("title"), text: both("text") }],
  },
});
const job = (company: string, start: string, end?: string): Job =>
  ({ data: { company: both(company), role: both("role"), start, end, points: [both("led **5,000** assets")] } });
const content = {
  projects: [project("second", 2), project("first", 1)],
  jobs: [job("old", "2024-01", "2024-05"), job("now", "2026-05")],
  origin: "https://example.com",
};

async function rpc(method: string, params: object = {}) {
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await portfolioServer(content).connect(transport);
  const response = await transport.handleRequest(new Request("https://example.com/api/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  }));
  return ((await response.json()) as { result: any }).result;
}
const call = async (name: string, args: object = {}) => {
  const result = await rpc("tools/call", { name, arguments: args });
  return { isError: result.isError === true, text: result.content[0].text as string };
};

test("every tool is marked as read-only", async () => {
  const { tools } = await rpc("tools/list");
  assert.deepEqual(tools.map((t: any) => t.name).sort(), ["get_experience", "get_profile", "get_project", "list_projects"]);
  assert.ok(tools.every((t: any) => t.annotations.readOnlyHint));
});

test("projects come in the site's order, in English unless another language is asked for", async () => {
  const en = JSON.parse((await call("list_projects")).text);
  assert.deepEqual(en.map((p: any) => p.name), ["first en", "second en"]);
  const es = JSON.parse((await call("list_projects", { lang: "es" })).text);
  assert.equal(es[0].summary, "summary es");
  assert.equal(es[0].page, "https://example.com/es/projects/first/");
});

test("a project includes its details and links", async () => {
  const p = JSON.parse((await call("get_project", { id: "first", lang: "es" })).text);
  assert.deepEqual(p.details, [{ title: "title es", text: "text es" }]);
  assert.deepEqual(p.links, [{ label: "code es", url: "https://github.com/x" }]);
});

test("an unknown project is an error that lists the valid ids", async () => {
  const { isError, text } = await call("get_project", { id: "nope" });
  assert.ok(isError);
  assert.match(text, /second, first/);
});

test("a language the site does not have is refused", async () => {
  assert.ok((await call("get_experience", { lang: "fr" })).isError);
});

test("jobs come newest first, without the highlighter marks", async () => {
  const jobs = JSON.parse((await call("get_experience")).text);
  assert.deepEqual(jobs.map((j: any) => [j.company, j.current]), [["now en", true], ["old en", false]]);
  assert.equal(jobs[0].work[0], "led 5,000 assets en");
});

test("the profile gives the contact details and calls courses courses", async () => {
  const p = JSON.parse((await call("get_profile", { lang: "es" })).text);
  assert.equal(p.contact.cv, "https://example.com/David-Galdamez-CV-es.pdf");
  assert.ok(p.coursesNotCertifications.length > 0);
});
