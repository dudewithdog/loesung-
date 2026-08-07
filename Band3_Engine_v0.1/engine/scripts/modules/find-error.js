// Modul 5.2 – Fehler finden.
// In einem Vertrag, Formular, Schreiben oder Vorgang wird eine problematische
// Stelle gesucht. Die Rückmeldung erklärt sachlich, warum eine Stelle
// problematisch ist (oder nicht) und welche Folge entstehen kann.
// Keine Bewertung der Person, kein "falsch" – nur Sacherklärung.

export function renderFindError(container, step, ctx) {
  let chosenId = null;
  let checked = false;

  container.innerHTML = `
    <div class="step-kicker"><span class="icon" aria-hidden="true">${ctx.getIcon("findError", "🔍")}</span>
      <span>Fehler finden</span></div>
    <h2>${escapeHtml(step.title)}</h2>
    ${step.documentLabel ? `<p class="lead">${escapeHtml(step.documentLabel)}</p>` : ""}
    <div class="doc-text">${escapeHtml(step.documentText)}</div>
    <p class="question">${escapeHtml(step.instruction)}</p>
    <ul class="spot-list" role="list" id="spot-list"></ul>
    <div id="spot-feedback" hidden></div>
    <div class="actions">
      <button type="button" class="btn btn-primary" id="checkBtn" disabled>Einschätzung ansehen</button>
    </div>
  `;

  const list = container.querySelector("#spot-list");
  step.spots.forEach((spot) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "spot-btn";
    btn.setAttribute("aria-pressed", "false");
    btn.dataset.spotId = spot.id;
    btn.textContent = spot.label;
    btn.addEventListener("click", () => {
      if (checked) return;
      chosenId = spot.id;
      [...list.querySelectorAll(".spot-btn")].forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      container.querySelector("#checkBtn").disabled = false;
      ctx.announce(`Ausgewählt: ${spot.label}`);
    });
    li.appendChild(btn);
    list.appendChild(li);
  });

  container.querySelector("#checkBtn").addEventListener("click", () => {
    if (!chosenId || checked) return;
    checked = true;
    const chosenSpot = step.spots.find((s) => s.id === chosenId);
    const issueSpot = step.spots.find((s) => s.isIssue);

    [...list.querySelectorAll(".spot-btn")].forEach((b) => {
      b.disabled = true;
      if (b.dataset.spotId === issueSpot.id) b.classList.add("correct");
      else if (b.dataset.spotId === chosenId) b.classList.add("incorrect");
    });

    const box = container.querySelector("#spot-feedback");
    box.hidden = false;
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Einschätzung");
    const parts = [];
    parts.push(`
      <div class="consequence">
        <h3>Die eigentliche Stelle</h3>
        <div>${escapeHtml(issueSpot.label)}</div>
        <div style="margin-top:8px">${escapeHtml(issueSpot.explanation)}</div>
      </div>`);
    if (chosenSpot.id !== issueSpot.id) {
      parts.push(`
        <div class="consequence alt">
          <h3>Zur gewählten Stelle</h3>
          <div>${escapeHtml(chosenSpot.explanation)}</div>
        </div>`);
    }
    box.innerHTML = parts.join("");

    container.querySelector("#checkBtn").hidden = true;
    ctx.enableNext();
    ctx.announce("Die Einschätzung wird angezeigt.");
  });
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
