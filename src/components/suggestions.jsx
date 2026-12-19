import { useEffect, useRef } from 'react';

const SUGGESTIONS = [
  { title: 'What are you curious about?', message: 'What are you curious about? Ask me anything!' },
  { title: 'Tell me about your project', message: 'Can you tell me more about your project?' },
  { title: 'What are the learning plan stages?', message: 'Can you tell me about the learning plan stages?' },
  { title: 'What services do you offer?', message: 'What services do you offer?' },
];
const SERVICES_SUGGESTIONS = [{ title: 'Ask about custom AI agents and websites', message: 'Ask about custom AI agents and websites' }];

// The working pill row: CopilotKit's view does not render native suggestions in
// this version, so the row is ours. It docks itself above the composer (the
// view owns that layout and remounts it) and reports clicks via onSelect.
const Suggestions = ({ page, onSelect }) => {
  const rowRef = useRef(null);

  useEffect(() => {
    const move = () => {
      const composer = document.querySelector('.copilotKitInput');
      const row = rowRef.current;
      if (!composer || !row) return;
      let node = composer;
      while (node.parentElement && node.parentElement.children.length === 1) node = node.parentElement;
      const host = node && node.parentElement;
      if (!host || host.children.length < 2) return;
      if (row.parentElement === host) return;
      host.insertBefore(row, node);
    };
    move();
    const t1 = setTimeout(move, 300);
    const t2 = setTimeout(move, 1000);
    const chat = document.querySelector('.assistant-copilot');
    const observer = chat ? new MutationObserver(() => requestAnimationFrame(move)) : null;
    if (observer) observer.observe(chat, { childList: true, subtree: true });
    return () => { clearTimeout(t1); clearTimeout(t2); if (observer) observer.disconnect(); };
  }, []);

  const list = page === 'services' ? SERVICES_SUGGESTIONS : SUGGESTIONS;
  return <div className="assistant-suggestions" aria-label="Try asking" ref={rowRef}>
    {list.map(item => (
      <button key={item.title} type="button" onClick={() => onSelect(item.message)}>{item.title}</button>
    ))}
  </div>;
}

export default Suggestions;
