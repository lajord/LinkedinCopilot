'use client';

import { useEffect, useState } from 'react';
import { ContextDocument } from '@/lib/types';
import Modal from '@/components/Modal';

const EMPTY_FORM = { title: '', content: '', enabled: true };

export default function ContextDocumentsPanel() {
  const [documents, setDocuments] = useState<ContextDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ContextDocument | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadDocuments() {
    try {
      const response = await fetch('/api/documents');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Chargement impossible');
      setDocuments(Array.isArray(data) ? data : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Chargement impossible');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch('/api/documents')
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Chargement impossible');
        if (!cancelled) setDocuments(Array.isArray(data) ? data : []);
      })
      .catch((reason) => {
        if (!cancelled) {
          setError(
            reason instanceof Error ? reason.message : 'Chargement impossible'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function openNew() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError('');
    setModalOpen(true);
  }

  function openEdit(document: ContextDocument) {
    setEditing(document);
    setForm({
      title: document.title,
      content: document.content,
      enabled: document.enabled,
    });
    setError('');
    setModalOpen(true);
  }

  async function saveDocument() {
    if (!form.title.trim() || !form.content.trim()) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/documents', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, id: editing?.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Sauvegarde impossible');
      setModalOpen(false);
      await loadDocuments();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sauvegarde impossible');
    } finally {
      setSaving(false);
    }
  }

  async function toggleDocument(document: ContextDocument) {
    setError('');
    try {
      const response = await fetch('/api/documents', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...document, enabled: !document.enabled }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Modification impossible');
      setDocuments((current) =>
        current.map((item) => (item.id === data.id ? data : item))
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Modification impossible');
    }
  }

  async function removeDocument(document: ContextDocument) {
    if (!confirm(`Supprimer la feuille « ${document.title} » ?`)) return;
    setError('');
    try {
      const response = await fetch('/api/documents', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: document.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Suppression impossible');
      setDocuments((current) => current.filter((item) => item.id !== document.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Suppression impossible');
    }
  }

  return (
    <section className='bg-white rounded-xl border border-slate-200 p-5 mb-6'>
      <div className='flex flex-wrap items-start justify-between gap-4 mb-4'>
        <div>
          <div className='flex items-center gap-2'>
            <h2 className='font-semibold text-sm text-slate-500 uppercase tracking-wider'>
              Contextes
            </h2>
            <span className='text-xs rounded-full bg-slate-100 text-slate-500 px-2 py-0.5'>
              {documents.filter((document) => document.enabled).length} actifs
            </span>
          </div>
          <p className='text-sm text-slate-500 mt-1'>
            Ces feuilles sont consultables par Jarvis.
          </p>
        </div>
        <button
          type='button'
          onClick={openNew}
          className='px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors'
        >
          + Ajouter du contexte
        </button>
      </div>

      {error && (
        <p className='mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600'>
          {error}
        </p>
      )}

      {loading ? (
        <p className='text-sm text-slate-400 py-5'>Chargement des documents...</p>
      ) : documents.length === 0 ? (
        <button
          type='button'
          onClick={openNew}
          className='w-full rounded-xl border border-dashed border-slate-300 p-8 text-center hover:border-blue-400 hover:bg-blue-50/40 transition-colors'
        >
          <span className='block text-sm font-medium text-slate-700'>
            Ajoute ton premier contexte
          </span>
          <span className='block text-xs text-slate-400 mt-1'>
            Offre, ICP, étude, notes, idées ou informations métier.
          </span>
        </button>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3'>
          {documents.map((document) => (
            <article
              key={document.id}
              className='rounded-xl border border-slate-200 p-4 flex flex-col min-h-40'
            >
              <div className='flex items-start justify-between gap-3'>
                <div className='min-w-0'>
                  <h3 className='font-medium text-sm text-slate-900 truncate'>
                    {document.title}
                  </h3>
                  <p className='text-[11px] text-slate-400 mt-0.5'>
                    {document.content.length.toLocaleString('fr-FR')} caractères
                  </p>
                </div>
                <button
                  type='button'
                  onClick={() => toggleDocument(document)}
                  className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-medium ${
                    document.enabled
                      ? 'bg-green-50 text-green-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {document.enabled ? 'Actif' : 'Inactif'}
                </button>
              </div>
              <p className='text-xs text-slate-500 mt-3 line-clamp-4 whitespace-pre-line'>
                {document.content}
              </p>
              <div className='flex gap-2 mt-auto pt-4'>
                <button
                  type='button'
                  onClick={() => openEdit(document)}
                  className='text-xs font-medium text-blue-600 hover:text-blue-800'
                >
                  Ouvrir
                </button>
                <button
                  type='button'
                  onClick={() => removeDocument(document)}
                  className='text-xs font-medium text-slate-400 hover:text-red-600'
                >
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Modifier le contexte' : 'Ajouter du contexte'}
      >
        <div className='space-y-4'>
          <div>
            <label htmlFor='document-title' className='block text-sm font-medium text-slate-700 mb-1'>
              Titre
            </label>
            <input
              id='document-title'
              value={form.title}
              maxLength={160}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              className='w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder='Ex : Mon offre, étude marché, notes client...'
            />
          </div>
          <div>
            <div className='flex justify-between gap-3 mb-1'>
              <label htmlFor='document-content' className='block text-sm font-medium text-slate-700'>
                Contexte
              </label>
              <span className='text-xs text-slate-400'>
                {form.content.length.toLocaleString('fr-FR')} / 50 000
              </span>
            </div>
            <textarea
              id='document-content'
              value={form.content}
              maxLength={50_000}
              onChange={(event) => setForm({ ...form, content: event.target.value })}
              className='w-full min-h-80 px-4 py-3 border border-slate-300 rounded-lg text-sm resize-y focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder='Colle ou écris ici toutes les informations que l’assistant doit connaître...'
            />
          </div>
          <label className='flex items-center gap-2 text-sm text-slate-600'>
            <input
              type='checkbox'
              checked={form.enabled}
              onChange={(event) => setForm({ ...form, enabled: event.target.checked })}
            />
            Utiliser cette feuille dans Jarvis
          </label>
          <div className='flex justify-end gap-3'>
            <button
              type='button'
              onClick={() => setModalOpen(false)}
              className='px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg'
            >
              Annuler
            </button>
            <button
              type='button'
              onClick={saveDocument}
              disabled={saving || !form.title.trim() || !form.content.trim()}
              className='px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50'
            >
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
