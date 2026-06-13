import { NextRequest, NextResponse } from "next/server";
import { getConversation } from "@/lib/storage";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const conv = getConversation(id);
  if (!conv) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json(conv);
}
