import { NextRequest, NextResponse } from "next/server";
import { getPosts } from "@/lib/storage";
import { getStrategy } from "@/lib/storage";
import { callAI, ANTHROPIC_MODELS } from "@/lib/ai";
import { CopilotMessage } from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    models: ANTHROPIC_MODELS.map((m) => ({ id: m.id, label: m.label })),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const messages: CopilotMessage[] = body.messages || [];
    const model: string | undefined = body.model;

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "messages required" },
        { status: 400 }
      );
    }

    const strategy = getStrategy();
    const posts = getPosts();
    const reply = await callAI(messages, strategy, posts, model);

    return NextResponse.json({ reply });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
