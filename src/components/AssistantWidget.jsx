import { useEffect, useRef, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { z } from 'zod';
import { CopilotKit, CopilotChat, useComponent, useFrontendTool } from '@copilotkit/react-core/v2';
import copilotKitStyles from '@copilotkit/react-core/v2/styles.css?raw';
import '../copilot-theme.css';
import { clearAnonToken, defaultApiUrl, defaultRuntimeUrl, getAnonToken, sendFollowUp } from '../assistant-api';
import { isFollowUpDelivered, markFollowUpDelivered } from '../followup-state';
import FollowUpForm from './FollowUpForm.jsx';
import useFollowUpObserver from '../hooks/useFollowUpObserver.js';
import Suggestions from './suggestions.jsx';

// CopilotKit ships Tailwind-4-style @layer CSS that the project's Tailwind 3
// PostCSS pipeline rejects, so inject it raw instead of through Vite's CSS
// pipeline. Lives in this lazy chunk so the chat deps never ride first load.
const copilotStyleTag = document.createElement('style');
copilotStyleTag.dataset.source = 'copilotkit';
copilotStyleTag.textContent = copilotKitStyles;
document.head.appendChild(copilotStyleTag);

const TREASURE_VIDEO_URL = 'https://www.youtube-nocookie.com/embed/gPYyy37RvVI';
// The description text comes from the backend's knowledge (About-me.md): the
// agent passes it as the tool argument; nothing is hardcoded here.
const treasureVideoParameters = z.object({
  description: z.string().describe('The treasure hunt project description stated in your knowledge sources'),
});

// Fills the composer and submits it by clicking send once it enables
// (React-controlled state updates asynchronously).
const sendToComposer = text => {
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

// Components-as-tools pattern (docs.copilotkit.ai/generative-ui/tool-based):
// the component IS the tool; the agent calls showTreasureHuntVideo to show it.
const TreasureVideoCard = ({ description }) => {
  return <div className="assistant-project-card-holder">
    <iframe src={TREASURE_VIDEO_URL} title="Treasure hunt AI video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"></iframe>
    {description ? <p className="assistant-project-caption">{description}</p> : null}
  </div>;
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

const ChatInner = ({ page }) => {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const chatRef = useRef(null);
  const { followUp, slot } = useFollowUpObserver(open, chatRef);

  useComponent({ name: 'showTreasureHuntVideo', parameters: treasureVideoParameters, render: TreasureVideoCard, agentId: 'portfolio-guide', followUp: false }, []);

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

  useEffect(() => {
    const escape = event => { if (event.key === 'Escape' && open) { setOpen(false); toggle.current?.focus(); } };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);

  const title = page === 'services' ? 'Ask about services' : page === 'learning' ? 'Ask about Sidhu' : 'Ask about me';
  const labels = useMemo(() => ({
    chatInputPlaceholder: 'Ask a question…',
    welcomeMessageText: page === 'services'
      ? 'Hi! Ask about custom AI agents, websites, deployment, or AI-assisted media.'
      : 'Hi! Curious about what I’m building or learning? Ask me about my projects, interests, or learning journey.',
    // Empty on purpose: suppresses CopilotKit's stock disclaimer text.
    chatDisclaimerText: '',
    // Fixed string so the scroll-to-bottom control has a stable selector.
    chatScrollToBottomLabel: 'Scroll to bottom',
  }), [page]);

  const close = () => { setOpen(false); toggle.current?.focus(); };
  

  return <aside className="portfolio-assistant" aria-label="Portfolio Q and A">
    <button ref={toggle} className="assistant-toggle" type="button" aria-expanded={open} aria-controls="assistant-panel" onClick={() => open ? close() : setOpen(true)}><span className="assistant-toggle-dot" aria-hidden="true" />{title}<span className="assistant-toggle-arrow" aria-hidden="true">↗</span></button>
    <section className="assistant-panel" id="assistant-panel" role="dialog" aria-labelledby="assistant-title" hidden={!open}>
      <header className="assistant-header"><div><p className="assistant-kicker">PORTFOLIO GUIDE</p><h2 id="assistant-title">{title}</h2></div><button className="assistant-close" type="button" aria-label="Close assistant" onClick={close}>×</button></header>
      <div className="assistant-copilot" ref={chatRef}>
        <CopilotChat agentId="portfolio-guide" labels={labels} />
        <Suggestions page={page} onSelect={sendToComposer} />
      </div>
      {slot && createPortal(<FollowUpForm key={followUp.id} question={followUp.question} />, slot)}
    </section>
  </aside>;
};

const AssistantWidget = ({ page }) => (
  <CopilotKit runtimeUrl={defaultRuntimeUrl} agentId="portfolio-guide" useSingleEndpoint={false} headers={copilotHeaders} onError={onCopilotError}>
    <ChatInner page={page} />
  </CopilotKit>
);

export default AssistantWidget;