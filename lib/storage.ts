import fs from "fs";
import path from "path";
import {
  Post,
  Strategy,
  Conversation,
  ConversationSummary,
  Skill,
  ContextDocument,
  VoiceProfile,
  JarvisSystemPrompt,
} from './types';
import { DEFAULT_JARVIS_SYSTEM_PROMPT } from './default-jarvis-prompt';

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

// Context documents
export function getContextDocuments(): ContextDocument[] {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, 'documents.json');
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]');
    return [];
  }
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
}

function saveContextDocuments(documents: ContextDocument[]): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, 'documents.json');
  fs.writeFileSync(filePath, JSON.stringify(documents, null, 2));
}

export function addContextDocument(document: ContextDocument): ContextDocument {
  const documents = getContextDocuments();
  documents.unshift(document);
  saveContextDocuments(documents);
  return document;
}

export function updateContextDocument(
  id: string,
  updates: Pick<ContextDocument, 'title' | 'content' | 'enabled' | 'updatedAt'>
): ContextDocument | null {
  const documents = getContextDocuments();
  const index = documents.findIndex((document) => document.id === id);
  if (index === -1) return null;
  documents[index] = { ...documents[index], ...updates };
  saveContextDocuments(documents);
  return documents[index];
}

export function deleteContextDocument(id: string): boolean {
  const documents = getContextDocuments();
  const filtered = documents.filter((document) => document.id !== id);
  if (filtered.length === documents.length) return false;
  saveContextDocuments(filtered);
  return true;
}

// Voice profile
export function createDefaultVoiceProfile(): VoiceProfile {
  return {
    enabled: true,
    summary: '',
    tone: '',
    rhythm: '',
    vocabulary: '',
    hooks: '',
    structure: '',
    ctas: '',
    signaturePatterns: [],
    avoid: [],
    customInstructions: '',
    sourcePostIds: [],
    sourcePostCount: 0,
    sourceHash: '',
    revision: 0,
    updatedAt: null,
  };
}

export function getVoiceProfile(): VoiceProfile {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, 'voice-profile.json');
  if (!fs.existsSync(filePath)) {
    const profile = createDefaultVoiceProfile();
    fs.writeFileSync(filePath, JSON.stringify(profile, null, 2));
    return profile;
  }
  const data = fs.readFileSync(filePath, 'utf-8');
  return { ...createDefaultVoiceProfile(), ...JSON.parse(data) };
}

export function saveVoiceProfile(profile: VoiceProfile): VoiceProfile {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, 'voice-profile.json');
  fs.writeFileSync(filePath, JSON.stringify(profile, null, 2));
  return profile;
}

// Prompt système de Jarvis
export function getJarvisSystemPrompt(): JarvisSystemPrompt {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, 'jarvis-system-prompt.json');
  if (!fs.existsSync(filePath)) {
    const prompt: JarvisSystemPrompt = {
      content: DEFAULT_JARVIS_SYSTEM_PROMPT,
      updatedAt: null,
    };
    fs.writeFileSync(filePath, JSON.stringify(prompt, null, 2));
    return prompt;
  }
  const data = fs.readFileSync(filePath, 'utf-8');
  const parsed = JSON.parse(data) as Partial<JarvisSystemPrompt>;
  return {
    content: typeof parsed.content === 'string' ? parsed.content : '',
    updatedAt:
      typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
  };
}

export function saveJarvisSystemPrompt(content: string): JarvisSystemPrompt {
  ensureDataDir();
  const prompt: JarvisSystemPrompt = {
    content,
    updatedAt: new Date().toISOString(),
  };
  const filePath = path.join(DATA_DIR, 'jarvis-system-prompt.json');
  fs.writeFileSync(filePath, JSON.stringify(prompt, null, 2));
  return prompt;
}

// Conversations
const CONV_DIR = path.join(DATA_DIR, "conversations");

const CONVERSATION_ID_PATTERN = /^conv_[a-zA-Z0-9_-]{1,80}$/;

export function isValidConversationId(id: string): boolean {
  return CONVERSATION_ID_PATTERN.test(id);
}

function getConversationFilePath(id: string): string | null {
  if (!isValidConversationId(id)) return null;
  return path.join(CONV_DIR, `${id}.json`);
}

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
  const filePath = getConversationFilePath(id);
  if (!filePath) return null;
  if (!fs.existsSync(filePath)) return null;
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data);
}

export function saveConversation(conv: Conversation): Conversation {
  ensureConvDir();
  const filePath = getConversationFilePath(conv.id);
  if (!filePath) throw new Error('Identifiant de conversation invalide');
  fs.writeFileSync(filePath, JSON.stringify(conv, null, 2));
  return conv;
}

export function deleteConversation(id: string): boolean {
  ensureConvDir();
  const filePath = getConversationFilePath(id);
  if (!filePath) return false;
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
