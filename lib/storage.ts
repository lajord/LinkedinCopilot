import fs from "fs";
import path from "path";
import { Post, Strategy } from "./types";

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
      objective: "",
      strategy: "",
      icp: "",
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
