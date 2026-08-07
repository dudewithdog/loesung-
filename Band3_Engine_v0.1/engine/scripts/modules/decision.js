// Modul 5.1 – Entscheidung mit sichtbaren Folgen.
// Die Person wählt einen Weg. Danach werden die Folgen des gewählten UND
// der verworfenen Wege gezeigt (Pflichtenheft 5.1). Es gibt keine Punkte
// und keine Bewertung der Person – nur nachvollziehbare Folgen.

export function renderDecision(container, step, ctx) {
  let chosenId = null;
  let checked = false;

  container.innerHTML = `
    <div class="step-kicker"><span class="icon" aria-hidden="true">${ctx.getIcon("decision", "🧭")}</span>
      <span>Entscheidung mit Folgen</span></div>
    <h2>${escapeHtml(step.title)}</h2>
    <div class="scenario">${escapeHtml(step.scenario)}</div>
    <p class="question">${escapeHtml(step.question)}</p>
    <ul class="options" role="list" id="opt-list"></ul>
    ${step.multipleReasonable ? `<p class="hint-box">Hinweis: Mehr als ein Weg kann vernünftig sein. Es geht darum, die Folgen zu kennen – nicht um eine einzige „richtige“ Antwort.</p>` : ""}
    <div id="consequences" hidden></div>
    <div class="actions">
      <button type="button" class="btn btn-primary" id="checkBtn" disabled>Folgen ansehen</button>
    </div>
  `;

  const list = container.querySelector("#opt-list");
  step.options.forEach((opt, i) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.setAttribute("aria-pressed", "false");
    btn.dataset.optId = opt.id;
    btn.innerHTML = `<span class="marker" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span>${escapeHtml(opt.text)}</span>`;
    btn.addEventListener("click", () => {
      if (checked) return;
      chosenId = opt.id;
      [...list.querySelectorAll(".option-btn")].forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      container.querySelector("#checkBtn").disabled = false;
      ctx.announce(`Ausgewählt: ${opt.text}`);
    });
    li.appendChild(btn);
    list.appendChild(li);
  });

  container.querySelector("#checkBtn").addEventListener("click", () => {
    if (!chosenId || checked) return;
    checked = true;
    revealConsequences(container, step, chosenId, ctx);
    [...list.querySelectorAll(".option-btn")].forEach((b) => (b.disabled = true));
    container.querySelector("#checkBtn").hidden = true;
    ctx.enableNext();
    ctx.announce("Die Folgen der Wege werden angezeigt.");
  });
}

function revealConsequences(container, step, chosenId, ctx) {
  const box = container.querySelector("#consequences");
  box.hidden = false;
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Folgen der Wege");
  box.innerHTML = step.options
    .map((opt) => {
      const isChosen = opt.id === chosenId;
      return `
        <div class="consequence ${isChosen ? "" : "alt"}">
          <h3>${isChosen ? "Dein gewählter Weg" : "Weg nicht gewählt"}: ${escapeHtml(opt.text)}</h3>
          <div>${escapeHtml(opt.consequence)}</div>
        </div>`;
    })
    .join("");
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
