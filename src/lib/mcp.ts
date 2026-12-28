import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { langs, ui } from "./i18n.ts";
import { type Job, type Project, getExperience, getProfile, getProject, listProjects } from "./portfolio.ts";

export interface Content { projects: Project[]; jobs: Job[]; origin: string }

const json = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value) }] });
const readOnly = { readOnlyHint: true, openWorldHint: false };
const lang = z.enum(langs).default("en").describe("Language of the texts: es if the visitor writes in Spanish, otherwise en.");

// The portfolio's public content as read-only MCP tools.
export function portfolioServer({ projects, jobs, origin }: Content) {
  const server = new McpServer({ name: "david-galdamez-portfolio", version: "1.0.0" });

  server.registerTool("list_projects", {
    title: "List projects",
    description: "Lists David's projects with a summary, his role, their status, technologies and page. Use it to find or compare projects.",
    inputSchema: { lang },
    annotations: readOnly,
  }, (args) => json(listProjects(projects, args.lang, origin)));

  server.registerTool("get_project", {
    title: "Get a project",
    description: "Gives the details and links of one project: what it does, how it works and what is still planned.",
    inputSchema: { id: z.string().max(60).describe("The project's id, as list_projects gives it."), lang },
    annotations: readOnly,
  }, (args) => {
    const project = getProject(projects, args.id, args.lang, origin);
    if (project) return json(project);
    const known = projects.map((p) => p.id).join(", ");
    return { isError: true, content: [{ type: "text", text: `No project has that id. The ids are: ${known}.` }] };
  });

  server.registerTool("get_experience", {
    title: "Get work experience",
    description: "Lists David's jobs, internships and volunteer work, newest first, with dates as YYYY-MM.",
    inputSchema: { lang },
    annotations: readOnly,
  }, (args) => json(getExperience(jobs, args.lang)));

  server.registerTool("get_profile", {
    title: "Get profile",
    description: "Gives David's introduction, studies, spoken languages, skills, courses and contact details.",
    inputSchema: { lang },
    annotations: readOnly,
  }, (args) => json(getProfile(ui[args.lang], args.lang, origin)));

  return server;
}
