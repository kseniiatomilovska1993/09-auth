import { cookies } from 'next/headers';
import type { AxiosResponse } from 'axios';
import type { FetchNotesParams, FetchNotesResponse, Note } from '@/types/note';
import type { User } from '@/types/user';
import { api } from './api';

export interface CheckSessionResponse {
  success: boolean;
}

const getCookieHeader = async () => {
  const cookieStore = await cookies();
  return { Cookie: cookieStore.toString() };
};

export const fetchNotes = async ({
  page,
  perPage = 12,
  search = '',
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> => {
  const { data } = await api.get<FetchNotesResponse>('/notes', {
    params: {
      page,
      perPage,
      ...(search.trim() && { search: search.trim() }),
      ...(tag && tag !== 'all' && { tag }),
    },
    headers: await getCookieHeader(),
  });
  return data;
};

export const fetchNoteById = async (id: string): Promise<Note> => {
  const { data } = await api.get<Note>(`/notes/${id}`, {
    headers: await getCookieHeader(),
  });
  return data;
};

export const getMe = async (): Promise<User> => {
  const { data } = await api.get<User>('/users/me', {
    headers: await getCookieHeader(),
  });
  return data;
};

// Returns the full response: proxy.ts needs its set-cookie header.
export const checkSession = async (): Promise<
  AxiosResponse<CheckSessionResponse>
> => {
  return api.get<CheckSessionResponse>('/auth/session', {
    headers: await getCookieHeader(),
  });
};
