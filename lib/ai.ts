import { Post, Strategy, CopilotMessage } from "./types";

function buildSystemPrompt(strategy: Strategy, posts: Post[]): string {
  const sortedPosts = [...posts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const recentPosts = sortedPosts.slice(0, 20);

  const totalPosts = posts.length;
  const avgLikes =
    totalPosts > 0
      ? Math.round(posts.reduce((s, p) => s + p.stats.likes, 0) / totalPosts)
      : 0;
  const avgImpressions =
    totalPosts > 0
      ? Math.round(
          posts.reduce((s, p) => s + p.stats.impressions, 0) / totalPosts
        )
      : 0;
  const avgComments =
    totalPosts > 0
      ? Math.round(
          posts.reduce((s, p) => s + p.stats.comments, 0) / totalPosts
        )
      : 0;
  const avgReach =
    totalPosts > 0
      ? Math.round(
          posts.reduce((s, p) => s + (p.stats.reach || 0), 0) / totalPosts
        )
      : 0;

  const topPosts = [...posts]
    .sort(
      (a, b) =>
        b.stats.likes +
        b.stats.comments * 2 -
        (a.stats.likes + a.stats.comments * 2)
    )
    .slice(0, 5);

  return `Tu es un expert LinkedIn specialise en creation de contenu, strategie de visibilite et developpement business sur la plateforme.

REGLES ABSOLUES:
- Va droit au but. Pas de blabla, pas de formules de politesse inutiles.
- Sois clair, precis et analytique. Chaque phrase doit apporter de la valeur.
- Ne utilise JAMAIS d'emojis. Jamais.
- Base tes analyses et recommandations sur les donnees reelles fournies ci-dessous.
- Quand tu proposes du contenu, appuie-toi sur ce qui a concretement fonctionne dans l'historique.
- Reponds en francais.
- Formate tes reponses de maniere structuree (listes, sections) pour une lecture rapide.

=== CONTEXTE STRATEGIQUE ===

OBJECTIF:
${strategy.objective || "Non defini"}

STRATEGIE:
${strategy.strategy || "Non definie"}

ICP (CLIENT IDEAL):
${strategy.icp || "Non defini"}

=== DONNEES ===

STATISTIQUES GLOBALES:
- ${totalPosts} posts au total
- Moyenne impressions: ${avgImpressions}, reach: ${avgReach}, likes: ${avgLikes}, commentaires: ${avgComments}

TOP 5 POSTS (par engagement):
${topPosts.map((p, i) => `${i + 1}. [${p.format}/${p.category}] ${p.content.substring(0, 100)}... -- ${p.stats.likes} likes, ${p.stats.comments} comm, ${p.stats.impressions} impr, ${p.stats.reach || 0} reach`).join("\n")}

DERNIERS POSTS:
${recentPosts.map((p) => `- [${p.date}] [${p.format}/${p.category}] ${p.content.substring(0, 80)}... -- ${p.stats.likes} likes, ${p.stats.comments} comm, ${p.stats.impressions} impr`).join("\n")}`;
}

export const ANTHROPIC_MODELS = [
  { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
  { id: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
  { id: "claude-opus-4-6", label: "Claude Opus 4.6" },
  { id: "claude-opus-4-7", label: "Claude Opus 4.7" },
] as const;

export type AnthropicModelId = (typeof ANTHROPIC_MODELS)[number]["id"];

export async function callAI(
  messages: CopilotMessage[],
  strategy: Strategy,
  posts: Post[],
  model?: string
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY non configuree dans .env.local");

  const systemPrompt = buildSystemPrompt(strategy, posts);
  const selectedModel = model || "claude-sonnet-4-6";

  const response = await fetch("https://api.anthropic.com/v1/messages", {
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
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Anthropic API error: ${err}`);
  }

  const data = await response.json();
  return data.content[0].text;
}
