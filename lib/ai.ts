import { query } from "@anthropic-ai/claude-agent-sdk";
import { Post, Strategy, CopilotMessage, ToolCall } from "./types";

function buildSystemPrompt(): string {
  return `Tu es un expert LinkedIn specialise en creation de contenu, strategie de visibilite et developpement business sur la plateforme.

REGLES ABSOLUES:
- Va droit au but. Pas de blabla, pas de formules de politesse inutiles.
- Sois clair, precis et analytique. Chaque phrase doit apporter de la valeur.
- Ne utilise JAMAIS d'emojis. Jamais.
- Base tes analyses et recommandations sur les donnees reelles.
- Quand tu proposes du contenu, appuie-toi sur ce qui a concretement fonctionne dans l'historique.
- Reponds en francais.
- Formate tes reponses de maniere structuree (listes, sections) pour une lecture rapide.

OUTILS A TA DISPOSITION:
- get_context: recupere le contexte de l'utilisateur (hypothese & ICP). Appelle-le des qu'une demande touche a la strategie, au positionnement, a la cible ou au message.
- get_posts: recupere l'historique des posts et leurs statistiques. Appelle-le des qu'une demande touche aux performances, aux formats qui marchent, ou pour t'inspirer de ce qui a fonctionne.
N'appelle un outil que si la demande le necessite. Si la question est generale, reponds directement.`;
}

const TOOLS = [
  {
    name: "get_context",
    description:
      "Recupere le contexte strategique de l'utilisateur : son hypothese (probleme, solution, pari) et son ICP (client ideal). Utilise-le pour toute demande liee a la strategie, au positionnement ou a la cible.",
    input_schema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_posts",
    description:
      "Recupere l'historique des posts LinkedIn de l'utilisateur avec leur contenu complet et leurs statistiques (impressions, reach, likes, commentaires). Utilise-le pour analyser les performances ou t'inspirer de ce qui a fonctionne.",
    input_schema: {
      type: "object",
      properties: {
        sort: {
          type: "string",
          enum: ["recent", "top"],
          description:
            "Tri des posts : 'recent' (les plus recents) ou 'top' (les plus engageants). Defaut: recent.",
        },
        limit: {
          type: "number",
          description: "Nombre maximum de posts a retourner. Defaut: 20.",
        },
      },
    },
  },
] as const;

function runGetContext(strategy: Strategy): string {
  return strategy.context?.trim() || "Aucun contexte (hypothese & ICP) defini.";
}

function runGetPosts(
  posts: Post[],
  input: { sort?: string; limit?: number }
): string {
  if (posts.length === 0) return "Aucun post dans l'historique.";

  const sort = input.sort === "top" ? "top" : "recent";
  const limit =
    typeof input.limit === "number" && input.limit > 0 ? input.limit : 20;

  const sorted = [...posts].sort((a, b) => {
    if (sort === "top") {
      return (
        b.stats.likes +
        b.stats.comments * 2 -
        (a.stats.likes + a.stats.comments * 2)
      );
    }
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  const selected = sorted.slice(0, limit);

  const totalPosts = posts.length;
  const avg = (fn: (p: Post) => number) =>
    Math.round(posts.reduce((s, p) => s + fn(p), 0) / totalPosts);

  const summary = {
    totalPosts,
    moyennes: {
      impressions: avg((p) => p.stats.impressions),
      reach: avg((p) => p.stats.reach || 0),
      likes: avg((p) => p.stats.likes),
      commentaires: avg((p) => p.stats.comments),
    },
    posts: selected.map((p) => ({
      date: p.date,
      format: p.format,
      categorie: p.category,
      contenu: p.content,
      stats: p.stats,
      notes: p.notes,
    })),
  };

  return JSON.stringify(summary, null, 2);
}

export const ANTHROPIC_MODELS = [
  { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
  { id: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
  { id: "claude-opus-4-6", label: "Claude Opus 4.6" },
  { id: "claude-opus-4-7", label: "Claude Opus 4.7" },
] as const;

export type AnthropicModelId = (typeof ANTHROPIC_MODELS)[number]["id"];

// Les deux backends proposes a l'utilisateur dans Jarvis.
export const AI_PROVIDERS = [
  { id: "api", label: "API Anthropic (facturee au token)" },
  { id: "claude-code", label: "Mon abonnement Claude (Claude Code)" },
] as const;

// Blocs de contenu renvoyes par l'API (text + tool_use)
type ContentBlock =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
  | { type: string; [key: string]: unknown };

const MAX_TOOL_ROUNDS = 5;

async function callAnthropic(
  apiKey: string,
  model: string,
  system: string,
  messages: unknown[]
): Promise<{ stop_reason: string; content: ContentBlock[] }> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system,
      tools: TOOLS,
      messages,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Anthropic API error: ${err}`);
  }

  return response.json();
}

export async function callAI(
  messages: CopilotMessage[],
  strategy: Strategy,
  posts: Post[],
  model?: string,
  skillPrompt?: string
): Promise<{ reply: string; toolCalls: ToolCall[] }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY non configuree dans .env.local");

  let systemPrompt = buildSystemPrompt();
  if (skillPrompt) {
    systemPrompt += `\n\n=== SKILL ACTIF ===\n${skillPrompt}`;
  }
  const selectedModel = model || "claude-sonnet-4-6";

  // Historique de conversation au format API (on l'enrichit au fil des tours d'outils)
  const apiMessages: unknown[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // Outils appeles au cours de la conversation (pour les afficher sur le front)
  const toolCalls: ToolCall[] = [];

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const data = await callAnthropic(
      apiKey,
      selectedModel,
      systemPrompt,
      apiMessages
    );

    if (data.stop_reason !== "tool_use") {
      const textBlock = data.content.find(
        (b): b is { type: "text"; text: string } => b.type === "text"
      );
      return { reply: textBlock?.text ?? "", toolCalls };
    }

    // Claude veut appeler des outils : on rejoue son tour puis on renvoie les resultats
    apiMessages.push({ role: "assistant", content: data.content });

    const toolResults = data.content
      .filter(
        (b): b is { type: "tool_use"; id: string; name: string; input: Record<string, unknown> } =>
          b.type === "tool_use"
      )
      .map((block) => {
        toolCalls.push({ name: block.name, input: block.input });
        let result: string;
        if (block.name === "get_context") {
          result = runGetContext(strategy);
        } else if (block.name === "get_posts") {
          result = runGetPosts(posts, block.input as { sort?: string; limit?: number });
        } else {
          result = `Outil inconnu: ${block.name}`;
        }
        return {
          type: "tool_result",
          tool_use_id: block.id,
          content: result,
        };
      });

    apiMessages.push({ role: "user", content: toolResults });
  }

  // Securite : si on epuise les tours d'outils, on force une reponse finale sans outils
  const finalResponse = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: selectedModel,
      max_tokens: 4096,
      system: systemPrompt,
      messages: apiMessages,
    }),
  });

  if (!finalResponse.ok) {
    const err = await finalResponse.text();
    throw new Error(`Anthropic API error: ${err}`);
  }

  const finalData = await finalResponse.json();
  const textBlock = (finalData.content as ContentBlock[]).find(
    (b): b is { type: "text"; text: string } => b.type === "text"
  );
  return { reply: textBlock?.text ?? "", toolCalls };
}

// Construit le bloc de donnees (contexte + posts) injecte dans le prompt pour
// la voie "Claude Code" : le modele n'a pas d'outils ici, on lui fournit donc
// directement le contexte strategique et l'historique des posts.
function buildDataContext(strategy: Strategy, posts: Post[]): string {
  return `=== DONNEES DE L'UTILISATEUR ===

CONTEXTE STRATEGIQUE (hypothese & ICP):
${runGetContext(strategy)}

HISTORIQUE DES POSTS (recents, avec stats):
${runGetPosts(posts, { sort: "recent", limit: 20 })}`;
}

// Rend l'historique de conversation en un seul prompt textuel. Le SDK ne prend
// pas d'historique assistant structure via query(), on le serialise donc.
function renderConversation(messages: CopilotMessage[]): string {
  const history = messages.slice(0, -1);
  const last = messages[messages.length - 1];

  let prompt = "";
  if (history.length > 0) {
    prompt += "Historique de la conversation:\n";
    for (const m of history) {
      const who = m.role === "user" ? "Utilisateur" : "Toi (Jarvis)";
      prompt += `${who}: ${m.content}\n`;
    }
    prompt += "\n";
  }
  prompt += `Nouveau message de l'utilisateur:\n${last?.content ?? ""}`;
  return prompt;
}

// Repond via l'abonnement Claude (Claude Agent SDK -> Claude Code), sans
// facturation a l'API. L'authentification passe par CLAUDE_CODE_OAUTH_TOKEN
// (genere avec `claude setup-token`) ou par la session Claude Code connectee
// sur la machine. On retire ANTHROPIC_API_KEY de l'environnement du sous-
// processus pour ne PAS basculer en facturation API.
export async function callClaudeCode(
  messages: CopilotMessage[],
  strategy: Strategy,
  posts: Post[],
  model?: string,
  skillPrompt?: string
): Promise<{ reply: string; toolCalls: ToolCall[] }> {
  let systemPrompt = buildSystemPrompt();
  if (skillPrompt) {
    systemPrompt += `\n\n=== SKILL ACTIF ===\n${skillPrompt}`;
  }
  systemPrompt += `\n\n${buildDataContext(strategy, posts)}`;

  const prompt = renderConversation(messages);

  // Environnement du sous-processus : on force l'abonnement en supprimant la
  // cle API. CLAUDE_CODE_OAUTH_TOKEN (s'il existe) est deja dans process.env.
  const childEnv: Record<string, string | undefined> = { ...process.env };
  delete childEnv.ANTHROPIC_API_KEY;

  let reply = "";
  let errorMessage = "";

  try {
    const response = query({
      prompt,
      options: {
        model: model || "claude-sonnet-4-6",
        systemPrompt, // string => prompt 100% custom (pas le preset Claude Code)
        settingSources: [], // ne pas charger CLAUDE.md / settings du projet
        allowedTools: [], // pas d'outils : reponse texte uniquement
        maxTurns: 6,
        env: childEnv,
        cwd: process.cwd(),
      },
    });

    for await (const msg of response) {
      if (msg.type === "result") {
        if (msg.subtype === "success") {
          reply = msg.result;
        } else {
          errorMessage =
            msg.errors?.join(" ") || `Echec Claude Code (${msg.subtype})`;
        }
      }
    }
  } catch (e: unknown) {
    errorMessage = e instanceof Error ? e.message : String(e);
  }

  if (!reply) {
    throw new Error(
      errorMessage ||
        "Aucune reponse de Claude Code. Verifie l'authentification : execute `claude setup-token` puis ajoute CLAUDE_CODE_OAUTH_TOKEN dans .env.local, ou connecte-toi via `claude` (commande /login)."
    );
  }

  // Pas d'outils exposes sur cette voie : les donnees sont injectees en amont.
  return { reply, toolCalls: [] };
}
