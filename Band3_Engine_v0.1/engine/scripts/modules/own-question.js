// Modul 5.5 – Eigene Frage.
// Freiwilliges Sicherheitsnetz am Ende der Vertiefung. Wer keine Frage hat,
// beendet die Vertiefung ohne weiteren Schritt (Pflichtenheft 5.5).

export function renderOwnQuestion(container, content, ctx) {
  const cfg = content.ownQuestion;
  if (!cfg || cfg.enabled === false) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  container.innerHTML = `
    <h2>Noch etwas offen?</h2>
    <p class="lead">Freiwillig: Stell hier deine eigene Frage zu diesem Thema. Ohne Frage ist die Vertiefung bereits fertig.</p>
    <label class="visually-hidden" for="own-question-input">Deine Frage</label>
    <textarea class="freetext" id="own-question-input" placeholder="Zum Beispiel: In meinem Vertrag steht …"></textarea>
    <div class="actions">
      <button type="button" class="btn btn-secondary" id="askBtn" disabled>Frage stellen</button>
      <span class="status" id="own-question-status" role="status" aria-live="polite"></span>
    </div>
    <div class="ai-answer" id="own-question-answer"></div>
  `;

  const textarea = container.querySelector("#own-question-input");
  const askBtn = container.querySelector("#askBtn");
  textarea.addEventListener("input", () => {
    askBtn.disabled = textarea.value.trim().length === 0;
  });

  askBtn.addEventListener("click", async () => {
    const question = textarea.value.trim();
    if (!question) return;
    askBtn.disabled = true;
    const status = container.querySelector("#own-question-status");
    const answerBox = container.querySelector("#own-question-answer");
    status.textContent = "Die Frage wird eingeordnet …";
    answerBox.classList.remove("show");
    try {
      const { answer } = await ctx.ai.requestOwnQuestionAnswer({
        contentId: content.id,
        chapterTitle: content.title,
        aiContext: cfg.aiContext,
        question
      });
      answerBox.textContent = answer;
      answerBox.classList.add("show");
      status.textContent = "";
    } catch (err) {
      status.textContent = "";
      answerBox.textContent = err.message || "Die Frage konnte gerade nicht beantwortet werden.";
      answerBox.classList.add("show");
    } finally {
      askBtn.disabled = false;
    }
  });
}
