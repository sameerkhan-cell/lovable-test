import { useQuery } from '@tanstack/react-query';
import { knowledgeApi } from './api';

export const knowledgeKeys = {
  articles: ['knowledge', 'articles'] as const,
  categories: ['knowledge', 'categories'] as const,
};

export function useKnowledgeArticles() {
  return useQuery({
    queryKey: knowledgeKeys.articles,
    queryFn: () => knowledgeApi.listArticles(),
  });
}

export function useKnowledgeCategories() {
  return useQuery({
    queryKey: knowledgeKeys.categories,
    queryFn: () => knowledgeApi.listCategories(),
  });
}
