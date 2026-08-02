"use client";

import { useState, useRef, useEffect, useCallback, memo } from "react";
import {
  AiProvider,
  CopilotMessage,
  ConversationSummary,
  Skill,
  ToolCall,
} from '@/lib/types';
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ModelOption {
  id: string;
  label: string;
}

interface ProviderOption {
  id: AiProvider;
  label: string;
}

type ModelsByProvider = Partial<Record<AiProvider, ModelOption[]>>;
const EMPTY_MODELS: ModelOption[] = [];

function toolLabel(call: ToolCall): string {
  if (call.name === 'list_documents') return 'Documents disponibles consultés';
  if (call.name === 'read_document') {
    const title =
      typeof call.input?.query === 'string' ? call.input.query : 'document';
    return `Document lu — ${title}`;
  }
  if (call.name === 'get_documents') return 'Documents de contexte consultés';
  if (call.name === 'get_voice_profile') return 'Profil de voix consulté';
  if (call.name === "get_context") return "Contexte consulté (Hypothèse & ICP)";
  if (call.name === "get_posts") {
    const sort = call.input?.sort === "top" ? "top posts" : "posts récents";
    const limit =
      typeof call.input?.limit === "number" ? ` (${call.input.limit})` : "";
    const query =
      typeof call.input?.query === 'string' ? ` — ${call.input.query}` : '';
    return `Historique analysé — ${sort}${limit}${query}`;
  }
  return call.name;
}

function ToolCallBadges({ calls }: { calls: ToolCall[] }) {
  if (!calls || calls.length === 0) return null;
  return (
    <div className="flex flex-col gap-1 mb-2">
      {calls.map((call, i) => (
        <div
          key={i}
          className="inline-flex items-center gap-1.5 text-[11px] text-slate-500"
        >
          <svg
            className="w-3.5 h-3.5 text-slate-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z"
            />
          </svg>
          <span>{toolLabel(call)}</span>
        </div>
      ))}
    </div>
  );
}

const MarkdownContent = memo(function MarkdownContent({
  content,
}: {
  content: string;
}) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => (
          <h1 className="text-lg font-bold mt-4 mb-2 first:mt-0">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-base font-bold mt-3 mb-1.5 first:mt-0">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-sm font-bold mt-2 mb-1 first:mt-0">{children}</h3>
        ),
        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
        ul: ({ children }) => (
          <ul className="list-disc pl-5 mb-2 space-y-0.5">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal pl-5 mb-2 space-y-0.5">{children}</ol>
        ),
        li: ({ children }) => <li className="text-sm">{children}</li>,
        strong: ({ children }) => (
          <strong className="font-semibold">{children}</strong>
        ),
        em: ({ children }) => <em className="italic">{children}</em>,
        code: ({ children, className }) => {
          const isBlock = className?.includes("language-");
          if (isBlock) {
            return (
              <code className="block bg-slate-900 text-slate-100 rounded-lg px-4 py-3 text-xs overflow-x-auto my-2 font-mono">
                {children}
              </code>
            );
          }
          return (
            <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-xs font-mono">
              {children}
            </code>
          );
        },
        pre: ({ children }) => <div className="my-2">{children}</div>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-3 border-slate-300 pl-3 italic text-slate-500 my-2">
            {children}
          </blockquote>
        ),
        table: ({ children }) => (
          <div className="overflow-x-auto my-2">
            <table className="w-full text-xs border-collapse">{children}</table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="bg-slate-50">{children}</thead>
        ),
        th: ({ children }) => (
          <th className="border border-slate-200 px-2 py-1.5 text-left font-semibold">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border border-slate-200 px-2 py-1.5">{children}</td>
        ),
        hr: () => <hr className="border-slate-200 my-3" />,
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline hover:text-blue-800"
          >
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
});

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "maintenant";
  if (mins < 60) return `il y a ${mins}min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `il y a ${days}j`;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export default function JarvisChat() {
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modelsByProvider, setModelsByProvider] =
    useState<ModelsByProvider>({});
  const [selectedModel, setSelectedModel] = useState("");
  const [providers, setProviders] = useState<ProviderOption[]>([]);
  const [selectedProvider, setSelectedProvider] =
    useState<AiProvider>('codex');
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadIndex = useCallback(() => {
    fetch("/api/jarvis")
      .then((r) => r.json())
      .then((data) => {
        if (data.modelsByProvider) {
          setModelsByProvider(data.modelsByProvider);
          const providerModels =
            data.modelsByProvider[selectedProvider] || EMPTY_MODELS;
          setSelectedModel((current) =>
            providerModels.some((model: ModelOption) => model.id === current)
              ? current
              : providerModels[0]?.id || ''
          );
        }
        if (data.providers && data.providers.length > 0) {
          setProviders(data.providers);
        }
        if (data.conversations) {
          setConversations(data.conversations);
        }
      });
    fetch("/api/skills")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setSkills(data);
      });
  }, [selectedProvider]);

  useEffect(() => {
    loadIndex();
  }, [loadIndex]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const models = modelsByProvider[selectedProvider] || EMPTY_MODELS;

  async function loadConversation(id: string) {
    setActiveConvId(id);
    setError("");
    try {
      const res = await fetch(`/api/jarvis/conversation?id=${id}`);
      if (res.ok) {
        const conv = await res.json();
        setMessages(conv.messages || []);
        const conversationProvider: AiProvider = conv.provider || 'api';
        const providerModels =
          modelsByProvider[conversationProvider] || EMPTY_MODELS;
        setSelectedProvider(conversationProvider);
        setSelectedModel(
          providerModels.some((model) => model.id === conv.model)
            ? conv.model
            : providerModels[0]?.id || ''
        );
      } else {
        setError("Impossible de charger la conversation");
      }
    } catch {
      setError("Impossible de charger la conversation");
    }
  }

  function handleNewConversation() {
    setMessages([]);
    setActiveConvId(null);
    setError("");
  }

  async function handleDeleteConversation(id: string) {
    try {
      await fetch("/api/jarvis", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConvId === id) {
        handleNewConversation();
      }
    } catch {
      setError("Impossible de supprimer la conversation");
    }
  }

  function handleStop() {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setLoading(false);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: CopilotMessage = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setError("");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/jarvis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          messages: newMessages,
          model: selectedModel,
          provider: selectedProvider,
          conversationId: activeConvId,
          skillId: selectedSkillId || undefined,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Erreur serveur");
        setLoading(false);
        return;
      }

      if (!res.body) {
        throw new Error('Le serveur n’a pas ouvert le flux de réponse.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamedReply = '';
      let streamedToolCalls: ToolCall[] = [];

      setMessages([
        ...newMessages,
        { role: 'assistant', content: '' },
      ]);

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() || '';

        for (const block of blocks) {
          const dataLine = block
            .split('\n')
            .find((line) => line.startsWith('data:'));
          if (!dataLine) continue;

          const event = JSON.parse(dataLine.slice(5).trim()) as {
            type: 'delta' | 'done' | 'error';
            text?: string;
            error?: string;
            conversationId?: string;
            toolCalls?: ToolCall[];
          };

          if (event.type === 'delta' && event.text) {
            streamedReply += event.text;
            setMessages([
              ...newMessages,
              { role: 'assistant', content: streamedReply },
            ]);
          } else if (event.type === 'done') {
            streamedToolCalls = event.toolCalls || [];
            if (event.conversationId) {
              setActiveConvId(event.conversationId);
            }
          } else if (event.type === 'error') {
            throw new Error(event.error || 'Erreur pendant la génération.');
          }
        }

        if (done) break;
      }

      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: streamedReply,
          ...(streamedToolCalls.length > 0
            ? { toolCalls: streamedToolCalls }
            : {}),
        },
      ]);
      loadIndex();
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setMessages(newMessages);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible de contacter le serveur"
        );
      }
    }

    abortRef.current = null;
    setLoading(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e as unknown as React.FormEvent);
    }
  }

  const suggestions = [
    "Analyse mes 5 derniers posts et dis-moi ce qui fonctionne le mieux",
    "Propose-moi 3 idees de posts pour cette semaine",
    "Comment ameliorer mon taux d'engagement ?",
    "Reecris ce post pour plus d'impact : ",
  ];

  return (
    <div className="flex h-full gap-0 overflow-hidden bg-[#181817]">
      {/* Sidebar conversations */}
      <div className="w-64 flex-shrink-0 bg-[#20201f] border-r border-[#333330] flex flex-col overflow-hidden">
        <div className="p-3 border-b border-slate-200">
          <button
            onClick={handleNewConversation}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Nouvelle conversation
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-6 px-3">
              Aucune conversation
            </p>
          )}
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`group flex items-start gap-2 px-3 py-2.5 cursor-pointer border-b border-slate-100 transition-colors ${
                activeConvId === conv.id
                  ? "bg-blue-50 border-l-2 border-l-blue-600"
                  : "hover:bg-slate-100"
              }`}
              onClick={() => loadConversation(conv.id)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-700 font-medium truncate">
                  {conv.title}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {formatDate(conv.updatedAt)} - {conv.messageCount} msg
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteConversation(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all flex-shrink-0 mt-0.5"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[#333330] bg-[#181817]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center">
              <span className="text-white text-[10px] font-bold">J</span>
            </div>
            <span className="text-sm font-semibold text-slate-700">Jarvis</span>
          </div>
          <div className="flex items-center gap-2">
            {providers.length > 0 && (
              <select
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                value={selectedProvider}
                onChange={(e) => {
                  const provider = e.target.value as AiProvider;
                  const providerModels =
                    modelsByProvider[provider] || EMPTY_MODELS;
                  setSelectedProvider(provider);
                  setSelectedModel(providerModels[0]?.id || '');
                }}
                title="Backend utilise pour repondre"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            )}
            {models.length > 0 && (
              <select
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            )}
            <select
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
              value={selectedSkillId}
              onChange={(e) => setSelectedSkillId(e.target.value)}
            >
              <option value="">Aucun skill</option>
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-5 p-5 bg-[#181817]">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <h2 className="text-lg font-semibold text-slate-700 mb-2">
                Jarvis
              </h2>
              <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">
                Ton assistant LinkedIn personnel. Pose une question ou clique sur une
                suggestion ci-dessous.
              </p>
              <div className="flex flex-wrap justify-center gap-2 max-w-lg mx-auto">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(s)}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors text-left"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) =>
            msg.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[70%] rounded-2xl px-4 py-3 text-sm bg-blue-600 text-white">
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              </div>
            ) : (
              <div key={i} className="w-full">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-[10px] font-bold">J</span>
                  </div>
                  <span className="text-xs font-medium text-slate-500">Jarvis</span>
                </div>
                <div className="text-sm text-slate-700 pl-8">
                  {msg.toolCalls && <ToolCallBadges calls={msg.toolCalls} />}
                  <MarkdownContent content={msg.content} />
                </div>
              </div>
            )
          )}

          {loading && (
            <div className="w-full">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-[10px] font-bold">J</span>
                </div>
                <span className="text-xs font-medium text-slate-500">Jarvis</span>
              </div>
              <div className="pl-8">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex justify-center">
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 text-sm text-red-600">
                {error}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-[#333330] bg-[#181817] p-4">
          <form onSubmit={handleSend} className="flex w-full gap-3 items-end">
            <textarea
              className="flex-1 px-4 py-3 border border-[#3a3a37] bg-[#20201f] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none min-h-[46px] max-h-[160px]"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pose une question a Jarvis..."
              disabled={loading}
              rows={1}
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.height = "auto";
                el.style.height = Math.min(el.scrollHeight, 160) + "px";
              }}
            />
            {loading ? (
              <button
                type="button"
                onClick={handleStop}
                className="px-5 py-3 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="px-5 py-3 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                Envoyer
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
