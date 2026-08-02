import { NextRequest, NextResponse } from 'next/server';
import {
  getJarvisSystemPrompt,
  saveJarvisSystemPrompt,
} from '@/lib/storage';
import {
  asRecord,
  errorMessage,
  optionalString,
  ValidationError,
} from '@/lib/validation';

export async function GET() {
  return NextResponse.json(getJarvisSystemPrompt());
}

export async function PUT(request: NextRequest) {
  try {
    const body = asRecord(await request.json());
    const content = optionalString(
      body.content,
      'Le rôle système',
      30_000
    );
    return NextResponse.json(saveJarvisSystemPrompt(content));
  } catch (error: unknown) {
    return NextResponse.json(
      { error: errorMessage(error) },
      { status: error instanceof ValidationError ? 400 : 500 }
    );
  }
}

export async function DELETE() {
  return NextResponse.json(saveJarvisSystemPrompt(''));
}
