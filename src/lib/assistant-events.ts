export const ASK_ASSISTANT_EVENT = "kontur:ask-assistant";
export const SELECT_BRAND_EVENT = "kontur:select-brand";
export const PREFILL_BOOKING_EVENT = "kontur:prefill-booking";

export interface AskAssistantPayload {
  question: string;
}

export interface SelectBrandPayload {
  brand: string;
}

export interface PrefillBookingPayload {
  carModel: string;
  comment: string;
  serviceName?: string;
}

export function dispatchAskAssistant(question: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AskAssistantPayload>(ASK_ASSISTANT_EVENT, {
      detail: { question },
    }),
  );
}

export function dispatchSelectBrand(brand: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<SelectBrandPayload>(SELECT_BRAND_EVENT, {
      detail: { brand },
    }),
  );
}

export function dispatchPrefillBooking(payload: PrefillBookingPayload) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<PrefillBookingPayload>(PREFILL_BOOKING_EVENT, {
      detail: payload,
    }),
  );
}
