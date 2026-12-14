import type {
  CreateNoteParams,
  FetchNotesParams,
  FetchNotesResponse,
  Note,
} from '@/types/note';
import type { User } from '@/types/user';
import { api } from './api';

export interface AuthRequest {
  email: string;
  password: string;
}

export interface CheckSessionResponse {
  success: boolean;
}

export interface UpdateMeRequest {
  username: string;
}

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
  });
  return data;
};

export const fetchNoteById = async (id: string): Promise<Note> => {
  const { data } = await api.get<Note>(`/notes/${id}`);
  return data;
};

export const createNote = async (note: CreateNoteParams): Promise<Note> => {
  const { data } = await api.post<Note>('/notes', note);
  return data;
};

export const deleteNote = async (id: string): Promise<Note> => {
  const { data } = await api.delete<Note>(`/notes/${id}`);
  return data;
};

export const register = async (body: AuthRequest): Promise<User> => {
  const { data } = await api.post<User>('/auth/register', body);
  return data;
};

export const login = async (body: AuthRequest): Promise<User> => {
  const { data } = await api.post<User>('/auth/login', body);
  return data;
};

export const logout = async (): Promise<void> => {
  await api.post('/auth/logout');
};

export const checkSession = async (): Promise<boolean> => {
  const { data } = await api.get<CheckSessionResponse>('/auth/session');
  return data.success;
};

export const getMe = async (): Promise<User> => {
  const { data } = await api.get<User>('/users/me');
  return data;
};

export const updateMe = async (body: UpdateMeRequest): Promise<User> => {
  const { data } = await api.patch<User>('/users/me', body);
  return data;
};
