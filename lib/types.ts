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
  objective: string;
  strategy: string;
  icp: string;
}

export interface CopilotMessage {
  role: "user" | "assistant";
  content: string;
}
