import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearAnonToken, getAnonToken, sendFollowUp } from '../src/assistant-api.js';

test('sendFollowUp preserves the idempotent email follow-up contract', async () => {
  const deliveries = [];
  const message = await sendFollowUp({ question: 'what is your college', email: 'visitor@example.com', idempotencyKey: 'key-1' }, {
    apiUrl: 'https://agent.example/',
    fetcher: async (url, options) => {
      deliveries.push({ url, method: options.method, body: JSON.parse(options.body) });
      return Response.json({ message: 'Your question was sent to Siddharth.' });
    },
  });
  assert.equal(message, 'Your question was sent to Siddharth.');
  assert.equal(deliveries.length, 1);
  assert.equal(deliveries[0].url, 'https://agent.example/follow-up');
  assert.equal(deliveries[0].method, 'POST');
  assert.deepEqual(deliveries[0].body, { question: 'what is your college', email: 'visitor@example.com', idempotency_key: 'key-1' });
});

test('getAnonToken fetches the signed anonymous identity once and caches it', async () => {
  clearAnonToken();
  let calls = 0;
  const options = {
    apiUrl: 'https://agent.example/',
    fetcher: async (url, init) => {
      calls++;
      assert.equal(url, 'https://agent.example/anon-identity');
      assert.equal(init.method, 'POST');
      return Response.json({ token: 'visitor-token', user_id: 'visitor-id' });
    },
  };
  assert.equal(await getAnonToken(options), 'visitor-token');
  assert.equal(await getAnonToken(options), 'visitor-token');
  assert.equal(calls, 1);
});

test('getAnonToken surfaces backend failures', async () => {
  clearAnonToken();
  await assert.rejects(getAnonToken({ apiUrl: 'https://agent.example', fetcher: async () => Response.json({ detail: 'nope' }, { status: 503 }) }), /anonymous identity/i);
});
