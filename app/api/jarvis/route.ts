import { NextRequest, NextResponse } from "next/server";
import { getPosts, getStrategy, getSkills, getConversations, getConversation, saveConversation, deleteConversation } from "@/lib/storage";
import { callAI, callClaudeCode, ANTHROPIC_MODELS, AI_PROVIDERS } from "@/lib/ai";
import { CopilotMessage, Conversation, AiProvider } from "@/lib/types";

export async function GET() {
  const conversations = getConversations();
  return NextResponse.json({
    models: ANTHROPIC_MODELS.map((m) => ({ id: m.id, label: m.label })),
    providers: AI_PROVIDERS.map((p) => ({ id: p.id, label: p.label })),
    conversations,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages: CopilotMessage[] = body.messages || [];
    const model: string = body.model || "claude-sonnet-4-6";
    const provider: AiProvider = body.provider === "claude-code" ? "claude-code" : "api";
    const conversationId: string | undefined = body.conversationId;
    const skillId: string | undefined = body.skillId;

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "messages required" },
        { status: 400 }
      );
    }

    let skillPrompt: string | undefined;
    if (skillId) {
      const skills = getSkills();
      const skill = skills.find((s) => s.id === skillId);
      if (skill) skillPrompt = skill.prompt;
    }

    const strategy = getStrategy();
    const posts = getPosts();
    const runAI = provider === "claude-code" ? callClaudeCode : callAI;
    const { reply, toolCalls } = await runAI(
      messages,
      strategy,
      posts,
      model,
      skillPrompt
    );

    const allMessages: CopilotMessage[] = [
      ...messages,
      {
        role: "assistant",
        content: reply,
        ...(toolCalls.length > 0 ? { toolCalls } : {}),
      },
    ];

    const now = new Date().toISOString();
    let conv: Conversation;

    if (conversationId) {
      const existing = getConversation(conversationId);
      if (existing) {
        conv = {
          ...existing,
          messages: allMessages,
          model,
          provider,
          updatedAt: now,
        };
      } else {
        conv = {
          id: conversationId,
          title: messages[0].content.substring(0, 50),
          model,
          provider,
          messages: allMessages,
          createdAt: now,
          updatedAt: now,
        };
      }
    } else {
      const id = `conv_${Date.now()}`;
      conv = {
        id,
        title: messages[0].content.substring(0, 50),
        model,
        provider,
        messages: allMessages,
        createdAt: now,
        updatedAt: now,
      };
    }

    saveConversation(conv);

    return NextResponse.json({ reply, conversationId: conv.id, toolCalls });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const id: string = body.id;
    if (!id) {
      return NextResponse.json({ error: "id required" }, { status: 400 });
    }
    const deleted = deleteConversation(id);
    if (!deleted) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
