import { posterSvg } from "./poster-art.ts";
import { decodePoster } from "./poster-model.ts";
import { WORDS } from "./words.ts";

export function showPoster(frame: HTMLElement, query: URLSearchParams, lang: "en" | "ja"): void {
  document.getElementById("frame-heading")!.textContent = WORDS[lang].mp_title;
  frame.classList.add("poster");
  frame.insertAdjacentHTML("beforeend", posterSvg(decodePoster(query), lang, true));
  const svg = frame.querySelector("svg")!;
  const note = document.createElement("output");
  note.hidden = true;
  frame.append(note);
  const pick = (event: Event): void => {
    const body = (event.target as Element).closest("[data-body]");
    const hint = body?.getAttribute("aria-label") ?? "";
    note.hidden = !hint || (!note.hidden && note.textContent === hint);
    note.textContent = hint;
  };
  svg.addEventListener("click", pick);
  svg.addEventListener("keydown", (event) => {
    if (event.key === "Escape") note.hidden = true;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(event);
    }
  });
}
