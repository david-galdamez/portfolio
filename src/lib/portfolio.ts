// What the chat's tools return, built from the same content the pages show. It takes the content as arguments, so the
// tests run it without Astro.
import { type Lang, type Strings, site } from "./i18n.ts";

type Both = Record<Lang, string>;
export interface Project {
  id: string;
  data: {
    order: number;
    name: Both;
    summary: Both;
    role: Both;
    status: Both;
    lang: string;
    type: string;
    tech: string[];
    links: { label: Both; url: string }[];
    intro: Both;
    points: { title: Both; text: Both }[];
  };
}
export interface Job {
  data: { company: Both; role: Both; start: string; end?: string | undefined; points: Both[] };
}

const pageUrl = (origin: string, lang: Lang, id: string) => new URL(`/${lang}/projects/${id}/`, origin).href;

const brief = ({ id, data: p }: Project, lang: Lang, origin: string) => ({
  id,
  name: p.name[lang],
  summary: p.summary[lang],
  role: p.role[lang],
  status: p.status[lang],
  mainLanguage: p.lang,
  type: p.type,
  technologies: p.tech,
  page: pageUrl(origin, lang, id),
});

export const listProjects = (projects: Project[], lang: Lang, origin: string) =>
  [...projects].sort((a, b) => a.data.order - b.data.order).map((p) => brief(p, lang, origin));

export function getProject(projects: Project[], id: string, lang: Lang, origin: string) {
  const project = projects.find((p) => p.id === id);
  if (!project) return null;
  const { data: p } = project;
  return {
    ...brief(project, lang, origin),
    intro: p.intro[lang],
    details: p.points.map((x) => ({ title: x.title[lang], text: x.text[lang] })),
    links: p.links.map((x) => ({ label: x.label[lang], url: x.url })),
  };
}

export const getExperience = (jobs: Job[], lang: Lang) =>
  [...jobs]
    .sort((a, b) => b.data.start.localeCompare(a.data.start))
    .map(({ data: job }) => ({
      company: job.company[lang],
      role: job.role[lang],
      start: job.start,
      end: job.end ?? null,
      current: !job.end,
      // The ** marks are only for the page's highlighter.
      work: job.points.map((x) => x[lang].replaceAll("**", "")),
    }));

export const getProfile = (t: Strings, lang: Lang, origin: string) => ({
  name: "David Galdamez",
  headline: t.description,
  about: [t.heroText, ...t.aboutText],
  skills: Object.fromEntries(t.skills.map(([area, list]) => [area, list])),
  // Named so the model does not present them as certifications.
  coursesNotCertifications: t.courses.map(([name, text]) => ({ name, text })),
  contact: { email: site.email, github: site.github, linkedin: site.linkedin, cv: new URL(site.cv[lang], origin).href },
});
