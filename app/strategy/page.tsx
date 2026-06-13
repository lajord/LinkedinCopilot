"use client";

import { useEffect, useState } from "react";
import { Strategy } from "@/lib/types";

export default function StrategyPage() {
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/strategy")
      .then((r) => r.json())
      .then((data) => {
        setStrategy(data);
        setLoading(false);
      });
  }, []);

  async function handleSave() {
    if (!strategy) return;
    setSaving(true);
    await fetch("/api/strategy", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(strategy),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (loading || !strategy) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Chargement...</div>
      </div>
    );
  }

  const textareaClass =
    "w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{"Context"}</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {"Ton contexte. Tout ce que tu écris ici est envoyé à Jarvis comme contexte."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="text-sm text-green-600">
              {"Sauvegardé !"}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? "Enregistrement..." : "Sauvegarder"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col">
        <h2 className="text-sm font-semibold text-slate-900 mb-0.5">
          {"Hypothèse & ICP"}
        </h2>
        <p className="text-xs text-slate-400 mb-3">
          {"Ton hypothèse de départ et ton client idéal."}
        </p>
        <textarea
          className={`${textareaClass} flex-1 min-h-[320px]`}
          value={strategy.context}
          onChange={(e) =>
            setStrategy({ ...strategy, context: e.target.value })
          }
          placeholder="Ex: Les SaaS founders perdent des utilisateurs car leur lifecycle email n'est pas setup. Mon ICP : founders SaaS techniques, produit déjà lancé..."
        />
      </div>
    </div>
  );
}
