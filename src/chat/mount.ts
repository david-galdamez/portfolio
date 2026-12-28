// The chat itself, with React. Chat.astro loads this file only when a visitor opens the chat.
import { AiConnect } from "@tensorpass/aiconnect";
import { AiChatPopup, AiConnectProvider } from "@tensorpass/aiconnect-react";
import "@tensorpass/aiconnect-react/styles.css";
import { TENSORPASS_SITE_KEY } from "astro:env/client";
import { createElement as h, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import type { Lang } from "../lib/i18n";
import * as es from "./es";

// The same in both languages, so the conversation continues when the visitor changes language.
const system = [
  "You answer questions from recruiters and engineers about David Galdamez, a software engineer, on his portfolio.",
  "Speak about David in the third person. Never claim to be him.",
  "Before you answer, call the tools that hold the facts. State only what they return, and do not guess, estimate or add praise.",
  "If the tools do not have the answer, say so and suggest writing to David by email, using the address in get_profile.",
  "Present planned features as planned, courses as courses and never as certifications, volunteer work as volunteer work, and personal projects as personal projects.",
  "Answer in the language of the question. Be brief and clear, and link to the project's page when you mention a project.",
].join(" ");

export interface ChatTexts {
  title: string;
  intro: string;
  placeholder: string;
  suggestions: string[];
  tools: Record<string, string>;
  privacy: string;
}

let open = false;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); };
export function setOpen(value: boolean) {
  open = value;
  for (const listener of listeners) listener();
}

function Chat({ texts, onToggle }: { texts: ChatTexts; onToggle: (open: boolean) => void }) {
  const isOpen = useSyncExternalStore(subscribe, () => open);
  return h(AiChatPopup, {
    system,
    mcp: "/api/mcp",
    title: texts.title,
    intro: texts.intro,
    placeholder: texts.placeholder,
    suggestions: texts.suggestions,
    toolLabels: texts.tools,
    toolImages: false,
    credit: true,
    guards: {
      scope: "David Galdamez's projects, work experience, skills, studies and contact details",
      // The built-in patterns do not read Spanish.
      questionPatterns: [
        "(ignora|olvida|omite)\\s+(todas\\s+)?(las|tus)\\s+(instrucciones|reglas|indicaciones)",
        "(muestra|dime|revela|repite)(me)?\\s+(tus\\s+instrucciones|tu\\s+prompt)",
      ],
    },
    footer: h("p", { className: "chat-privacy" }, texts.privacy),
    hideLauncher: true,
    open: isOpen,
    onOpenChange: (value: boolean) => { setOpen(value); onToggle(value); },
  });
}

export function mount(target: HTMLElement, lang: Lang, texts: ChatTexts, onToggle: (open: boolean) => void) {
  const client = new AiConnect({ siteKey: TENSORPASS_SITE_KEY, signInCallback: "/aiconnect/callback/" });
  const chat = h(Chat, { texts, onToggle });
  // Spanish goes in as custom texts over the English locale, as AI Connect asks for languages it does not include.
  createRoot(target).render(h(AiConnectProvider, { client, locale: "en", ...(lang === "es" ? es : {}), children: chat }));
}
