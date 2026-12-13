const assistantWidget = document.querySelector('.portfolio-assistant');

if (assistantWidget) {
  const toggle = assistantWidget.querySelector('.assistant-toggle');
  const panel = assistantWidget.querySelector('.assistant-panel');
  const closeButton = assistantWidget.querySelector('.assistant-close');
  const form = assistantWidget.querySelector('.assistant-form');
  const input = assistantWidget.querySelector('#assistant-question');
  const sendButton = form.querySelector('button[type="submit"]');
  const messages = assistantWidget.querySelector('.assistant-messages');
  const suggestions = assistantWidget.querySelector('.assistant-suggestions');
  const assistantNote = assistantWidget.querySelector('.assistant-note');
  const apiUrl = window.PORTFOLIO_ASSISTANT_API_URL || 'http://127.0.0.1:8000';
  let pendingQuestion = null;
  let emailSubmissionKey = null;
  let isCollectingEmail = false;

  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
    else toggle.focus();
  };

  const addMessage = (text, type) => {
    const item = document.createElement('li');
    item.className = `assistant-message ${type === 'user' ? 'assistant-question' : 'assistant-answer'}`;
    item.textContent = text;
    messages.append(item);
    while (messages.children.length > 13) messages.firstElementChild.remove();
    messages.scrollTop = messages.scrollHeight;
    return item;
  };

  const renderAssistantAnswer = (element, text) => {
    const websiteUrl = 'https://whysrini.github.io';
    const websitePattern = /https:\/\/whysrini\.github\.io\/?/g;
    const content = document.createDocumentFragment();
    let cursor = 0;
    let match;

    while ((match = websitePattern.exec(text)) !== null) {
      content.append(document.createTextNode(text.slice(cursor, match.index)));
      const link = document.createElement('a');
      link.className = 'assistant-inline-link';
      link.href = websiteUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'whysrini.github.io';
      link.setAttribute('aria-label', "Open Srini's website in a new tab");
      content.append(link);
      cursor = websitePattern.lastIndex;
    }

    content.append(document.createTextNode(text.slice(cursor)));
    element.replaceChildren(content);
  };

  const askAgent = async (question) => {
    const response = await fetch(`${apiUrl.replace(/\/$/, '')}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.detail || 'The portfolio guide is unavailable.');
      error.requestId = response.headers.get('X-Request-ID');
      throw error;
    }
    if (!result.answer) throw new Error('The learning guide returned an empty answer.');
    return result;
  };

  const setEmailMode = (enabled) => {
    isCollectingEmail = enabled;
    input.type = enabled ? 'email' : 'text';
    input.name = enabled ? 'email' : 'question';
    input.autocomplete = enabled ? 'email' : 'off';
    input.maxLength = enabled ? 254 : 280;
    input.placeholder = enabled ? 'Your email address…' : 'Ask a question…';
    input.setAttribute('aria-label', enabled ? 'Your email address' : 'Ask a question about the portfolio');
    sendButton.setAttribute('aria-label', enabled ? 'Send email address' : 'Send question');
    suggestions.hidden = enabled;
    if (assistantNote) {
      assistantNote.textContent = enabled
        ? 'Submitting sends your email and question to Siddharth so he can follow up.'
        : 'Answers use only my published portfolio knowledge.';
    }
  };

  const sendFollowUp = async (question, email, idempotencyKey) => {
    const response = await fetch(`${apiUrl.replace(/\/$/, '')}/follow-up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, email, idempotency_key: idempotencyKey })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(result.detail || 'I couldn’t send your question right now.');
      error.requestId = response.headers.get('X-Request-ID');
      throw error;
    }
    return result;
  };

  toggle.addEventListener('click', () => setOpen(panel.hidden));
  closeButton.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return;

    if (isCollectingEmail) {
      if (!pendingQuestion || !input.checkValidity()) {
        input.reportValidity();
        return;
      }

      addMessage('Email address provided', 'user');
      const pendingMessage = addMessage('Sending your question to Siddharth…', 'assistant');
      input.value = '';
      input.disabled = true;
      sendButton.disabled = true;
      try {
        await sendFollowUp(pendingQuestion, value, emailSubmissionKey);
        pendingMessage.textContent = 'Thanks. I sent Siddharth your question and email address so he can follow up.';
        pendingQuestion = null;
        emailSubmissionKey = null;
        setEmailMode(false);
      } catch (error) {
        const reference = error.requestId ? ` Reference: ${error.requestId}.` : '';
        pendingMessage.textContent = `I couldn’t send your question right now. Please try again.${reference}`;
        input.value = value;
      } finally {
        input.disabled = false;
        sendButton.disabled = false;
        input.focus();
        messages.scrollTop = messages.scrollHeight;
      }
      return;
    }

    const question = value;

    addMessage(question, 'user');
    const pendingMessage = addMessage('Checking the portfolio…', 'assistant');
    input.value = '';
    input.disabled = true;
    sendButton.disabled = true;

    try {
      const result = await askAgent(question);
      renderAssistantAnswer(pendingMessage, result.answer);
      if (result.needs_email) {
        pendingQuestion = question;
        emailSubmissionKey = crypto.randomUUID();
        setEmailMode(true);
      }
    } catch (error) {
      const reference = error.requestId ? ` Reference: ${error.requestId}.` : '';
      pendingMessage.textContent = `I couldn’t reach the portfolio guide. Please try again in a moment.${reference}`;
    } finally {
      input.disabled = false;
      sendButton.disabled = false;
      input.focus();
      messages.scrollTop = messages.scrollHeight;
    }
  });

  suggestions.addEventListener('click', (event) => {
    const suggestion = event.target.closest('button');
    if (!suggestion) return;
    input.value = suggestion.textContent.trim();
    form.requestSubmit();
  });
}
