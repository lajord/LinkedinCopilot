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
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">{"Stratégie"}</h1>
        <p className="text-slate-500 mt-1">
          {"Ton contexte stratégique. Tout ce que tu écris ici est envoyé au Copilot IA comme contexte."}
        </p>
      </div>

      <div className="space-y-6">
        {/* Objectif */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            Mon objectif
          </h2>
          <p className="text-xs text-slate-400 mb-3">
            Ce que tu vises, ton gros projet, ta vision.
          </p>
          <textarea
            className={`${textareaClass} h-32`}
            value={strategy.objective}
            onChange={(e) =>
              setStrategy({ ...strategy, objective: e.target.value })
            }
            placeholder="Ex: Devenir la référence francophone sur le product management en startup. Générer des leads pour mon activité de consulting..."
          />
        </div>

        {/* Stratégie / Détails */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            {"Stratégie & détails"}
          </h2>
          <p className="text-xs text-slate-400 mb-3">
            {"Ce que tu veux mettre en place : sujets, formats, fréquence, ton, approche."}
          </p>
          <textarea
            className={`${textareaClass} h-40`}
            value={strategy.strategy}
            onChange={(e) =>
              setStrategy({ ...strategy, strategy: e.target.value })
            }
            placeholder="Ex: Publier 3x/semaine. Alterner entre posts storytelling et posts éducatifs. Thèmes principaux : leadership, product discovery, croissance. Ton direct et authentique..."
          />
        </div>

        {/* ICP */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-1">
            ICP (Ideal Customer Profile)
          </h2>
          <p className="text-xs text-slate-400 mb-3">
            {"À qui tu t'adresses. Qui est ton client / lecteur idéal."}
          </p>
          <textarea
            className={`${textareaClass} h-32`}
            value={strategy.icp}
            onChange={(e) =>
              setStrategy({ ...strategy, icp: e.target.value })
            }
            placeholder="Ex: CTOs et VP Engineering de startups SaaS B2B (10-200 personnes). Ils cherchent à structurer leurs process produit et recruter les bons profils..."
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {saving ? "Enregistrement..." : "Sauvegarder"}
          </button>
          {saved && (
            <span className="text-sm text-green-600">
              {"Sauvegardé !"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
