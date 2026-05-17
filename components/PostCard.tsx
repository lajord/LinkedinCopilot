"use client";

import { Post } from "@/lib/types";

interface PostCardProps {
  post: Post;
  onEdit: (post: Post) => void;
  onDelete: (id: string) => void;
}

export default function PostCard({ post, onEdit, onDelete }: PostCardProps) {
  const engagement =
    post.stats.impressions > 0
      ? (
          ((post.stats.likes + post.stats.comments) / post.stats.impressions) *
          100
        ).toFixed(2)
      : "0";

  const formatLabels: Record<string, string> = {
    text: "Texte",
    carousel: "Carrousel",
    poll: "Sondage",
    video: "Vidéo",
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {formatLabels[post.format] || post.format}
          </span>
          {post.category && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
              {post.category}
            </span>
          )}
          <span className="text-xs text-slate-400">{post.date}</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(post)}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Modifier"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(post.id)}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Supprimer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-700 whitespace-pre-line line-clamp-4 mb-3">
        {post.content}
      </p>

      {post.notes && (
        <p className="text-xs text-slate-400 italic mb-3">
          Note: {post.notes}
        </p>
      )}

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 pt-3 border-t border-slate-100">
        <span>{post.stats.impressions.toLocaleString()} impr.</span>
        <span>{(post.stats.reach || 0).toLocaleString()} reach</span>
        <span>{post.stats.likes} likes</span>
        <span>{post.stats.comments} comm.</span>
        <span>{post.stats.shares} partages</span>
        <span>{post.stats.clicks} clics</span>
        <span className="font-medium text-blue-600">{engagement}% eng.</span>
      </div>
    </div>
  );
}
