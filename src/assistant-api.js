export async function askAgent(question, { apiUrl, signal, fetcher = fetch }) {
  const response = await fetcher(`${apiUrl.replace(/\/$/, '')}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
    signal,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error('The portfolio guide is unavailable.');
    error.requestId = response.headers.get('X-Request-ID');
    throw error;
  }
  if (typeof result.answer !== 'string' || !result.answer.trim()) throw new Error('Empty answer');
  return { answer: result.answer, needsEmail: result.needs_email === true };
}

export async function sendFollowUp({ question, email, idempotencyKey }, { apiUrl, signal, fetcher = fetch }) {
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
