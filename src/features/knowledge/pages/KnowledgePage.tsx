import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorState } from '@/components/feedback/states';
import { useToast } from '@/components/feedback/ToastProvider';
import { knowledgeApi, type KnowledgeArticle, type KnowledgeCategory } from '../api';
import { useKnowledgeArticles, useKnowledgeCategories, knowledgeKeys } from '../hooks';

export function KnowledgePage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const articles = useKnowledgeArticles();
  const categories = useKnowledgeCategories();
  const [catName, setCatName] = useState('');
  const [articleForm, setArticleForm] = useState({ title: '', content: '', categoryId: '' });
  const [showArticleForm, setShowArticleForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState<KnowledgeArticle | null>(null);
  const [editingCategory, setEditingCategory] = useState<KnowledgeCategory | null>(null);
  const [editCatName, setEditCatName] = useState('');

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: knowledgeKeys.articles });
    queryClient.invalidateQueries({ queryKey: knowledgeKeys.categories });
  };

  const createCategory = useMutation({
    mutationFn: () => knowledgeApi.createCategory({ name: catName }),
    onSuccess: () => { setCatName(''); invalidate(); toast.success('Category created'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateCategory = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => knowledgeApi.updateCategory(id, { name }),
    onSuccess: () => { setEditingCategory(null); invalidate(); toast.success('Category updated'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteCategory = useMutation({
    mutationFn: (id: string) => knowledgeApi.deleteCategory(id),
    onSuccess: () => { invalidate(); toast.success('Category deleted'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const createArticle = useMutation({
    mutationFn: () => knowledgeApi.createArticle({
      title: articleForm.title,
      content: articleForm.content,
      categoryId: articleForm.categoryId || undefined,
    }),
    onSuccess: () => {
      setArticleForm({ title: '', content: '', categoryId: '' });
      setShowArticleForm(false);
      invalidate();
      toast.success('Article created');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateArticle = useMutation({
    mutationFn: () => knowledgeApi.updateArticle(editingArticle!.id, {
      title: articleForm.title,
      content: articleForm.content,
      categoryId: articleForm.categoryId || null,
    }),
    onSuccess: () => {
      setEditingArticle(null);
      invalidate();
      toast.success('Article updated');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteArticle = useMutation({
    mutationFn: (id: string) => knowledgeApi.deleteArticle(id),
    onSuccess: () => { invalidate(); toast.success('Article deleted'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const publishArticle = useMutation({
    mutationFn: (article: KnowledgeArticle) => {
      const content = article.versions?.[0]?.content ?? '';
      return knowledgeApi.publishArticle(article.id, { title: article.title, content });
    },
    onSuccess: () => { invalidate(); toast.success('Article published'); },
    onError: (e: Error) => toast.error(e.message),
  });

  const isLoading = articles.isLoading || categories.isLoading;
  const isError = articles.isError || categories.isError;

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return <ErrorState onRetry={() => { articles.refetch(); categories.refetch(); }} />;
  }

  const articleList = articles.data ?? [];
  const categoryList = categories.data ?? [];

  const startEditArticle = (article: KnowledgeArticle) => {
    setEditingArticle(article);
    setArticleForm({
      title: article.title,
      content: article.versions?.[0]?.content ?? '',
      categoryId: article.categoryId ?? article.category?.id ?? '',
    });
    setShowArticleForm(false);
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Knowledge Base</h1>
            <p className="text-sm text-muted-foreground">Create, edit, and publish support articles</p>
          </div>
          <Button onClick={() => { setEditingArticle(null); setShowArticleForm(true); }}>
            <Plus className="h-4 w-4" /> New Article
          </Button>
        </div>

        {(showArticleForm || editingArticle) && (
          <Card className="space-y-3 p-5">
            <Input placeholder="Title" value={articleForm.title}
              onChange={(e) => setArticleForm((p) => ({ ...p, title: e.target.value }))} />
            <select className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={articleForm.categoryId}
              onChange={(e) => setArticleForm((p) => ({ ...p, categoryId: e.target.value }))}>
              <option value="">No category</option>
              {categoryList.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <textarea className="min-h-[120px] w-full rounded-md border border-border bg-background p-3 text-sm"
              placeholder="Article content..." value={articleForm.content}
              onChange={(e) => setArticleForm((p) => ({ ...p, content: e.target.value }))} />
            <div className="flex gap-2">
              <Button onClick={() => editingArticle ? updateArticle.mutate() : createArticle.mutate()}
                disabled={!articleForm.title || !articleForm.content}>
                {editingArticle ? 'Save Changes' : 'Create Article'}
              </Button>
              <Button variant="outline" onClick={() => { setShowArticleForm(false); setEditingArticle(null); }}>
                Cancel
              </Button>
            </div>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-1">
            <h2 className="mb-3 font-semibold">Categories</h2>
            <div className="mb-3 flex gap-2">
              <Input placeholder="New category" value={catName} onChange={(e) => setCatName(e.target.value)} />
              <Button size="sm" onClick={() => createCategory.mutate()} disabled={!catName.trim()}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <ul className="space-y-2 text-sm">
              {categoryList.map((cat) => (
                <li key={cat.id} className="flex items-center justify-between gap-2">
                  {editingCategory?.id === cat.id ? (
                    <div className="flex flex-1 gap-1">
                      <Input value={editCatName} onChange={(e) => setEditCatName(e.target.value)} className="h-8" />
                      <Button size="sm" onClick={() => updateCategory.mutate({ id: cat.id, name: editCatName })}>Save</Button>
                    </div>
                  ) : (
                    <>
                      <span>{cat.name}</span>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" className="h-7"
                          onClick={() => { setEditingCategory(cat); setEditCatName(cat.name); }}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 text-destructive"
                          onClick={() => { if (window.confirm('Delete category?')) deleteCategory.mutate(cat.id); }}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </>
                  )}
                </li>
              ))}
              {categoryList.length === 0 && <li className="text-muted-foreground">No categories</li>}
            </ul>
          </Card>

          <Card className="p-5 lg:col-span-2">
            <h2 className="mb-3 font-semibold">Articles</h2>
            <div className="space-y-3">
              {articleList.map((article) => (
                <div key={article.id} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{article.title}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{article.status}</Badge>
                      <Button variant="ghost" size="sm" onClick={() => startEditArticle(article)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {article.status !== 'PUBLISHED' && (
                        <Button variant="ghost" size="sm" onClick={() => publishArticle.mutate(article)}>
                          Publish
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="text-destructive"
                        onClick={() => { if (window.confirm('Delete article?')) deleteArticle.mutate(article.id); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {article.category && (
                    <p className="mt-1 text-xs text-muted-foreground">Category: {article.category.name}</p>
                  )}
                </div>
              ))}
              {articleList.length === 0 && (
                <p className="text-sm text-muted-foreground">No articles yet.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
