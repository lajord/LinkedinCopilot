import { NextRequest, NextResponse } from "next/server";
import { getPosts, addPost, updatePost, deletePost } from "@/lib/storage";
import { Post } from "@/lib/types";

export async function GET() {
  const posts = getPosts();
  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const post: Post = {
    id: crypto.randomUUID(),
    content: body.content || "",
    date: body.date || new Date().toISOString().split("T")[0],
    format: body.format || "text",
    category: body.category || "",
    stats: {
      impressions: body.stats?.impressions || 0,
      reach: body.stats?.reach || 0,
      likes: body.stats?.likes || 0,
      comments: body.stats?.comments || 0,
      shares: body.stats?.shares || 0,
      clicks: body.stats?.clicks || 0,
    },
    notes: body.notes || "",
    createdAt: new Date().toISOString(),
  };
  const created = addPost(post);
  return NextResponse.json(created, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const body = await request.json();
  const updated = updatePost(id, body);
  if (!updated) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const deleted = deletePost(id);
  if (!deleted) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
