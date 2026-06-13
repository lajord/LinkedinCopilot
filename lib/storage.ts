import fs from "fs";
import path from "path";
import { Post, Strategy, Conversation, ConversationSummary, Skill } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Posts
export function getPosts(): Post[] {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "posts.json");
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]");
    return [];
  }
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

export function savePosts(posts: Post[]): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "posts.json");
  fs.writeFileSync(filePath, JSON.stringify(posts, null, 2));
}

export function addPost(post: Post): Post {
  const posts = getPosts();
  posts.push(post);
  savePosts(posts);
  return post;
}

export function updatePost(id: string, updates: Partial<Post>): Post | null {
  const posts = getPosts();
  const index = posts.findIndex((p) => p.id === id);
  if (index === -1) return null;
  posts[index] = { ...posts[index], ...updates };
  savePosts(posts);
  return posts[index];
}

export function deletePost(id: string): boolean {
  const posts = getPosts();
  const filtered = posts.filter((p) => p.id !== id);
  if (filtered.length === posts.length) return false;
  savePosts(filtered);
  return true;
}

// Strategy
export function getStrategy(): Strategy {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "strategy.json");
  if (!fs.existsSync(filePath)) {
    const defaultStrategy: Strategy = {
      context: "",
    };
    fs.writeFileSync(filePath, JSON.stringify(defaultStrategy, null, 2));
    return defaultStrategy;
  }
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

export function saveStrategy(strategy: Strategy): Strategy {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "strategy.json");
  fs.writeFileSync(filePath, JSON.stringify(strategy, null, 2));
  return strategy;
}

// Conversations
const CONV_DIR = path.join(DATA_DIR, "conversations");

function ensureConvDir() {
  ensureDataDir();
  if (!fs.existsSync(CONV_DIR)) {
    fs.mkdirSync(CONV_DIR, { recursive: true });
  }
}

export function getConversations(): ConversationSummary[] {
  ensureConvDir();
  const files = fs.readdirSync(CONV_DIR).filter((f) => f.endsWith(".json"));
  const summaries: ConversationSummary[] = [];
  for (const file of files) {
    try {
      const data = fs.readFileSync(path.join(CONV_DIR, file), "utf-8");
      const conv: Conversation = JSON.parse(data);
      summaries.push({
        id: conv.id,
        title: conv.title,
        model: conv.model,
        provider: conv.provider,
        messageCount: conv.messages.length,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
      });
    } catch {
      continue;
    }
  }
  return summaries.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getConversation(id: string): Conversation | null {
  ensureConvDir();
  const filePath = path.join(CONV_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) return null;
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

export function saveConversation(conv: Conversation): Conversation {
  ensureConvDir();
  const filePath = path.join(CONV_DIR, `${conv.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(conv, null, 2));
  return conv;
}

export function deleteConversation(id: string): boolean {
  ensureConvDir();
  const filePath = path.join(CONV_DIR, `${id}.json`);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}

// Skills
export function getSkills(): Skill[] {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "skills.json");
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]");
    return [];
  }
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

function saveSkills(skills: Skill[]): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "skills.json");
  fs.writeFileSync(filePath, JSON.stringify(skills, null, 2));
}

export function addSkill(skill: Skill): Skill {
  const skills = getSkills();
  skills.push(skill);
  saveSkills(skills);
  return skill;
}

export function updateSkill(id: string, updates: Partial<Skill>): Skill | null {
  const skills = getSkills();
  const index = skills.findIndex((s) => s.id === id);
  if (index === -1) return null;
  skills[index] = { ...skills[index], ...updates };
  saveSkills(skills);
  return skills[index];
}

export function deleteSkill(id: string): boolean {
  const skills = getSkills();
  const filtered = skills.filter((s) => s.id !== id);
  if (filtered.length === skills.length) return false;
  saveSkills(filtered);
  return true;
}

// Categories
export function getCategories(): string[] {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, "categories.json");
  if (!fs.existsSync(filePath)) {
    const defaults = ["Problématiques", "Valeur", "LeadMagnet", "Personnel"];
    fs.writeFileSync(filePath, JSON.stringify(defaults, null, 2));
    return defaults;
  }
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}
