"use client";

import { useState, useEffect } from "react";
import { Post } from "@/lib/types";

interface PostFormProps {
  post?: Post | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function PostForm({ post, onSave, onCancel }: PostFormProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [form, setForm] = useState({
    content: post?.content || "",
    date: post?.date || new Date().toISOString().split("T")[0],
    format: post?.format || "text",
    category: post?.category || "",
    notes: post?.notes || "",
    impressions: post?.stats.impressions || 0,
    reach: post?.stats.reach || 0,
    likes: post?.stats.likes || 0,
    comments: post?.stats.comments || 0,
    shares: post?.stats.shares || 0,
    clicks: post?.stats.clicks || 0,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => setCategories(data));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const body = {
      content: form.content,
      date: form.date,
      format: form.format,
      category: form.category,
      notes: form.notes,
      stats: {
        impressions: Number(form.impressions),
        reach: Number(form.reach),
        likes: Number(form.likes),
        comments: Number(form.comments),
        shares: Number(form.shares),
        clicks: Number(form.clicks),
      },
    };

    if (post) {
      await fetch(`/api/posts?id=${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } else {
      await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }

    setSaving(false);
    onSave();
  }

  const inputClass =
    "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>Contenu du post</label>
        <textarea
          className={`${inputClass} h-32 resize-y`}
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          placeholder="Colle ici le texte de ton post LinkedIn..."
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClass}>Date</label>
          <input
            type="date"
            className={inputClass}
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Format</label>
          <select
            className={inputClass}
            value={form.format}
            onChange={(e) => setForm({ ...form, format: e.target.value as "text" | "carousel" | "poll" | "video" })}
          >
            <option value="text">Texte</option>
            <option value="carousel">Carrousel</option>
            <option value="poll">Sondage</option>
            <option value="video">{"Vidéo"}</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>{"Catégorie"}</label>
          <select
            className={inputClass}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="">-- Choisir --</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={`${labelClass} mb-2`}>Statistiques</label>
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
          {(
            [
              ["impressions", "Impressions"],
              ["reach", "Reach"],
              ["likes", "Likes"],
              ["comments", "Commentaires"],
              ["shares", "Partages"],
              ["clicks", "Clics"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs text-slate-500 mb-1">
                {label}
              </label>
              <input
                type="text"
                inputMode="numeric"
                className={inputClass}
                value={form[key]}
                onChange={(e) =>
                  setForm({ ...form, [key]: parseInt(e.target.value) || 0 })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Notes personnelles</label>
        <textarea
          className={`${inputClass} h-20 resize-y`}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder="Tes observations, hypothèses..."
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {saving ? "Enregistrement..." : post ? "Mettre à jour" : "Ajouter"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
