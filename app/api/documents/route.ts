import { NextRequest, NextResponse } from 'next/server';
import {
  addContextDocument,
  deleteContextDocument,
  getContextDocuments,
  updateContextDocument,
} from '@/lib/storage';
import {
  asRecord,
  optionalBoolean,
  requiredString,
  ValidationError,
} from '@/lib/validation';
import { ContextDocument } from '@/lib/types';

export async function GET() {
  return NextResponse.json(getContextDocuments());
}

export async function POST(request: NextRequest) {
  try {
    const body = asRecord(await request.json());
    const now = new Date().toISOString();
    const document: ContextDocument = {
      id: `doc_${crypto.randomUUID()}`,
      title: requiredString(body.title, 'Le titre', 160),
      content: requiredString(body.content, 'Le contenu', 50_000),
      enabled: optionalBoolean(body.enabled, true),
      createdAt: now,
      updatedAt: now,
    };
    return NextResponse.json(addContextDocument(document), { status: 201 });
  } catch (error: unknown) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof ValidationError ? error.message : 'Impossible de créer le document';
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = asRecord(await request.json());
    const id = requiredString(body.id, 'L’identifiant', 100);
    const updated = updateContextDocument(id, {
      title: requiredString(body.title, 'Le titre', 160),
      content: requiredString(body.content, 'Le contenu', 50_000),
      enabled: optionalBoolean(body.enabled, true),
      updatedAt: new Date().toISOString(),
    });
    if (!updated) {
      return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error: unknown) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof ValidationError ? error.message : 'Impossible de modifier le document';
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = asRecord(await request.json());
    const id = requiredString(body.id, 'L’identifiant', 100);
    if (!deleteContextDocument(id)) {
      return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof ValidationError ? error.message : 'Impossible de supprimer le document';
    return NextResponse.json({ error: message }, { status });
  }
}
