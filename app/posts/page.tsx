"use client";

import { useEffect, useState } from "react";
import { Post } from "@/lib/types";
import PostForm from "@/components/PostForm";
import PostCard from "@/components/PostCard";
import Modal from "@/components/Modal";

type SortKey = "date" | "likes" | "impressions" | "engagement";

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("date");
  const [filterFormat, setFilterFormat] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  function loadPosts() {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data) => {
        setPosts(data);
        setLoading(false);
      });
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Supprimer ce post ?")) return;
    await fetch(`/api/posts?id=${id}`, { method: "DELETE" });
    loadPosts();
  }

  function handleEdit(post: Post) {
    setEditingPost(post);
    setShowForm(true);
  }

  function handleSave() {
    setShowForm(false);
    setEditingPost(null);
    loadPosts();
  }

  function handleCloseForm() {
    setShowForm(false);
    setEditingPost(null);
  }

  const categories = [...new Set(posts.map((p) => p.category).filter(Boolean))];
  const formats = [...new Set(posts.map((p) => p.format))];

  let filtered = posts;
  if (filterFormat) filtered = filtered.filter((p) => p.format === filterFormat);
  if (filterCategory) filtered = filtered.filter((p) => p.category === filterCategory);

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "date":
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      case "likes":
        return b.stats.likes - a.stats.likes;
      case "impressions":
        return b.stats.impressions - a.stats.impressions;
      case "engagement": {
        const engA =
          a.stats.impressions > 0
            ? (a.stats.likes + a.stats.comments) / a.stats.impressions
            : 0;
        const engB =
          b.stats.impressions > 0
            ? (b.stats.likes + b.stats.comments) / b.stats.impressions
            : 0;
        return engB - engA;
      }
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Chargement...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Posts</h1>
          <p className="text-slate-500 mt-1">
            {posts.length} post{posts.length !== 1 ? "s" : ""} {"enregistré"}
            {posts.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => {
            setEditingPost(null);
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Nouveau post
        </button>
      </div>

      {/* Modal pour ajouter / modifier un post */}
      <Modal
        open={showForm}
        onClose={handleCloseForm}
        title={editingPost ? "Modifier le post" : "Ajouter un post"}
      >
        <PostForm
          key={editingPost?.id || "new"}
          post={editingPost}
          onSave={handleSave}
          onCancel={handleCloseForm}
        />
      </Modal>

      {/* Filters */}
      {posts.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          <select
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="date">Trier par date</option>
            <option value="likes">Trier par likes</option>
            <option value="impressions">Trier par impressions</option>
            <option value="engagement">Trier par engagement</option>
          </select>
          <select
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            value={filterFormat}
            onChange={(e) => setFilterFormat(e.target.value)}
          >
            <option value="">Tous formats</option>
            {formats.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          {categories.length > 0 && (
            <select
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">{"Toutes catégories"}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Posts list */}
      <div className="space-y-4">
        {sorted.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
        {sorted.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            {"Aucun post trouvé avec ces filtres."}
          </div>
        )}
      </div>
    </div>
  );
}
