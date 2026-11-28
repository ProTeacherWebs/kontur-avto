export const ASK_ASSISTANT_EVENT = "kontur:ask-assistant";

export interface AskAssistantPayload {
  question: string;
}

export function dispatchAskAssistant(question: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AskAssistantPayload>(ASK_ASSISTANT_EVENT, {
      detail: { question },
    }),
  );
}
