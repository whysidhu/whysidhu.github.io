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
  return result.answer;
}
