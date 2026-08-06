// Modul 5.3 – Freitext.
// Die Person beschreibt in eigenen Worten, was sie tun würde. Rechtschreibung
// und Grammatik werden nie korrigiert oder kommentiert. Ohne KI zeigt die
// Vertiefung eine statische, inhaltliche Übersicht (funktioniert vollständig
// offline). Die KI ist ein optionales Zusatzangebot und blockiert den
// Abschluss nicht (Pflichtenheft 5.3, 6, 9, Anhang A).

export function renderFreetext(container, step, ctx) {
  let submitted = false;

  container.innerHTML = `
    <div class="step-kicker"><span class="icon" aria-hidden="true">${ctx.getIcon("freetext", "✍️")}</span>
      <span>In eigenen Worten</span></div>
    <h2>${escapeHtml(step.title)}</h2>
    ${step.scenario ? `<div class="scenario">${escapeHtml(step.scenario)}</div>` : ""}
    <p class="question">${escapeHtml(step.prompt)}</p>
    <label class="visually-hidden" for="freetext-input">Deine Antwort</label>
    <textarea class="freetext" id="freetext-input" placeholder="Schreib hier, was du tun würdest …"></textarea>
    <div class="freetext-meta">
      <span>Rechtschreibung und Ausdruck werden nicht bewertet.</span>
      <span id="charcount">0 Zeichen</span>
    </div>
    <div class="actions">
      <button type="button" class="btn btn-primary" id="submitBtn" disabled>Antwort abschicken</button>
    </div>
    <div id="static-hint" class="hint-box" hidden></div>
    <div id="ai-section" class="ai-toggle" hidden>
      <h3>Zusätzliches KI-Feedback (optional)</h3>
      <p>Freiwillig und ohne Einfluss auf den Abschluss. Beurteilt wird nur der Inhalt.</p>
      <div class="actions">
        <button type="button" class="btn btn-secondary" id="aiBtn">KI-Feedback anfragen</button>
        <span class="status" id="ai-status" role="status" aria-live="polite"></span>
      </div>
      <div class="ai-answer" id="ai-answer"></div>
    </div>
  `;

  const textarea = container.querySelector("#freetext-input");
  const submitBtn = container.querySelector("#submitBtn");
  const charcount = container.querySelector("#charcount");

  textarea.addEventListener("input", () => {
    charcount.textContent = `${textarea.value.length} Zeichen`;
    submitBtn.disabled = textarea.value.trim().length === 0;
  });

  submitBtn.addEventListener("click", () => {
    if (submitted) return;
    submitted = true;
    // Freitext bleibt sichtbar erhalten, bis die Rückmeldung sichtbar ist – und danach weiterhin.
    textarea.disabled = true;
    submitBtn.hidden = true;

    const hint = container.querySelector("#static-hint");
    hint.hidden = false;
    hint.innerHTML = `
      <h3>Worauf es hier ankommt</h3>
      <ul class="insight-list">
        ${step.offlinePoints.map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
      </ul>
    `;

    if (step.aiContext) {
      container.querySelector("#ai-section").hidden = false;
    }

    ctx.enableNext();
    ctx.announce("Deine Antwort wurde abgeschickt. Eine inhaltliche Übersicht wird angezeigt.");
  });

  const aiBtn = container.querySelector("#aiBtn");
  if (aiBtn) {
    aiBtn.addEventListener("click", async () => {
      const answerText = textarea.value.trim();
      if (!answerText) return;
      aiBtn.disabled = true;
      const status = container.querySelector("#ai-status");
      const answerBox = container.querySelector("#ai-answer");
      status.textContent = "Feedback wird eingeholt …";
      answerBox.classList.remove("show");
      try {
        const { answer } = await ctx.ai.requestFreetextFeedback({
          stepId: step.id,
          contentId: ctx.content.id,
          aiContext: step.aiContext,
          task: [step.scenario, step.prompt].filter(Boolean).join("\n\n"),
          answer: answerText
        });
        answerBox.textContent = answer;
        answerBox.classList.add("show");
        status.textContent = "";
      } catch (err) {
        status.textContent = "";
        answerBox.textContent = err.message || "Das KI-Feedback ist gerade nicht verfügbar. Die Übersicht oben gilt unabhängig davon.";
        answerBox.classList.add("show");
      } finally {
        aiBtn.disabled = false;
      }
    });
  }
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
