import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { z } from 'zod';
import { CopilotKit, CopilotChat, useFrontendTool } from '@copilotkit/react-core/v2';
import copilotKitStyles from '@copilotkit/react-core/v2/styles.css?raw';
import '../copilot-theme.css';
import { clearAnonToken, defaultApiUrl, defaultRuntimeUrl, getAnonToken, sendFollowUp } from '../assistant-api';
import { isFollowUpDelivered, markFollowUpDelivered } from '../followup-state';
import FollowUpForm from './FollowUpForm.jsx';
import useFollowUpObserver from '../hooks/useFollowUpObserver.js';

// CopilotKit ships Tailwind-4-style @layer CSS that the project's Tailwind 3
// PostCSS pipeline rejects, so inject it raw instead of through Vite's CSS
// pipeline. Lives in this lazy chunk so the chat deps never ride first load.
const copilotStyleTag = document.createElement('style');
copilotStyleTag.dataset.source = 'copilotkit';
copilotStyleTag.textContent = copilotKitStyles;
document.head.appendChild(copilotStyleTag);

const prompts = ['What are you curious about?', 'Tell me about your project', 'What are the learning plan stages?', 'What services do you offer?'];

// Clicking a pill fills the composer and submits it by clicking the send
// button once it enables (React-controlled state updates asynchronously).
function sendToComposer(text) {
  const textarea = document.querySelector('.copilotKitInput textarea');
  if (!textarea) return;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  setter.call(textarea, text);
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  const trySend = attempt => {
    requestAnimationFrame(() => {
      const send = document.querySelector('.copilotKitInput button[aria-label="Send message"]');
      if (send && !send.disabled) { send.click(); return; }
      if (attempt < 10) setTimeout(() => trySend(attempt + 1), 100);
    });
  };
  trySend(0);
}
const followUpParameters = z.object({
  question: z.string().describe('The visitor question the knowledge sources could not answer'),
  email: z.string().describe('The email address the visitor provided for a personal follow-up'),
});

// Every runtime request carries the visitor's signed anonymous identity so
// threads stay isolated per browser.
const copilotHeaders = async () => ({ Authorization: `Bearer ${await getAnonToken({ apiUrl: defaultApiUrl })}` });

// A cached anonymous token can outlive the backend secret that signed it
// (server restart with a different ANON_IDENTITY_SECRET). On an auth failure,
// drop it so the next request mints a fresh identity.
const onCopilotError = ({ error, code }) => {
  const detail = `${code || ''} ${error && error.message ? error.message : error}`;
  if (/401|unauthorized|identity/i.test(detail)) {
    clearAnonToken();
    console.warn('[portfolio-assistant] cleared anonymous identity after auth failure');
  }
};

function ChatInner({ page }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const chatRef = useRef(null);
  const pillsRef = useRef(null);
  const { followUp, slot } = useFollowUpObserver(open, chatRef);

  // Pill clicks are handled by a document-level native listener (below): the
  // row node can be moved/remounted by CopilotKit, so synthetic React handlers
  // on it are not reliable enough.
  useEffect(() => {
    const onClick = event => {
      const btn = event.target && event.target.closest ? event.target.closest('.assistant-suggestions button') : null;
      if (!btn) return;
      sendToComposer((btn.getAttribute('data-prompt') || btn.textContent || '').trim());
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // CopilotKit owns the chat's internal layout, so dock the suggestion row by
  // moving our node next to the composer inside their shared column. CopilotKit
  // can remount that subtree, so re-dock whenever its DOM changes.
  useEffect(() => {
    if (!open) return undefined;
    const move = () => {
      const composer = document.querySelector('.copilotKitInput');
      const pills = pillsRef.current;
      if (!composer || !pills) return;
      // Climb the single-child wrapper chain until the parent is a multi-child
      // container (the one holding both the message area and the composer).
      let node = composer;
      while (node.parentElement && node.parentElement.children.length === 1) node = node.parentElement;
      const host = node && node.parentElement;
      if (!host || host.children.length < 2) return;
      if (pills.parentElement === host) return;
      host.insertBefore(pills, node);
    };
    move();
    const t1 = setTimeout(move, 300);
    const t2 = setTimeout(move, 1000);
    const root = chatRef.current;
    const mo = root ? new MutationObserver(() => requestAnimationFrame(move)) : null;
    if (root) mo.observe(root, { childList: true, subtree: true });
    return () => { clearTimeout(t1); clearTimeout(t2); if (mo) mo.disconnect(); };
  }, [open]);
  const title = page === 'services' ? 'Ask about services' : page === 'learning' ? 'Ask about Sidhu' : 'Ask about me';
  const close = () => { setOpen(false); toggle.current?.focus(); };
  useEffect(() => {
    const escape = event => { if (event.key === 'Escape' && open) close(); };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);

  // The unanswered-question email flow also travels through the chat itself:
  // the agent can call this frontend tool when a visitor replies with an email.
  useFrontendTool({
    name: 'sendFollowUpEmail',
    description: 'Send an unanswered portfolio question and the visitor’s email address to Siddharth. Call this only after the visitor has provided an email address in response to your no-exact-answer reply.',
    parameters: followUpParameters,
    handler: async ({ question, email }) => {
      if (isFollowUpDelivered()) return 'Already sent — your question and email are on their way to Siddharth.';
      try {
        await sendFollowUp({ question, email, idempotencyKey: crypto.randomUUID() }, { apiUrl: defaultApiUrl });
        markFollowUpDelivered();
        return 'Done — your question and email are on their way to Siddharth.';
      } catch {
        return 'I couldn’t send your question just now. Please try again in a moment.';
      }
    },
  });

  const labels = {
    chatInputPlaceholder: 'Ask a question…',
    welcomeMessageText: page === 'services'
      ? 'Hi! Ask about custom AI agents, websites, deployment, or AI-assisted media.'
      : 'Hi! Curious about what I’m building or learning? Ask me about my projects, interests, or learning journey.',
    // Empty on purpose: suppresses CopilotKit's stock disclaimer text.
    chatDisclaimerText: '',
    // Fixed string so the scroll-to-bottom control has a stable selector.
    chatScrollToBottomLabel: 'Scroll to bottom',
  };

  return <aside className="portfolio-assistant" aria-label="Portfolio Q and A">
    <button ref={toggle} className="assistant-toggle" type="button" aria-expanded={open} aria-controls="assistant-panel" onClick={() => open ? close() : setOpen(true)}><span className="assistant-toggle-dot" aria-hidden="true" />{title}<span className="assistant-toggle-arrow" aria-hidden="true">↗</span></button>
    <section className="assistant-panel" id="assistant-panel" role="dialog" aria-labelledby="assistant-title" hidden={!open}>
      <header className="assistant-header"><div><p className="assistant-kicker">PORTFOLIO GUIDE</p><h2 id="assistant-title">{title}</h2></div><button className="assistant-close" type="button" aria-label="Close assistant" onClick={close}>×</button></header>
      <div className="assistant-copilot" ref={chatRef}>
        <CopilotChat agentId="portfolio-guide" labels={labels} />
        <div className="assistant-suggestions" aria-label="Try asking" ref={el => { pillsRef.current = el; }}>
          {(page === 'services' ? ['Ask about custom AI agents and websites'] : prompts).map(prompt => (
            <button key={prompt} type="button" data-prompt={prompt}>{prompt}</button>
          ))}
        </div>
      </div>
      {slot && createPortal(<FollowUpForm key={followUp.id} question={followUp.question} />, slot)}
    </section>
  </aside>;
}

export default function AssistantWidget({ page }) {
  return <CopilotKit runtimeUrl={defaultRuntimeUrl} agentId="portfolio-guide" useSingleEndpoint={false} headers={copilotHeaders} onError={onCopilotError}>
    <ChatInner page={page} />
  </CopilotKit>;
}