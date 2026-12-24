// ---------------------------------------------------------------------------
// The mini card: the header alone; its detail button unfolds the full card
// ---------------------------------------------------------------------------
import { LoadSheddingCard } from "./full-card.js";

export class LoadSheddingMiniCard extends LoadSheddingCard {
  static get mini() {
    return true;
  }

  static getConfigElement() {
    return document.createElement("load-shedding-mini-card-editor");
  }
}
