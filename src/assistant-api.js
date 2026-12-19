import { useMutation } from '@tanstack/react-query';
import { queryClient } from './query.js';
import { markFollowUpDelivered } from './followup-state.js';

const env = import.meta.env || {};

// Backend base URL for the custom endpoints (/chat, /follow-up, /anon-identity).
export const defaultApiUrl = env.VITE_ASSISTANT_API_URL || 'https://qa-agent.up.railway.app';

// CopilotKit runtime is mounted by the FastAPI app at /api/copilotkit.
export const defaultRuntimeUrl = env.VITE_COPILOTKIT_RUNTIME_URL || `${defaultApiUrl.replace(/\/$/, '')}/api/copilotkit`;

const ANON_TOKEN_KEY = 'whysidhu:anon-identity';

// Option 2 per-visitor identity: fetch (once) and cache an HMAC-signed anonymous
// token the CopilotKit runtime verifies, so every visitor gets their own thread scope.
export const getAnonToken = async ({ apiUrl, fetcher = fetch } = {}) => {
  if (!apiUrl) throw new Error('apiUrl is required for anonymous identity');
  return queryClient.fetchQuery({
    queryKey: ['anon-identity', apiUrl],
    queryFn: () => fetchAnonIdentity({ apiUrl, fetcher }),
  });
}

const fetchAnonIdentity = async ({ apiUrl, fetcher }) => {
  try {
    const stored = globalThis.localStorage?.getItem(ANON_TOKEN_KEY);
    if (stored) return stored;
  } catch { /* storage unavailable (private mode, tests) */ }
  const response = await fetcher(`${apiUrl.replace(/\/$/, '')}/anon-identity`, { method: 'POST' });
  if (!response.ok) throw new Error('Could not obtain an anonymous identity.');
  const result = await response.json().catch(() => ({}));
  if (typeof result.token !== 'string' || !result.token) throw new Error('Invalid anonymous identity response.');
  try {
    globalThis.localStorage?.setItem(ANON_TOKEN_KEY, result.token);
  } catch { /* storage unavailable */ }
  return result.token;
}

export const clearAnonToken = () => {
  queryClient.removeQueries({ queryKey: ['anon-identity'] });
  try {
    globalThis.localStorage?.removeItem(ANON_TOKEN_KEY);
  } catch { /* storage unavailable */ }
}

// Follow-up email submission as a mutation: pending/error/success come from
// TanStack Query instead of hand-rolled status state.
export const useFollowUpMutation = () => useMutation({
  mutationFn: ({ question, email }) => sendFollowUp({ question, email, idempotencyKey: crypto.randomUUID() }, { apiUrl: defaultApiUrl }),
  onSuccess: () => markFollowUpDelivered(),
});

// Self-heal stale identities: a cached token can outlive the backend secret
// that signed it (server restart with a different ANON_IDENTITY_SECRET), which
// makes the runtime answer 401. On that 401, drop the token, mint a fresh one,
// and retry the request once so the visitor never sees a dead chat.
const nativeFetch = globalThis.fetch?.bind(globalThis);
if (nativeFetch) {
  globalThis.fetch = async (input, init) => {
    const response = await nativeFetch(input, init);
    try {
      const url = typeof input === 'string' ? input : input.url;
      if (response.status === 401 && /\/api\/copilotkit\//.test(url) && init && init.headers) {
        clearAnonToken();
        const headers = new Headers(init.headers);
        headers.set('Authorization', `Bearer ${await getAnonToken({ apiUrl: defaultApiUrl })}`);
        return await nativeFetch(input, { ...init, headers });
      }
    } catch { /* heal is best-effort */ }
    return response;
  };
}

export const sendFollowUp = async ({ question, email, idempotencyKey }, { apiUrl, signal, fetcher = fetch }) => {
  const response = await fetcher(`${apiUrl.replace(/\/$/, '')}/follow-up`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, email, idempotency_key: idempotencyKey }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error('Email follow-up is unavailable.');
    error.requestId = response.headers.get('X-Request-ID');
    throw error;
  }
  if (typeof result.message !== 'string' || !result.message.trim()) throw new Error('Empty confirmation');
  return result.message;
}
