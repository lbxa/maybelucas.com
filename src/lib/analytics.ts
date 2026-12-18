export const productionHosts = ["maybelucas.com", "lucasbarbosa.net", "lbxa.net"];

export type UsageEvent =
  | "reader_open" | "reader_customise" | "reader_saved_used"
  | "reader_change_size" | "reader_change_theme" | "reader_change_typeface"
  | "reader_change_line_height" | "reader_change_paragraph_spacing"
  | "reader_change_appearance" | "reader_change_reset"
  | "article_section_jump" | "article_contents_expand"
  | "article_read_30s" | "article_read_90s" | "article_read_deep"
  | "appearance_change" | "image_open" | "image_zoom" | "detail_expand"
  | "code_copy" | "model_drag" | "game_open" | "budget_compare";

declare global {
  interface Window {
    gtag?: (command: "event", name: UsageEvent, params: {
      page_location: string;
      content_type?: string;
    }) => void;
  }
}

/** Only pass fixed UI choices. Never include user input, copied text or link targets. */
export function track(name: UsageEvent, choice?: string) {
  if (typeof window === "undefined" || !productionHosts.includes(location.hostname)) return;
  try {
    window.gtag?.("event", name, {
      page_location: location.origin + location.pathname,
      ...(choice && { content_type: choice }),
    });
  } catch {
    // A blocked or broken tag must not interrupt the interaction.
  }
}
