// Shared follow-up email state: the marker text that triggers the inline email
// form, and a single "already delivered" flag so the form and the agent-side
// frontend tool never send the same question twice.

export const UNKNOWN_MARKER = "I don't have an exact answer";

let delivered = false;

export const isFollowUpDelivered = () => {
  return delivered;
}

export const markFollowUpDelivered = () => {
  delivered = true;
}