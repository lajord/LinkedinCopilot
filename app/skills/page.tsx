"use client";

import { useEffect, useState } from "react";
import { JarvisSystemPrompt, Skill } from '@/lib/types';
import Modal from "@/components/Modal";

export default function SkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [form, setForm] = useState({ name: "", description: "", prompt: "" });
  const [systemPrompt, setSystemPrompt] =
    useState<JarvisSystemPrompt | null>(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleDraft, setRoleDraft] = useState('');
  const [roleSaving, setRoleSaving] = useState(false);

  function loadSkills() {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((data) => {
        setSkills(data);
        setLoading(false);
      });
  }

  function loadSystemPrompt() {
    fetch('/api/system-prompt')
      .then((response) => response.json())
      .then((data) => setSystemPrompt(data));
  }

  useEffect(() => {
    loadSkills();
    loadSystemPrompt();
  }, []);

  function openRoleEditor() {
    setRoleDraft(systemPrompt?.content || '');
    setRoleModalOpen(true);
  }

  async function saveRolePrompt() {
    setRoleSaving(true);
    const response = await fetch('/api/system-prompt', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: roleDraft }),
    });
    if (response.ok) {
      setSystemPrompt(await response.json());
      setRoleModalOpen(false);
    }
    setRoleSaving(false);
  }

  async function deleteRolePrompt() {
    if (!confirm('Supprimer le rôle permanent de Jarvis ?')) return;
    const response = await fetch('/api/system-prompt', {
      method: 'DELETE',
    });
    if (response.ok) {
      setSystemPrompt(await response.json());
    }
  }

  function openNew() {
    setEditing(null);
    setForm({ name: "", description: "", prompt: "" });
    setModalOpen(true);
  }

  function openEdit(skill: Skill) {
    setEditing(skill);
    setForm({ name: skill.name, description: skill.description, prompt: skill.prompt });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.name.trim() || !form.prompt.trim()) return;

    if (editing) {
      await fetch("/api/skills", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing.id, ...form }),
      });
    } else {
      await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    }

    setModalOpen(false);
    loadSkills();
  }

  async function handleDelete(id: string) {
    await fetch("/api/skills", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadSkills();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Chargement...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Skills</h1>
          <p className="text-slate-500 mt-1 text-sm">
            Cree des skills pour specialiser Jarvis selon tes besoins.
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nouveau skill
        </button>
      </div>

      <section className='bg-white rounded-xl border border-slate-200 p-5 mb-6'>
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div className='max-w-2xl'>
            <div className='flex items-center gap-2'>
              <h2 className='text-sm font-semibold text-slate-900'>
                Rôle système de Jarvis
              </h2>
              <span
                className={`text-[11px] rounded-full px-2 py-0.5 ${
                  systemPrompt?.content
                    ? 'bg-green-50 text-green-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {systemPrompt?.content ? 'Actif' : 'Désactivé'}
              </span>
            </div>
            <p className='text-xs text-slate-500 mt-1'>
              Injecté automatiquement dans chaque demande, avant le skill
              sélectionné.
            </p>
            <p className='text-xs text-slate-400 font-mono bg-slate-50 rounded-lg px-3 py-2 mt-3 line-clamp-4 whitespace-pre-line'>
              {systemPrompt?.content ||
                'Aucun rôle personnalisé. Jarvis utilise uniquement ses règles techniques de base.'}
            </p>
          </div>
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={openRoleEditor}
              className='px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50'
            >
              {systemPrompt?.content ? 'Modifier' : 'Créer le rôle'}
            </button>
            {systemPrompt?.content && (
              <button
                type='button'
                onClick={deleteRolePrompt}
                className='px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50'
              >
                Supprimer
              </button>
            )}
          </div>
        </div>
      </section>

      {skills.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
            </svg>
          </div>
          <p className="text-slate-500 text-sm">Aucun skill pour le moment.</p>
          <p className="text-slate-400 text-xs mt-1">Cree ton premier skill pour specialiser Jarvis.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col group"
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-900">{skill.name}</h3>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEdit(skill)}
                    className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(skill.id)}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>
              {skill.description && (
                <p className="text-xs text-slate-500 mb-3">{skill.description}</p>
              )}
              {skill.sourceUrl && (
                <a
                  href={skill.sourceUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-[11px] text-blue-600 hover:underline mb-3'
                >
                  Voir la source et la licence
                </a>
              )}
              <div className="mt-auto">
                <p className="text-[11px] text-slate-400 font-mono bg-slate-50 rounded-lg px-3 py-2 line-clamp-3">
                  {skill.prompt}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier le skill" : "Nouveau skill"}
        key={editing?.id || "new"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
            <input
              type="text"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Redacteur de posts"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <input
              type="text"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ex: Specialise en redaction de posts LinkedIn percutants"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Prompt</label>
            <textarea
              className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y min-h-[160px]"
              value={form.prompt}
              onChange={(e) => setForm({ ...form, prompt: e.target.value })}
              placeholder="Ex: Tu es un redacteur expert en posts LinkedIn. Tu ecris des posts concis, percutants, avec des hooks forts en premiere ligne..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={!form.name.trim() || !form.prompt.trim()}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {editing ? "Enregistrer" : "Creer"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title='Modifier le rôle système de Jarvis'
      >
        <div className='space-y-4'>
          <div>
            <div className='flex items-center justify-between gap-3 mb-1'>
              <label
                htmlFor='jarvis-system-prompt'
                className='block text-sm font-medium text-slate-700'
              >
                Prompt permanent
              </label>
              <span className='text-xs text-slate-400'>
                {roleDraft.length.toLocaleString('fr-FR')} / 30 000
              </span>
            </div>
            <textarea
              id='jarvis-system-prompt'
              value={roleDraft}
              maxLength={30_000}
              onChange={(event) => setRoleDraft(event.target.value)}
              className='w-full min-h-[420px] px-4 py-3 border border-slate-300 rounded-lg text-sm resize-y focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder='Décris ici le rôle permanent de Jarvis...'
            />
          </div>
          <p className='text-xs text-slate-500'>
            Ce rôle est appliqué à toutes les conversations. Les skills ajoutent
            ensuite leur processus spécialisé.
          </p>
          <div className='flex justify-end gap-3'>
            <button
              type='button'
              onClick={() => setRoleModalOpen(false)}
              className='px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg'
            >
              Annuler
            </button>
            <button
              type='button'
              onClick={saveRolePrompt}
              disabled={roleSaving || !roleDraft.trim()}
              className='px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50'
            >
              {roleSaving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
