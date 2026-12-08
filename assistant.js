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
  const apiUrl = window.PORTFOLIO_ASSISTANT_API_URL || 'http://127.0.0.1:8000';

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
      const error = new Error(result.detail || 'The learning guide is unavailable.');
      error.requestId = response.headers.get('X-Request-ID');
      throw error;
    }
    if (!result.answer) throw new Error('The learning guide returned an empty answer.');
    return result.answer;
  };

  toggle.addEventListener('click', () => setOpen(panel.hidden));
  closeButton.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;

    addMessage(question, 'user');
    const pendingMessage = addMessage('Checking the learning plan…', 'assistant');
    input.value = '';
    input.disabled = true;
    sendButton.disabled = true;

    try {
      renderAssistantAnswer(pendingMessage, await askAgent(question));
    } catch (error) {
      const reference = error.requestId ? ` Reference: ${error.requestId}.` : '';
      pendingMessage.textContent = `I couldn’t reach the learning guide. Please try again in a moment.${reference}`;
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
