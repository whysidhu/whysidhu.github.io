import { useEffect, useRef, useState } from 'react';
import { askAgent, sendFollowUp } from '../assistant-api';

const apiUrl = import.meta.env.VITE_ASSISTANT_API_URL || 'https://qa-agent.up.railway.app';
const prompts = ['What are you curious about?', 'Tell me about your project', 'What are the learning plan stages?', 'What services do you offer?'];

function Answer({ text }) {
  return text.split(/(https:\/\/whysrini\.github\.io\/?)/g).map((part, index) =>
    /^https:\/\/whysrini\.github\.io\/?$/.test(part)
      ? <a key={index} className="assistant-inline-link" href="https://whysrini.github.io" target="_blank" rel="noopener noreferrer" aria-label="Open Srini’s website in a new tab">whysrini.github.io</a>
      : part);
}

export default function Assistant({ page }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [pending, setPending] = useState(false);
  const [followUp, setFollowUp] = useState(null);
  const delivery = useRef(null);
  const [messages, setMessages] = useState([{ role: 'assistant', text: page === 'services' ? 'Hi! Ask about custom AI agents, websites, deployment, or AI-assisted media.' : 'Hi! Ask me about my interests, projects, or learning plan.' }]);
  const input = useRef(null), toggle = useRef(null), conversation = useRef(null), request = useRef(null);
  const title = page === 'services' ? 'Ask about services' : page === 'learning' ? 'Ask about Sidhu' : 'Ask about me';
  const close = () => { setOpen(false); toggle.current?.focus(); };
  useEffect(() => {
    if (open) input.current?.focus();
    const escape = event => { if (event.key === 'Escape' && open) close(); };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);
  useEffect(() => {
    if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [messages, pending, open]);
  useEffect(() => () => request.current?.abort(), []);

  async function submit(value) {
    const text = value.trim();
    if (!text || request.current) return;
    if (followUp && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text)) {
      setMessages(current => [...current, { role: 'assistant', text: 'Please enter a valid email address, or choose “Ask another question”.' }].slice(-13));
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setQuestion('');
    setPending(true);
    setMessages(current => [...current, { role: 'user', text }].slice(-13));
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      let answer;
      if (followUp) {
        if (!delivery.current || delivery.current.email !== text) {
          delivery.current = { question: followUp, email: text, idempotencyKey: crypto.randomUUID() };
        }
        answer = await sendFollowUp(delivery.current, { apiUrl, signal: controller.signal });
        setFollowUp(null);
        delivery.current = null;
      } else {
        const result = await askAgent(text, { apiUrl, signal: controller.signal });
        answer = result.answer;
        if (result.needsEmail) setFollowUp(text);
      }
      setMessages(current => [...current, { role: 'assistant', text: answer }].slice(-13));
    } catch (error) {
      const reference = error.requestId ? ` Reference: ${error.requestId}.` : '';
      const message = followUp ? 'I couldn’t send your question. Please try your email again in a moment.' : 'I couldn’t reach the portfolio guide. Please try again in a moment.';
      if (followUp) setQuestion(text);
      setMessages(current => [...current, { role: 'assistant', text: `${message}${reference}` }].slice(-13));
    } finally {
      clearTimeout(timeout);
      request.current = null;
      setPending(false);
    }
  }
  return <aside className="portfolio-assistant" aria-label="Portfolio Q and A">
    <button ref={toggle} className="assistant-toggle" type="button" aria-expanded={open} aria-controls="assistant-panel" onClick={() => open ? close() : setOpen(true)}><span className="assistant-toggle-dot" aria-hidden="true" />{title}<span className="assistant-toggle-arrow" aria-hidden="true">↗</span></button>
    <section className="assistant-panel" id="assistant-panel" role="dialog" aria-labelledby="assistant-title" hidden={!open}>
      <header className="assistant-header"><div><p className="assistant-kicker">PORTFOLIO GUIDE</p><h2 id="assistant-title">{title}</h2></div><button className="assistant-close" type="button" aria-label="Close assistant" onClick={close}>×</button></header>
      <p className="assistant-disclosure">This AI guide answers from the public portfolio. Questions are sent to the agent backend and OpenAI to generate a reply. Don’t share private information; this site doesn’t save chat history.</p>
      <ol ref={conversation} className="assistant-messages" aria-label="Conversation" aria-live="polite" aria-busy={pending}>
        {messages.map((message, index) => <li key={index} className={`assistant-message ${message.role === 'user' ? 'assistant-question' : 'assistant-answer'}`}>{message.role === 'user' ? message.text : <Answer text={message.text} />}</li>)}
        {pending && <li className="assistant-message assistant-answer">{followUp ? 'Sending your question…' : 'Checking the portfolio…'}</li>}
      </ol>
      <div className="assistant-suggestions flex flex-wrap gap-1.5" aria-label="Try asking">{followUp ? <button type="button" disabled={pending} onClick={() => { setFollowUp(null); delivery.current = null; setQuestion(''); }}>Ask another question</button> : prompts.map(prompt => <button key={prompt} className="disabled:cursor-wait disabled:opacity-50" type="button" disabled={pending} onClick={() => submit(prompt)}>{prompt}</button>)}</div>
      <form className="assistant-form" onSubmit={event => { event.preventDefault(); submit(question); }}>
        <label className="sr-only" htmlFor="assistant-question">{followUp ? 'Your email address' : 'Ask a question about the portfolio'}</label>
        <input ref={input} id="assistant-question" name="question" type={followUp ? "email" : "text"} maxLength={followUp ? 254 : 280} autoComplete={followUp ? "email" : "off"} placeholder={followUp ? "Your email address…" : "Ask a question…"} required readOnly={pending} value={question} onChange={event => setQuestion(event.target.value)} />
        <button className="disabled:cursor-wait disabled:opacity-50" type="submit" aria-label={followUp ? "Send follow-up" : "Send question"} disabled={pending}>↗</button>
      </form>
      <p className="assistant-note">{followUp ? 'Your question and email will be sent to Siddharth for a reply.' : 'Answers use published portfolio details only.'}</p>
    </section>
  </aside>;
}
