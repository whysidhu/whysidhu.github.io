import { useEffect, useState } from 'react';
import { UNKNOWN_MARKER } from '../followup-state.js';

// Watches the chat message list; when an "no exact answer" reply lands, the
// inline email form is parked directly after that message (via a portal holder).
const useFollowUpObserver = (open, rootRef) => {
  const [followUp, setFollowUp] = useState(null);
  const [slot, setSlot] = useState(null);

  useEffect(() => {
    if (!open || !rootRef.current) return undefined;
    const root = rootRef.current;
    let lastQuestion = '';
    const scan = () => {
      const users = root.querySelectorAll('.copilotKitUserMessage');
      if (users.length) lastQuestion = (users[users.length - 1].textContent || '').trim();
      const assistants = root.querySelectorAll('.copilotKitAssistantMessage');
      const last = assistants[assistants.length - 1];
      if (last && (last.textContent || '').includes(UNKNOWN_MARKER)) {
        setFollowUp(current => (current && current.row === last ? current : { id: (current?.id || 0) + 1, question: lastQuestion, row: last }));
      }
    };
    const observer = new MutationObserver(scan);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    scan();
    return () => observer.disconnect();
  }, [open, rootRef]);

  // Park the form holder right after the marker message inside the message list.
  useEffect(() => {
    if (!followUp) return undefined;
    const holder = document.createElement('div');
    holder.className = 'assistant-followup-slot';
    followUp.row.after(holder);
    setSlot(holder);
    return () => holder.remove();
  }, [followUp]);

  return { followUp, slot };
}

export default useFollowUpObserver;
