import { useState } from 'react';
import { defaultApiUrl, sendFollowUp } from '../assistant-api';
import { isFollowUpDelivered, markFollowUpDelivered } from '../followup-state';

// Inline email capture shown after an "no exact answer" reply. Mirrors the
// chat composer: one pill, round send button inside.
export default function FollowUpForm({ question }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  if (status === 'sent') return <p className="assistant-confirm">Your question and email are on their way to Siddharth.</p>;
  async function submit(event) {
    event.preventDefault();
    if (status === 'sending' || isFollowUpDelivered()) return;
    setStatus('sending');
    try {
      await sendFollowUp({ question: question || '(asked in chat)', email, idempotencyKey: crypto.randomUUID() }, { apiUrl: defaultApiUrl });
      markFollowUpDelivered();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }
  return <form className="assistant-followup" onSubmit={submit} aria-busy={status === 'sending'}>
    <input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder={status === 'sending' ? 'Sending…' : 'Your email address…'} aria-label="Your email address" readOnly={status === 'sending'} required />
    <button type="submit" disabled={status === 'sending'} aria-label={status === 'sending' ? 'Sending your question' : 'Send follow-up'}>{status === 'sending' ? '···' : status === 'error' ? '↻' : '↗'}</button>
  </form>;
}