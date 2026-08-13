import { apiRequest } from '@/lib/api/client';

export interface KnowledgeArticle {
  id: string;
  title: string;
  slug: string;
  status: string;
  visibility?: string;
  categoryId?: string | null;
  category?: { id: string; name: string } | null;
  versions?: Array<{ content: string; summary?: string | null }>;
}

export interface KnowledgeCategory {
  id: string;
  name: string;
  slug: string;
}

export const knowledgeApi = {
  listCategories() {
    return apiRequest<KnowledgeCategory[]>('/knowledge/categories');
  },

  createCategory(payload: { name: string; slug?: string }) {
    return apiRequest<KnowledgeCategory>('/knowledge/categories', { method: 'POST', body: payload });
  },

  updateCategory(id: string, payload: { name?: string; slug?: string }) {
    return apiRequest<KnowledgeCategory>(`/knowledge/categories/${id}`, { method: 'PATCH', body: payload });
  },

  deleteCategory(id: string) {
    return apiRequest<{ deleted: boolean }>(`/knowledge/categories/${id}`, { method: 'DELETE' });
  },

  listArticles() {
    return apiRequest<KnowledgeArticle[]>('/knowledge/articles');
  },

  getArticle(id: string) {
    return apiRequest<KnowledgeArticle>(`/knowledge/articles/${id}`);
  },

  createArticle(payload: {
    title: string;
    content: string;
    categoryId?: string;
    slug?: string;
    summary?: string;
    status?: string;
  }) {
    return apiRequest<KnowledgeArticle>('/knowledge/articles', { method: 'POST', body: payload });
  },

  updateArticle(id: string, payload: {
    title?: string;
    content?: string;
    categoryId?: string | null;
    status?: string;
    summary?: string;
  }) {
    return apiRequest<KnowledgeArticle>(`/knowledge/articles/${id}`, { method: 'PATCH', body: payload });
  },

  deleteArticle(id: string) {
    return apiRequest<{ deleted: boolean }>(`/knowledge/articles/${id}`, { method: 'DELETE' });
  },

  publishArticle(id: string, payload: { title: string; content: string; summary?: string }) {
    return apiRequest<KnowledgeArticle>(`/knowledge/articles/${id}/publish`, { method: 'POST', body: payload });
  },
};
