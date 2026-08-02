"use client";

import { useEffect, useState } from "react";
import { Post } from "@/lib/types";
import Link from "next/link";

export default function Dashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data) => {
        setPosts(data);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Chargement...</div>
      </div>
    );
  }

  const totalPosts = posts.length;
  const totalImpressions = posts.reduce((s, p) => s + p.stats.impressions, 0);
  const totalLikes = posts.reduce((s, p) => s + p.stats.likes, 0);
  const totalComments = posts.reduce((s, p) => s + p.stats.comments, 0);
  const avgEngagement =
    totalPosts > 0 && totalImpressions > 0
      ? (((totalLikes + totalComments) / totalImpressions) * 100).toFixed(2)
      : "0";

  const sortedByEngagement = [...posts].sort(
    (a, b) =>
      b.stats.likes +
      b.stats.comments * 2 -
      (a.stats.likes + a.stats.comments * 2)
  );
  const bestPost = sortedByEngagement[0];
  const recentPosts = [...posts]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const stats = [
    { label: "Posts", value: totalPosts, color: "bg-blue-500" },
    {
      label: "Impressions",
      value: totalImpressions.toLocaleString(),
      color: "bg-blue-400",
    },
    { label: "Likes", value: totalLikes.toLocaleString(), color: "bg-blue-500" },
    {
      label: "Taux engagement",
      value: `${avgEngagement}%`,
      color: "bg-blue-600",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Aperçu</h1>
        <p className="text-slate-500 mt-1">
          {"L’essentiel de tes performances éditoriales"}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-slate-200 p-5"
          >
            <div className="flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full ${stat.color}`} />
              <span className="text-sm text-slate-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      {totalPosts === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-500 mb-4">
            {"Aucun post enregistré. Commence par ajouter tes posts LinkedIn."}
          </p>
          <Link
            href="/posts"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Ajouter un post
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Best Post */}
          {bestPost && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-3">
                Meilleur post
              </h2>
              <p className="text-sm text-slate-700 line-clamp-3 mb-3">
                {bestPost.content}
              </p>
              <div className="flex gap-4 text-xs text-slate-500">
                <span>{bestPost.stats.likes} likes</span>
                <span>{bestPost.stats.comments} commentaires</span>
                <span>{bestPost.stats.impressions} impressions</span>
              </div>
            </div>
          )}

          {/* Recent Posts */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-3">
              Derniers posts
            </h2>
            {recentPosts.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun post</p>
            ) : (
              <div className="space-y-3">
                {recentPosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-slate-700 truncate">
                        {post.content.substring(0, 80)}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {post.date} &middot;{" "}
                        <span className="capitalize">{post.format}</span>
                      </p>
                    </div>
                    <span className="text-xs text-slate-500 whitespace-nowrap">
                      {post.stats.likes} likes
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
