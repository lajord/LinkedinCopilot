import { NextRequest, NextResponse } from 'next/server';
import { analyzeVoiceFromPosts, hashVoicePosts } from '@/lib/content-ai';
import {
  getPosts,
  getVoiceProfile,
  saveVoiceProfile,
} from '@/lib/storage';
import {
  asRecord,
  optionalBoolean,
  optionalString,
  stringArray,
  ValidationError,
} from '@/lib/validation';

export async function GET() {
  return NextResponse.json(getVoiceProfile());
}

export async function PUT(request: NextRequest) {
  try {
    const body = asRecord(await request.json());
    const current = getVoiceProfile();
    const profile = saveVoiceProfile({
      ...current,
      enabled: optionalBoolean(body.enabled, current.enabled),
      summary: optionalString(body.summary, 'Le résumé', 4_000),
      tone: optionalString(body.tone, 'Le ton', 4_000),
      rhythm: optionalString(body.rhythm, 'Le rythme', 4_000),
      vocabulary: optionalString(body.vocabulary, 'Le vocabulaire', 4_000),
      hooks: optionalString(body.hooks, 'Les hooks', 4_000),
      structure: optionalString(body.structure, 'La structure', 4_000),
      ctas: optionalString(body.ctas, 'Les CTA', 4_000),
      signaturePatterns: stringArray(
        body.signaturePatterns,
        'Les signatures',
        20,
        500
      ),
      avoid: stringArray(body.avoid, 'Les éléments à éviter', 20, 500),
      customInstructions: optionalString(
        body.customInstructions,
        'Les instructions personnelles',
        8_000
      ),
      revision: current.revision + 1,
      updatedAt: new Date().toISOString(),
    });
    return NextResponse.json(profile);
  } catch (error: unknown) {
    const status = error instanceof ValidationError ? 400 : 500;
    const message =
      error instanceof ValidationError
        ? error.message
        : 'Impossible d’enregistrer le profil de voix';
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST() {
  const posts = getPosts().filter((post) => post.content.trim());
  if (posts.length === 0) {
    return NextResponse.json(
      { error: 'Ajoute au moins un post avant d’analyser ta voix' },
      { status: 422 }
    );
  }

  const current = getVoiceProfile();
  const sourceHash = hashVoicePosts(posts);
  if (sourceHash === current.sourceHash) {
    return NextResponse.json({ profile: current, unchanged: true });
  }

  try {
    const analyzed = await analyzeVoiceFromPosts(posts, current);
    const latest = getVoiceProfile();
    if (latest.revision !== current.revision) {
      return NextResponse.json(
        {
          error:
            'Le profil a été modifié pendant l’analyse. Relance la mise à jour pour éviter d’écraser tes changements.',
        },
        { status: 409 }
      );
    }
    return NextResponse.json({
      profile: saveVoiceProfile(analyzed),
      unchanged: false,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Analyse de voix impossible';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
