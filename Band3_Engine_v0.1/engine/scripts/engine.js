// Band 3 Engine – zentrale Ablaufsteuerung.
// Enthält keine Kapitelinhalte (kommen aus content/*.json) und keine festen
// Gestaltungswerte (kommen aus themes/*.json). Siehe Pflichtenheft Kap. 9.

import { loadTheme, applyTheme, getIcon } from "./theme.js";
import { loadContent } from "./content-loader.js";
import { renderDecision } from "./modules/decision.js";
import { renderFindError } from "./modules/find-error.js";
import { renderFreetext } from "./modules/freetext.js";
import { renderOwnQuestion } from "./modules/own-question.js";
import * as aiClient from "./ai-client.js";

const MODULE_RENDERERS = {
  decision: renderDecision,
  "find-error": renderFindError,
  freetext: renderFreetext
};

const params = new URLSearchParams(location.search);
const contentUrl = params.get("content") || "../content/arbeitsvertrag.json";
const themeUrl = params.get("theme") || "../themes/arbeitsvertrag.json";

const els = {
  progressWrap: document.getElementById("progressWrap"),
  progressText: document.getElementById("progressText"),
  progressFill: document.getElementById("progressFill"),
  screen: document.getElementById("screen"),
  live: document.getElementById("liveRegion")
};

let content = null;
let theme = null;
let screenIndex = 0; // 0 = Start, 1 = Situation, 2..(1+n) = Schritte, letzter = Abschluss

function announce(msg) {
  els.live.textContent = "";
  // Neu setzen, damit derselbe Text erneut vorgelesen wird, falls nötig.
  window.setTimeout(() => {
    els.live.textContent = msg;
  }, 30);
}

function icon(key, fallback) {
  return getIcon(theme, key, fallback);
}

function totalStepScreens() {
  return content.steps.length;
}

function updateProgress() {
  const inSteps = screenIndex >= 2 && screenIndex < 2 + totalStepScreens();
  if (!inSteps) {
    els.progressWrap.hidden = true;
    return;
  }
  els.progressWrap.hidden = false;
  const stepNo = screenIndex - 1; // 1-basiert
  els.progressText.textContent = `Schritt ${stepNo} von ${totalStepScreens()}`;
  els.progressFill.style.width = `${((stepNo - 1) / totalStepScreens()) * 100}%`;
}

function renderNavFooter(container, { onNext, nextLabel = "Weiter", enabled = false } = {}) {
  const footer = document.createElement("div");
  footer.className = "actions";
  footer.id = "primaryNav";
  if (onNext) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-primary";
    btn.id = "nextScreenBtn";
    btn.textContent = nextLabel;
    btn.hidden = !enabled;
    btn.addEventListener("click", onNext);
    footer.appendChild(btn);
  }
  container.appendChild(footer);
  return footer;
}

function showNextButton() {
  const btn = document.getElementById("nextScreenBtn");
  if (btn) btn.hidden = false;
  const panel = els.screen.querySelector(".panel");
  if (panel) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderStart() {
  els.screen.innerHTML = "";
  const section = document.createElement("section");
  section.className = "panel";
  section.setAttribute("aria-labelledby", "startTitle");
  section.innerHTML = `
    <div class="eyebrow">${escapeHtml(content.band || "Administration des Lebens")}</div>
    <h1 id="startTitle">${escapeHtml(content.title)}</h1>
    <p class="lead">${escapeHtml(content.intro)}</p>
    ${content.estimatedMinutes ? `<p class="lead">Dauer: etwa ${content.estimatedMinutes[0]}–${content.estimatedMinutes[1]} Minuten. Ohne Punkte, ohne Zeitmessung, ohne Bewertung.</p>` : ""}
  `;
  els.screen.appendChild(section);
  renderNavFooter(section, { onNext: () => goTo(1), nextLabel: "Los geht's", enabled: true });
  updateProgress();
}

function renderSituation() {
  els.screen.innerHTML = "";
  const section = document.createElement("section");
  section.className = "panel";
  section.setAttribute("aria-labelledby", "situationTitle");
  section.innerHTML = `
    <div class="step-kicker"><span class="icon" aria-hidden="true">${icon("start", "📄")}</span><span>Ausgangslage</span></div>
    <h2 id="situationTitle">Eine Alltagssituation</h2>
    <div class="scenario">${escapeHtml(content.situation)}</div>
  `;
  els.screen.appendChild(section);
  renderNavFooter(section, { onNext: () => goTo(2), nextLabel: "Weiter", enabled: true });
  updateProgress();
}

function renderStep(stepIndex) {
  const step = content.steps[stepIndex];
  els.screen.innerHTML = "";
  const section = document.createElement("section");
  section.className = "panel";
  section.setAttribute("role", "group");
  section.setAttribute("aria-label", `Schritt ${stepIndex + 1} von ${totalStepScreens()}`);
  els.screen.appendChild(section);

  const renderer = MODULE_RENDERERS[step.type];
  const ctx = {
    theme,
    content,
    getIcon: icon,
    announce,
    ai: aiClient,
    enableNext: () => showNextButton()
  };

  renderer(section, step, ctx);

  renderNavFooter(section, {
    onNext: () => goTo(screenIndex + 1),
    nextLabel: stepIndex === totalStepScreens() - 1 ? "Zur Übersicht" : "Weiter",
    enabled: false
  });
  updateProgress();
}

function renderClosing() {
  els.screen.innerHTML = "";
  const section = document.createElement("section");
  section.className = "panel";
  section.setAttribute("aria-labelledby", "closingTitle");
  const closing = content.closing;
  section.innerHTML = `
    <div class="eyebrow">Abschluss</div>
    <h2 id="closingTitle">Kurze Übersicht</h2>
    <p class="lead">Keine Bewertung, keine Note – nur die wichtigsten Punkte aus dieser Vertiefung.</p>
    <ul class="insight-list">
      ${(closing.keyInsights || []).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
    </ul>
    ${
      closing.document
        ? `<div class="doc-ref"><span aria-hidden="true">${icon("document", "🗂️")}</span>
           <div><strong>${escapeHtml(closing.document.name)}</strong><br>${escapeHtml(closing.document.note || "Für den Lebensordner.")}</div></div>`
        : ""
    }
  `;
  els.screen.appendChild(section);

  const ownQBox = document.createElement("section");
  ownQBox.className = "panel";
  els.screen.appendChild(ownQBox);
  renderOwnQuestion(ownQBox, content, { ai: aiClient });

  const restartWrap = document.createElement("div");
  restartWrap.className = "actions";
  restartWrap.innerHTML = `<button type="button" class="btn btn-ghost" id="restartBtn">Von vorne beginnen</button>`;
  els.screen.appendChild(restartWrap);
  document.getElementById("restartBtn").addEventListener("click", () => goTo(0));

  updateProgress();
  announce("Die Vertiefung ist abgeschlossen. Eine Übersicht wird angezeigt.");
}

function goTo(index) {
  screenIndex = index;
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (screenIndex === 0) return renderStart();
  if (screenIndex === 1) return renderSituation();
  const lastStepScreen = 1 + totalStepScreens();
  if (screenIndex <= lastStepScreen) return renderStep(screenIndex - 2);
  return renderClosing();
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function init() {
  try {
    [theme, content] = await Promise.all([loadTheme(themeUrl), loadContent(contentUrl)]);
    applyTheme(theme);
    goTo(0);
  } catch (err) {
    els.screen.innerHTML = `
      <section class="panel" role="alert">
        <h2>Die Vertiefung konnte nicht geladen werden</h2>
        <p>${escapeHtml(err.message)}</p>
      </section>`;
  }
}

init();
