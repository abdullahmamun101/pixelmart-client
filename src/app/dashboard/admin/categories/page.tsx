"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Category = { _id: string; name: string; slug: string; isActive: boolean; createdAt: string };

async function readResponse(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "Something went wrong.");
  return body;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/categories", { credentials: "include" });
      const body = await readResponse(response);
      setCategories(body.categories || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load categories.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/admin/categories", { credentials: "include" });
        const body = await readResponse(response);
        if (!cancelled) setCategories(body.categories || []);
      } catch (loadError) {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : "Unable to load categories.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const submitCategory = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const response = await fetch(editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name }),
      });
      await readResponse(response);
      toast.success(editingId ? "Category updated." : "Category added.");
      setName("");
      setEditingId(null);
      await loadCategories();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Unable to save category.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStatus = async (category: Category) => {
    try {
      const response = await fetch(`/api/admin/categories/${category._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive: !category.isActive }),
      });
      await readResponse(response);
      toast.success(category.isActive ? "Category deactivated." : "Category activated.");
      await loadCategories();
    } catch (statusError) {
      toast.error(statusError instanceof Error ? statusError.message : "Unable to update status.");
    }
  };

  return <section className="space-y-6">
    <div><h1 className="text-3xl font-semibold tracking-tight">Categories</h1><p className="mt-2 text-muted-foreground">Manage the marketplace categories.</p></div>
    <form onSubmit={submitCategory} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row">
      <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Category name" maxLength={100} required className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
      <Button type="submit" disabled={isSaving}>{editingId ? <Pencil className="size-4" /> : <Plus className="size-4" />}{isSaving ? "Saving..." : editingId ? "Save changes" : "Add category"}</Button>
      {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setName(""); }}>Cancel</Button>}
    </form>
    {isLoading ? <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">Loading categories...</div> : error ? <div className="rounded-xl border border-destructive/30 p-8 text-center text-destructive">{error}<div className="mt-3"><Button type="button" variant="outline" onClick={() => void loadCategories()}>Try again</Button></div></div> : categories.length === 0 ? <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">No categories yet.</div> : <div className="overflow-x-auto rounded-xl border border-border"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-muted/60 text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Name</th><th className="px-4 py-3 font-medium">Slug</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Created</th><th className="px-4 py-3 text-right font-medium">Actions</th></tr></thead><tbody className="divide-y divide-border">{categories.map((category) => <tr key={category._id}><td className="px-4 py-3 font-medium">{category.name}</td><td className="px-4 py-3 text-muted-foreground">{category.slug}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-xs font-medium ${category.isActive ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>{category.isActive ? "Active" : "Inactive"}</span></td><td className="px-4 py-3 text-muted-foreground">{new Date(category.createdAt).toLocaleDateString()}</td><td className="px-4 py-3"><div className="flex justify-end gap-2"><Button type="button" variant="outline" size="sm" onClick={() => { setEditingId(category._id); setName(category.name); }}><Pencil className="size-4" />Edit</Button><Button type="button" variant="outline" size="sm" onClick={() => void toggleStatus(category)}><Power className="size-4" />{category.isActive ? "Deactivate" : "Activate"}</Button></div></td></tr>)}</tbody></table></div>}
  </section>;
}
