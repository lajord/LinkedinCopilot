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

export interface ContextDocument {
  id: string;
  title: string;
  content: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceProfile {
  enabled: boolean;
  summary: string;
  tone: string;
  rhythm: string;
  vocabulary: string;
  hooks: string;
  structure: string;
  ctas: string;
  signaturePatterns: string[];
  avoid: string[];
  customInstructions: string;
  sourcePostIds: string[];
  sourcePostCount: number;
  sourceHash: string;
  revision: number;
  updatedAt: string | null;
}

export interface JarvisSystemPrompt {
  content: string;
  updatedAt: string | null;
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

// Backend utilise pour repondre : un abonnement local via CLI ou l'API
// Anthropic facturee au token.
export type AiProvider = "codex" | "claude-code" | "api";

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
  sourceUrl?: string;
  attribution?: string;
  createdAt: string;
}
