import type { Disease, Dog, ModelInput, HumanExposure, Reminder, Screening, User } from './types';

const fallbackHost = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const configured = process.env.NEXT_PUBLIC_API_URL?.trim();

export const API_URL = configured
  ? configured.replace(/\/$/, '')
  : fallbackHost === 'localhost' || fallbackHost === '127.0.0.1'
    ? 'http://localhost:8000'
    : `https://${fallbackHost.replace(/\.vercel\.app$/, '')}.onrender.com`;

type LoginResponse = { accessToken: string; user: User };

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
      cache: 'no-store'
    });
  } catch {
    throw new Error('Backend is not reachable. Check NEXT_PUBLIC_API_URL on Vercel or start the FastAPI server locally.');
  }

  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = body?.detail || body?.message || 'Request failed.';
    throw new Error(typeof message === 'string' ? message : 'Request failed.');
  }

  return body as T;
}

export function register(payload: { fullName: string; email: string; password: string; role: string }) {
  return request<User>('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}

export function login(email: string, password: string) {
  return request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export function getDogs(userId: string) {
  return request<Dog[]>(`/dogs?user_id=${encodeURIComponent(userId)}`);
}

export function addDog(dog: Partial<Dog>) {
  return request<Dog>('/dogs', { method: 'POST', body: JSON.stringify(dog) });
}

export function createScreening(payload: { userId: string; dogId: string; dogName: string; modelInput: ModelInput; humanExposure: HumanExposure; observation: string }) {
  return request<Screening>('/screenings', { method: 'POST', body: JSON.stringify(payload) });
}

export function getScreenings(userId?: string) {
  return request<Screening[]>(userId ? `/screenings?user_id=${encodeURIComponent(userId)}` : '/screenings');
}

export function getDiseases() {
  return request<Disease[]>('/diseases');
}

export function getModelInfo() {
  return request<{
    modelName: string;
    modelType: string;
    accuracy: number;
    macroPrecision: number;
    macroRecall: number;
    macroF1: number;
    classes: string[];
    status: string;
    disclaimer: string;
  }>('/model/info');
}

export function addReminder(reminder: Partial<Reminder>) {
  return request<Reminder>('/reminders', { method: 'POST', body: JSON.stringify(reminder) });
}

export function getReminders(userId: string) {
  return request<Reminder[]>(`/reminders?user_id=${encodeURIComponent(userId)}`);
}

export function getAdminAnalytics() {
  return request<{ totalUsers: number; totalDogs: number; totalScreenings: number; reviewCases: number; model: Awaited<ReturnType<typeof getModelInfo>> }>('/analytics/admin');
}
