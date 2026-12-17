import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askAgent } from '../src/assistant-api.js';

test('preserves the Python agent request and answer contract', async () => {
  const answer = await askAgent('What are you learning?', {
    apiUrl: 'https://agent.example/',
    fetcher: async (url, options) => {
      assert.equal(url, 'https://agent.example/chat');
      assert.equal(options.method, 'POST');
      assert.deepEqual(JSON.parse(options.body), { question: 'What are you learning?' });
      return Response.json({ answer: 'Python foundations' });
    },
  });
  assert.deepEqual(answer, { answer: 'Python foundations', needsEmail: false });
});

test('preserves request IDs without exposing backend error details', async () => {
  await assert.rejects(askAgent('Hello', {
    apiUrl: 'https://agent.example',
    fetcher: async () => Response.json({ detail: 'Internal details' }, { status: 503, headers: { 'X-Request-ID': 'abc123' } }),
  }), error => error.requestId === 'abc123' && !error.message.includes('Internal details'));
});

test('rejects malformed and empty answers', async () => {
  for (const answer of ['', ' ', null, {}]) {
    await assert.rejects(askAgent('Hello', { apiUrl: 'https://agent.example', fetcher: async () => Response.json({ answer }) }));
  }
});
