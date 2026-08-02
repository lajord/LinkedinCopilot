'use client';

import { useEffect, useState } from 'react';
import { VoiceProfile } from '@/lib/types';

type TextField =
  | 'summary'
  | 'tone'
  | 'rhythm'
  | 'vocabulary'
  | 'hooks'
  | 'structure'
  | 'ctas'
  | 'customInstructions';

function VoiceField({
  id,
  label,
  value,
  help,
  onChange,
  rows = 4,
}: {
  id: string;
  label: string;
  value: string;
  help: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className='block text-sm font-medium text-slate-700'>
        {label}
      </label>
      <p className='text-xs text-slate-400 mt-0.5 mb-2'>{help}</p>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className='w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm resize-y focus:outline-none focus:ring-2 focus:ring-blue-500'
      />
    </div>
  );
}

const VOICE_FIELDS: Array<{
  key: TextField;
  label: string;
  help: string;
}> = [
  { key: 'tone', label: 'Ton', help: 'Niveau de franchise, énergie et posture.' },
  { key: 'rhythm', label: 'Rythme', help: 'Longueur des phrases, respiration et densité.' },
  {
    key: 'vocabulary',
    label: 'Vocabulaire',
    help: 'Mots récurrents, registre et expressions naturelles.',
  },
  { key: 'hooks', label: 'Hooks', help: 'Façons habituelles d’ouvrir un post.' },
  {
    key: 'structure',
    label: 'Structure',
    help: 'Construction des idées, transitions et mise en page.',
  },
  { key: 'ctas', label: 'CTA', help: 'Façons de conclure et d’inviter à réagir.' },
];

export default function VoicePage() {
  const [profile, setProfile] = useState<VoiceProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch('/api/voice')
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Chargement impossible');
        setProfile(data);
      })
      .catch((reason) =>
        setError(reason instanceof Error ? reason.message : 'Chargement impossible')
      )
      .finally(() => setLoading(false));
  }, []);

  function updateField(field: TextField, value: string) {
    setProfile((current) => (current ? { ...current, [field]: value } : current));
  }

  async function saveProfile() {
    if (!profile) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/voice', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Sauvegarde impossible');
      setProfile(data);
      setNotice('Tes ajustements ont été enregistrés.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sauvegarde impossible');
    } finally {
      setSaving(false);
    }
  }

  async function analyzePosts() {
    setAnalyzing(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/voice', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Analyse impossible');
      setProfile(data.profile);
      setNotice(
        data.unchanged
          ? 'Aucun nouveau changement dans tes posts : le profil est déjà à jour.'
          : 'Le profil a été enrichi depuis tes posts. Tu peux encore l’ajuster.'
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Analyse impossible');
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading || !profile) {
    return (
      <div className='flex items-center justify-center h-64 text-slate-400'>
        {error || 'Chargement du profil de voix...'}
      </div>
    );
  }

  return (
    <div className='max-w-6xl'>
      <div className='flex flex-wrap items-start justify-between gap-4 mb-6'>
        <div>
          <h1 className='text-2xl font-bold text-slate-900'>Profil de voix</h1>
          <p className='text-sm text-slate-500 mt-1'>
            La mémoire éditoriale permanente utilisée par Jarvis.
          </p>
        </div>
        <div className='flex flex-wrap gap-2'>
          <button
            type='button'
            onClick={analyzePosts}
            disabled={analyzing || saving}
            title='Utilise l’API Anthropic configurée sur cette machine'
            className='px-4 py-2.5 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 disabled:opacity-50'
          >
            {analyzing ? 'Analyse des posts...' : 'Mettre à jour depuis mes posts'}
          </button>
          <button
            type='button'
            onClick={saveProfile}
            disabled={saving || analyzing}
            className='px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50'
          >
            {saving ? 'Enregistrement...' : 'Enregistrer mes ajustements'}
          </button>
        </div>
      </div>

      {(error || notice) && (
        <p
          className={`mb-5 rounded-lg border px-4 py-3 text-sm ${
            error
              ? 'border-red-200 bg-red-50 text-red-600'
              : 'border-green-200 bg-green-50 text-green-700'
          }`}
        >
          {error || notice}
        </p>
      )}

      <div className='bg-white rounded-xl border border-slate-200 p-5 mb-5'>
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <label className='flex items-center gap-3'>
            <input
              type='checkbox'
              checked={profile.enabled}
              onChange={(event) =>
                setProfile({ ...profile, enabled: event.target.checked })
              }
            />
            <span>
              <span className='block text-sm font-medium text-slate-800'>
                Utiliser ce profil
              </span>
              <span className='block text-xs text-slate-400'>
                Tu peux le désactiver sans perdre son contenu.
              </span>
            </span>
          </label>
          <div className='flex flex-wrap gap-4 text-xs text-slate-400'>
            <span>{profile.sourcePostCount} posts analysés</span>
            <span>Révision {profile.revision}</span>
            <span>
              {profile.updatedAt
                ? new Date(profile.updatedAt).toLocaleDateString('fr-FR')
                : 'Jamais analysé'}
            </span>
          </div>
        </div>
      </div>

      <div className='bg-white rounded-xl border border-slate-200 p-5 space-y-6'>
        <VoiceField
          id='voice-summary'
          label='Résumé de ta voix'
          help='La synthèse globale que l’assistant doit garder en tête.'
          value={profile.summary}
          rows={5}
          onChange={(value) => updateField('summary', value)}
        />

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
          {VOICE_FIELDS.map((field) => (
            <VoiceField
              key={field.key}
              id={`voice-${field.key}`}
              label={field.label}
              help={field.help}
              value={profile[field.key]}
              onChange={(value) => updateField(field.key, value)}
            />
          ))}
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
          <VoiceField
            id='voice-signatures'
            label='Signatures récurrentes'
            help='Une observation par ligne : tournures, transitions ou habitudes.'
            value={profile.signaturePatterns.join('\n')}
            rows={6}
            onChange={(value) =>
              setProfile({
                ...profile,
                signaturePatterns: value
                  .split('\n')
                  .map((item) => item.trim())
                  .filter(Boolean),
              })
            }
          />
          <VoiceField
            id='voice-avoid'
            label='Ce que tu évites'
            help='Une règle par ligne : clichés, ton, structures ou mots à bannir.'
            value={profile.avoid.join('\n')}
            rows={6}
            onChange={(value) =>
              setProfile({
                ...profile,
                avoid: value
                  .split('\n')
                  .map((item) => item.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>

        <VoiceField
          id='voice-custom'
          label='Tes instructions personnelles'
          help='Cette zone reste sous ton contrôle et n’est jamais remplacée par l’analyse automatique.'
          value={profile.customInstructions}
          rows={5}
          onChange={(value) => updateField('customInstructions', value)}
        />
      </div>
    </div>
  );
}
