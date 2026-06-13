export interface PostStats {
  impressions: number;
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
}

export interface Post {
  id: string;
  content: string;
  date: string;
  format: "text" | "carousel" | "poll" | "video";
  category: string;
  stats: PostStats;
  notes: string;
  createdAt: string;
}

export interface Strategy {
  context: string;
}

export interface ToolCall {
  name: string;
  input?: Record<string, unknown>;
}

export interface CopilotMessage {
  role: "user" | "assistant";
  content: string;
  toolCalls?: ToolCall[];
}

// Backend utilise pour repondre : l'API Anthropic (facturee au token) ou
// l'abonnement Claude via le Claude Agent SDK (passe par Claude Code).
export type AiProvider = "api" | "claude-code";

export interface Conversation {
  id: string;
  title: string;
  model: string;
  provider?: AiProvider;
  messages: CopilotMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  model: string;
  provider?: AiProvider;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  prompt: string;
  createdAt: string;
}
