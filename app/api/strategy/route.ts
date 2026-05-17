import { NextRequest, NextResponse } from "next/server";
import { getStrategy, saveStrategy } from "@/lib/storage";

export async function GET() {
  const strategy = getStrategy();
  return NextResponse.json(strategy);
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const saved = saveStrategy(body);
  return NextResponse.json(saved);
}
