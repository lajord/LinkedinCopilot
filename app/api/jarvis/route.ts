import { NextRequest, NextResponse } from "next/server";
import {
  getPosts,
  getSkills,
  getConversations,
  getConversation,
  saveConversation,
  deleteConversation,
  getContextDocuments,
  getVoiceProfile,
  getJarvisSystemPrompt,
  isValidConversationId,
} from '@/lib/storage';
import {
  callAI,
  callClaudeCode,
  callCodex,
  AI_PROVIDERS,
  MODELS_BY_PROVIDER,
  getDefaultModel,
  isAiProvider,
  isModelForProvider,
} from '@/lib/ai';
import { CopilotMessage, Conversation, AiProvider } from "@/lib/types";

export async function GET() {
  const conversations = getConversations();
  return NextResponse.json({
    modelsByProvider: Object.fromEntries(
      Object.entries(MODELS_BY_PROVIDER).map(([provider, models]) => [
        provider,
        models.map((model) => ({ id: model.id, label: model.label })),
      ])
    ),
    providers: AI_PROVIDERS.map((p) => ({ id: p.id, label: p.label })),
    conversations,
  });
}

function createStreamingResponse(
  reply: string,
  conversationId: string,
  toolCalls: CopilotMessage['toolCalls']
): Response {
  const encoder = new TextEncoder();
  const chunks = reply.match(/[\s\S]{1,28}/gu) || [];

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (payload: Record<string, unknown>) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
        );
      };

      try {
        for (const text of chunks) {
          send({ type: 'delta', text });
          await new Promise((resolve) => setTimeout(resolve, 12));
        }
        send({
          type: 'done',
          conversationId,
          toolCalls: toolCalls || [],
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages: CopilotMessage[] = body.messages || [];
    const provider: AiProvider = isAiProvider(body.provider)
      ? body.provider
      : 'codex';
    const model: string = isModelForProvider(provider, body.model)
      ? body.model
      : getDefaultModel(provider);
    const conversationId: string | undefined = body.conversationId;
    const skillId: string | undefined = body.skillId;

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "messages required" },
        { status: 400 }
      );
    }

    if (conversationId && !isValidConversationId(conversationId)) {
      return NextResponse.json(
        { error: 'conversationId invalide' },
        { status: 400 }
      );
    }

    let skillPrompt: string | undefined;
    if (skillId) {
      const skills = getSkills();
      const skill = skills.find((s) => s.id === skillId);
      if (skill) skillPrompt = skill.prompt;
    }

    const posts = getPosts();
    const documents = getContextDocuments();
    const voiceProfile = getVoiceProfile();
    const systemPrompt = getJarvisSystemPrompt();
    const runAI =
      provider === 'codex'
        ? callCodex
        : provider === 'claude-code'
          ? callClaudeCode
          : callAI;
    const { reply, toolCalls } = await runAI(
      messages,
      posts,
      documents,
      voiceProfile,
      model,
      skillPrompt,
      systemPrompt.content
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

    if (request.headers.get('accept')?.includes('text/event-stream')) {
      return createStreamingResponse(reply, conv.id, toolCalls);
    }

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
