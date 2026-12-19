import { useState } from 'react';
import { useFollowUpMutation } from '../assistant-api';
import { isFollowUpDelivered } from '../followup-state';

const FollowUpForm = ({ question }) => {
  const [email, setEmail] = useState('');
  const mutation = useFollowUpMutation();
  const status = mutation.isPending ? 'sending' : mutation.isSuccess ? 'sent' : mutation.isError ? 'error' : 'idle';
  if (status === 'sent') return <p className="assistant-confirm">Your question and email are on their way to Siddharth.</p>;
  const submit = event => {
    event.preventDefault();
    if (status === 'sending' || isFollowUpDelivered()) return;
    mutation.mutate({ question: question || '(asked in chat)', email });
  };
  return <form className="assistant-followup" onSubmit={submit} aria-busy={status === 'sending'}>
    <input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder={status === 'sending' ? 'Sending…' : 'Your email address…'} aria-label="Your email address" readOnly={status === 'sending'} required />
    <button type="submit" disabled={status === 'sending'} aria-label={status === 'sending' ? 'Sending your question' : 'Send follow-up'}>{status === 'sending' ? '···' : status === 'error' ? '↻' : '↗'}</button>
  </form>;
};

export default FollowUpForm;