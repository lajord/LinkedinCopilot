"use client";

import { useEffect, useState } from "react";
import { Post } from "@/lib/types";

function BarChart({
  data,
  maxValue,
  color,
  suffix,
}: {
  data: { label: string; value: number }[];
  maxValue: number;
  color: string;
  suffix?: string;
}) {
  return (
    <div className='space-y-2'>
      {data.map((item) => (
        <div key={item.label} className='flex items-center gap-3'>
          <span className='text-xs text-slate-500 w-28 text-right truncate'>
            {item.label}
          </span>
          <div className='flex-1 h-6 bg-slate-100 rounded-full overflow-hidden'>
            <div
              className={`h-full ${color} rounded-full transition-all`}
              style={{
                width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                minWidth: item.value > 0 ? '4px' : '0',
              }}
            />
          </div>
          <span className='text-xs font-medium text-slate-700 w-16'>
            {item.value.toLocaleString()}
            {suffix || ''}
          </span>
        </div>
      ))}
    </div>
  );
}

function engRate(likes: number, comments: number, impressions: number): string {
  if (impressions === 0) return '0';
  return (((likes + comments) / impressions) * 100).toFixed(2);
}

export default function AnalyticsPage() {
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

  if (posts.length === 0) {
    return (
      <div>
        <div className='mb-8'>
          <h1 className='text-2xl font-bold text-slate-900'>Analytics</h1>
          <p className='text-slate-500 mt-1'>
            Performances de tes publications LinkedIn
          </p>
        </div>
        <div className='bg-white rounded-xl border border-slate-200 p-12 text-center'>
          <p className='text-slate-500'>
            Ajoute des posts pour voir tes analytics.
          </p>
        </div>
      </div>
    );
  }

  // Performance by category
  const categoryStats: Record<
    string,
    { count: number; likes: number; impressions: number; reach: number; comments: number }
  > = {};
  posts.forEach((p) => {
    const key = p.category || "Sans catégorie";
    if (!categoryStats[key])
      categoryStats[key] = { count: 0, likes: 0, impressions: 0, reach: 0, comments: 0 };
    categoryStats[key].count++;
    categoryStats[key].likes += p.stats.likes;
    categoryStats[key].impressions += p.stats.impressions;
    categoryStats[key].reach += p.stats.reach || 0;
    categoryStats[key].comments += p.stats.comments;
  });

  // Performance by format
  const formatStats: Record<
    string,
    { count: number; likes: number; impressions: number; reach: number; comments: number }
  > = {};
  posts.forEach((p) => {
    if (!formatStats[p.format])
      formatStats[p.format] = { count: 0, likes: 0, impressions: 0, reach: 0, comments: 0 };
    formatStats[p.format].count++;
    formatStats[p.format].likes += p.stats.likes;
    formatStats[p.format].impressions += p.stats.impressions;
    formatStats[p.format].reach += p.stats.reach || 0;
    formatStats[p.format].comments += p.stats.comments;
  });

  // Performance by day of week
  const dayNames = [
    "Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi",
  ];
  const dayStats: Record<
    string,
    { count: number; likes: number; impressions: number; comments: number }
  > = {};
  posts.forEach((p) => {
    const day = dayNames[new Date(p.date).getDay()];
    if (!dayStats[day]) dayStats[day] = { count: 0, likes: 0, impressions: 0, comments: 0 };
    dayStats[day].count++;
    dayStats[day].likes += p.stats.likes;
    dayStats[day].impressions += p.stats.impressions;
    dayStats[day].comments += p.stats.comments;
  });

  // Monthly evolution
  const monthlyStats: Record<
    string,
    { count: number; likes: number; impressions: number; reach: number; comments: number }
  > = {};
  posts.forEach((p) => {
    const month = p.date.substring(0, 7);
    if (!monthlyStats[month])
      monthlyStats[month] = { count: 0, likes: 0, impressions: 0, reach: 0, comments: 0 };
    monthlyStats[month].count++;
    monthlyStats[month].likes += p.stats.likes;
    monthlyStats[month].impressions += p.stats.impressions;
    monthlyStats[month].reach += p.stats.reach || 0;
    monthlyStats[month].comments += p.stats.comments;
  });
  const sortedMonths = Object.keys(monthlyStats).sort();

  // Top posts by engagement
  const topPosts = [...posts]
    .sort((a, b) => {
      const engA = a.stats.impressions > 0 ? (a.stats.likes + a.stats.comments) / a.stats.impressions : 0;
      const engB = b.stats.impressions > 0 ? (b.stats.likes + b.stats.comments) / b.stats.impressions : 0;
      return engB - engA;
    })
    .slice(0, 5);

  const formatLabels: Record<string, string> = {
    text: "Texte",
    carousel: "Carrousel",
    poll: "Sondage",
    video: "Vidéo",
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-500 mt-1">
          Performances de tes publications LinkedIn
        </p>
      </div>

      {/* Monthly evolution */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-4">
          {"Évolution mensuelle"}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-2 px-2 text-slate-500 font-medium">Mois</th>
                <th className="text-right py-2 px-2 text-slate-500 font-medium">Posts</th>
                <th className="text-right py-2 px-2 text-slate-500 font-medium">Impressions</th>
                <th className="text-right py-2 px-2 text-slate-500 font-medium">Reach</th>
                <th className="text-right py-2 px-2 text-slate-500 font-medium">Likes</th>
                <th className="text-right py-2 px-2 text-slate-500 font-medium">Comm.</th>
                <th className="text-right py-2 px-2 text-slate-500 font-medium">Eng. %</th>
              </tr>
            </thead>
            <tbody>
              {sortedMonths.map((month) => {
                const s = monthlyStats[month];
                return (
                  <tr key={month} className="border-b border-slate-100 last:border-0">
                    <td className="py-2 px-2 font-medium">{month}</td>
                    <td className="py-2 px-2 text-right">{s.count}</td>
                    <td className="py-2 px-2 text-right">{s.impressions.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">{s.reach.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right">{s.likes}</td>
                    <td className="py-2 px-2 text-right">{s.comments}</td>
                    <td className="py-2 px-2 text-right text-blue-600 font-medium">
                      {engRate(s.likes, s.comments, s.impressions)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Category - Impressions moyennes */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-4">
            Impressions moyennes par catégorie
          </h2>
          <BarChart
            data={Object.entries(categoryStats).map(([label, s]) => ({
              label,
              value: s.count > 0 ? Math.round(s.impressions / s.count) : 0,
            }))}
            maxValue={Math.max(
              ...Object.values(categoryStats).map((s) =>
                s.count > 0 ? Math.round(s.impressions / s.count) : 0
              )
            )}
            color="bg-blue-500"
          />
        </div>

        {/* Category - Engagement rate */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-4">
            Taux d{"'"}engagement par catégorie
          </h2>
          <BarChart
            data={Object.entries(categoryStats).map(([label, s]) => ({
              label,
              value: s.impressions > 0
                ? parseFloat(((s.likes + s.comments) / s.impressions * 100).toFixed(2))
                : 0,
            }))}
            maxValue={Math.max(
              ...Object.values(categoryStats).map((s) =>
                s.impressions > 0
                  ? parseFloat(((s.likes + s.comments) / s.impressions * 100).toFixed(2))
                  : 0
              )
            )}
            color="bg-blue-400"
            suffix="%"
          />
        </div>

        {/* Format - Impressions moyennes */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-4">
            Impressions moyennes par format
          </h2>
          <BarChart
            data={Object.entries(formatStats).map(([label, s]) => ({
              label: formatLabels[label] || label,
              value: s.count > 0 ? Math.round(s.impressions / s.count) : 0,
            }))}
            maxValue={Math.max(
              ...Object.values(formatStats).map((s) =>
                s.count > 0 ? Math.round(s.impressions / s.count) : 0
              )
            )}
            color="bg-blue-600"
          />
        </div>

        {/* By day - Impressions moyennes */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-4">
            Impressions moyennes par jour
          </h2>
          <BarChart
            data={dayNames
              .filter((d) => dayStats[d])
              .map((d) => ({
                label: d,
                value: dayStats[d].count > 0
                  ? Math.round(dayStats[d].impressions / dayStats[d].count)
                  : 0,
              }))}
            maxValue={Math.max(
              ...Object.values(dayStats).map((s) =>
                s.count > 0 ? Math.round(s.impressions / s.count) : 0
              )
            )}
            color="bg-amber-500"
          />
        </div>
      </div>

      {/* Top posts */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-sm text-slate-500 uppercase tracking-wider mb-4">
          Top 5 posts (par taux d{"'"}engagement)
        </h2>
        <div className="space-y-3">
          {topPosts.map((post, i) => {
            const eng = post.stats.impressions > 0
              ? ((post.stats.likes + post.stats.comments) / post.stats.impressions * 100).toFixed(2)
              : "0";
            return (
              <div
                key={post.id}
                className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0"
              >
                <span className="text-lg font-bold text-slate-300 w-6">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {post.category && (
                      <span className="text-xs px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">
                        {post.category}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{post.date}</span>
                  </div>
                  <p className="text-sm text-slate-700 truncate">
                    {post.content.substring(0, 80)}
                  </p>
                  <div className="flex gap-3 text-xs text-slate-400 mt-1">
                    <span>{post.stats.impressions} impr.</span>
                    <span>{(post.stats.reach || 0)} reach</span>
                    <span>{post.stats.likes} likes</span>
                    <span>{post.stats.comments} comm.</span>
                    <span className="text-blue-600 font-medium">{eng}% eng.</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
