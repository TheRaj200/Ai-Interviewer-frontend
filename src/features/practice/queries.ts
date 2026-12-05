import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuthSession } from '../auth/client';

export type Topic = { slug: string; name: string; description: string; order: number };
export type Question = { id: string; title: string; topicSlug: string; difficulty: 'easy' | 'medium' | 'hard'; kind: 'theory' | 'coding' | 'debugging'; version: number };
export type QuestionDetail = Question & { prompt: string; answer: string; samples?: {input:string;expected:string}[] };
export type QuestionPage = { data: Question[]; nextCursor: string | null };

export function useTopics() {
  const { data } = useAuthSession();
  return useQuery({ queryKey: ['topics', data?.user?.id], enabled: !!data, queryFn: ({ signal }) => api<{ data: Topic[] }>('/topics', signal) });
}

export function useQuestions(params: string) {
  const { data } = useAuthSession();
  return useQuery({ queryKey: ['practice', data?.user?.id, params], enabled: !!data, queryFn: ({ signal }) => api<QuestionPage>('/practice/questions?' + params, signal) });
}

export function isQuestionId(id:string){return /^[a-f0-9]{24}$/i.test(id);}

export function useQuestion(id: string) {
  const { data } = useAuthSession();
  return useQuery({ queryKey: ['question', data?.user?.id, id], enabled: !!data && isQuestionId(id), queryFn: ({ signal }) => api<{ data: QuestionDetail }>('/practice/questions/' + encodeURIComponent(id), signal) });
}
