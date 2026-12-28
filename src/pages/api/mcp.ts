import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { env } from "cloudflare:workers";
import { portfolioServer } from "../../lib/mcp";

// The only route that runs on the server. Every page is still built ahead of time.
export const prerender = false;

// Far above any real call to these tools.
const maxRequestBodySize = 16_384;

export const POST: APIRoute = async ({ request, site, url }) => {
  // Browsers on other sites have no reason to call this; clients that are not browsers send no Origin.
  const from = request.headers.get("origin");
  if (from && from !== url.origin) return new Response(null, { status: 403 });

  const visitor = request.headers.get("cf-connecting-ip") ?? "local";
  const { success } = await env.MCP_LIMIT.limit({ key: visitor });
  if (!success) return new Response(null, { status: 429, headers: { "Retry-After": "60" } });

  const [projects, jobs] = await Promise.all([getCollection("projects"), getCollection("experience")]);
  const server = portfolioServer({ projects, jobs, origin: (site ?? url).origin });
  // Stateless: a new server and transport for each request, with no session.
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, maxRequestBodySize });
  await server.connect(transport);
  return transport.handleRequest(request);
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { Allow: "POST" } });
