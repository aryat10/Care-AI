// Talks to the Care-AI backend. Set VITE_API_URL to use a local server.
const API_URL = (import.meta.env.VITE_API_URL || 'https://care-ai-1.onrender.com').replace(/\/$/, '');

// The free-tier server can take up to a minute to wake up
const TIMEOUT_MS = 90_000;

const post = async <T>(path: string, body: unknown): Promise<T> => {
  const response = await fetch(`${API_URL}/api/openai/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
};

export const postSymptoms = async (message: string): Promise<string> =>
  (await post<{ advice: string }>('symptoms', { message })).advice;

export const getFirstAid = async (condition: string): Promise<string> =>
  (await post<{ firstAid: string }>('firstaid', { condition })).firstAid;

// Wakes the server when the page opens, so the first question is faster
export const wakeServer = () => {
  fetch(`${API_URL}/health`, { mode: 'no-cors' }).catch(() => undefined);
};
