const assistantWidget = document.querySelector('.portfolio-assistant');

if (assistantWidget) {
  const toggle = assistantWidget.querySelector('.assistant-toggle');
  const panel = assistantWidget.querySelector('.assistant-panel');
  const closeButton = assistantWidget.querySelector('.assistant-close');
  const form = assistantWidget.querySelector('.assistant-form');
  const input = assistantWidget.querySelector('#assistant-question');
  const messages = assistantWidget.querySelector('.assistant-messages');
  const welcomeMessage = messages.querySelector('.assistant-answer');
  const suggestions = assistantWidget.querySelector('.assistant-suggestions');
  let profile = null;
  let learningPath = null;

  Promise.all([fetch('./assistant-data.json'), fetch('./learning.json')])
    .then(async ([profileResponse, learningResponse]) => {
      if (!profileResponse.ok || !learningResponse.ok) throw new Error('Portfolio guide unavailable');
      [profile, learningPath] = await Promise.all([profileResponse.json(), learningResponse.json()]);
      if (profile.welcome) welcomeMessage.textContent = profile.welcome;
    })
    .catch(() => {
      profile = {
        fallback: 'I can’t load the portfolio guide right now. Please try again in a moment.',
        privacy: 'I only cover general portfolio details and don’t provide private personal information.',
        topics: []
      };
    });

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
  };

  const answerFor = (question) => {
    const query = question.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+# ]/g, ' ').replace(/\s+/g, ' ').trim();
    if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(query)) {
      return 'Hi! I can answer questions about Sidhu’s interests, learning path, Python experience, video project, and future ideas.';
    }

    const asksForPrivateDetails = /\b(age|birthday|date of birth|home address|address|email|phone|mobile|contact number|school|where (?:does|do) (?:sidhu|he) live|where is (?:sidhu|his) home|exact location)\b/.test(query);
    if (asksForPrivateDetails) return profile?.privacy || 'I only cover general portfolio details and don’t provide private personal information.';
    if (!profile) return 'I’m loading the portfolio guide. Please try your question again in a moment.';

    const scoredTopics = profile.topics.map((topic) => {
      const score = topic.keywords.reduce((total, keyword) => {
        if (!query.includes(keyword)) return total;
        return total + Math.min(keyword.split(' ').length + 1, 3);
      }, 0);
      return { ...topic, score };
    }).filter((topic) => topic.score > 0).sort((a, b) => b.score - a.score);

    if (!scoredTopics.length) return profile.fallback;

    const asksMultiple = /\b(and|also|as well|plus)\b/.test(query);
    const answers = asksMultiple
      ? scoredTopics.filter((topic, index, all) => index === 0 || topic.id !== all[index - 1].id).slice(0, 2)
      : scoredTopics.slice(0, 1);
    return answers.map((topic) => {
      if (topic.id !== 'learning' || !learningPath?.stages?.length) return topic.answer;
      const route = learningPath.stages.map((stage) => stage.title).join(' → ');
      const hasCompletedStage = learningPath.stages.some((stage) => /complete|done/i.test(stage.status));
      const completionNote = hasCompletedStage
        ? ' The timeline includes completed stages and future plans.'
        : ' The timeline does not mark any stage as completed yet.';
      return `${learningPath.pageIntro} The flexible route is: ${route}. Dates are check-in markers, not deadlines.${completionNote}`;
    }).join('\n\n');
  };

  toggle.addEventListener('click', () => setOpen(panel.hidden));
  closeButton.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    addMessage(question, 'user');
    addMessage(answerFor(question), 'assistant');
    input.value = '';
    input.focus();
  });

  suggestions.addEventListener('click', (event) => {
    const suggestion = event.target.closest('button');
    if (!suggestion) return;
    input.value = suggestion.textContent.trim();
    form.requestSubmit();
  });
}
