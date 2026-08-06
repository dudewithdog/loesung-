// Dünner Client für die optionale, ausschliesslich serverseitige KI-Anbindung.
// Der Browser sieht nie einen API-Schlüssel (Pflichtenheft Kap. 9).

async function postJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Die Anfrage konnte nicht verarbeitet werden.");
  }
  return data;
}

// Freitext-Feedback zu einem Schritt (Modul 5.3).
export function requestFreetextFeedback({ stepId, contentId, aiContext, task, answer }) {
  return postJson("/api/feedback", { stepId, contentId, aiContext, task, answer });
}

// Eigene, freie Frage am Ende einer Vertiefung (Modul 5.5).
export function requestOwnQuestionAnswer({ contentId, chapterTitle, aiContext, question }) {
  return postJson("/api/frage", { contentId, chapterTitle, aiContext, question });
}
