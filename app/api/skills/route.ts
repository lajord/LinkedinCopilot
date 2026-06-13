import { NextRequest, NextResponse } from "next/server";
import { getSkills, addSkill, updateSkill, deleteSkill } from "@/lib/storage";
import { Skill } from "@/lib/types";

export async function GET() {
  const skills = getSkills();
  return NextResponse.json(skills);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const skill: Skill = {
      id: `skill_${Date.now()}`,
      name: body.name || "",
      description: body.description || "",
      prompt: body.prompt || "",
      createdAt: new Date().toISOString(),
    };
    addSkill(skill);
    return NextResponse.json(skill);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const updated = updateSkill(id, updates);
    if (!updated) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.id) return NextResponse.json({ error: "id required" }, { status: 400 });
    const deleted = deleteSkill(body.id);
    if (!deleted) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
