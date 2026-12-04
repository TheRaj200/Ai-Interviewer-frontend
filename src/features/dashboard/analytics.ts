import {useQuery} from '@tanstack/react-query';
import {useAuthSession} from '../auth/client';
import {interviewRequest} from '../interview/api';
import type {Selection} from '../interview/api';
import {api} from '../../lib/api';
export type Analytics={completed:number;terminated:number;assessed:number;average:number|null;streak:number;timezone:string;topics:{topicSlug:string;completed:number;assessed:number;average:number|null}[];trend:{date:string;topicSlug:string;percentage:number}[];recommendation:{topicSlug:string;reason:string}|null;truncated:boolean;windowLimit:number};
export type HistoryRow={id:string;selection:Selection;status:'submitted'|'terminated';createdAt:string;finishedAt:string|null;reason:string|null;title:string|null;score:{value:number;max:number}|null};
export function useAnalytics(){const {data}=useAuthSession();return useQuery({queryKey:['analytics',data?.user.id],enabled:!!data,staleTime:0,queryFn:({signal})=>interviewRequest<Analytics>('/interviews/analytics','GET',undefined,signal)});}
export function useHistory(cursor:string){const {data}=useAuthSession();return useQuery({queryKey:['history',data?.user.id,cursor],enabled:!!data,staleTime:0,queryFn:({signal})=>api<{data:HistoryRow[];nextCursor:string|null}>('/interviews/history?limit=20'+(cursor?'&cursor='+encodeURIComponent(cursor):''),signal)});}
