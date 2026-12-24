// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------
import { pickerDefine } from "./card-picker.js";
import { VERSION } from "./core.js";
import { LoadSheddingCard } from "./full-card.js";
import { LoadSheddingMiniCard } from "./mini-card.js";
import { LoadSheddingCardEditor, LoadSheddingMiniCardEditor } from "./visual-editors.js";

export const define = (name, cls) => {
  if (!customElements.get(name)) pickerDefine(name, cls);
};
define("load-shedding-card", LoadSheddingCard);
define("load-shedding-mini-card", LoadSheddingMiniCard);
define("load-shedding-card-editor", LoadSheddingCardEditor);
define("load-shedding-mini-card-editor", LoadSheddingMiniCardEditor);

window.customCards = window.customCards || [];
for (const card of [
  {
    type: "load-shedding-card",
    name: "Load Shedding Card",
    description: "The loads in the order they are shed, what is limited, shed or waiting to resume, why, and when it resumes. Read-only.",
  },
  {
    type: "load-shedding-mini-card",
    name: "Load Shedding Mini Card",
    description: "The house and its loads at a glance, with a detail button to the full card.",
  },
]) {
  if (!window.customCards.some((c) => c.type === card.type))
    window.customCards.push({ ...card, preview: true, documentationURL: "https://github.com/juju35/ha-load-shedding-card" });
}

console.info(
  `%c LOAD-SHEDDING-CARD %c v${VERSION} `,
  "color: white; background: #b3541e; font-weight: 700;",
  "color: #b3541e; background: white; font-weight: 700;",
);
