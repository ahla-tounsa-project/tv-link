const ALLOWED_COMMANDS = new Set([
  "start", "next", "back", "up", "down", "left", "right", "select", "home"
]);

// Ignore the command already stored when a TV page first subscribes. This
// prevents a refresh/reconnect from replaying the previous phone action.
export function processCommandSnapshot(command, lastSequence = 0, isInitialSnapshot = false) {
  const sequence = command?.seq;
  const action = command?.action;
  if (!Number.isSafeInteger(sequence) || sequence < 1 || !ALLOWED_COMMANDS.has(action)) {
    return { lastSequence, action: null };
  }
  if (isInitialSnapshot || sequence <= lastSequence) {
    return { lastSequence: Math.max(lastSequence, sequence), action: null };
  }
  return { lastSequence: sequence, action };
}
