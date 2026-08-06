// Austauschbare KI-Anbindung (Pflichtenheft Kap. 9: Trennung von Engine,
// Kapitelinhalt, Theme und KI-Anbindung). Diese Datei ist die einzige Stelle,
// die einen KI-Anbieter kennt. Ein anderer Anbieter lässt sich hier ersetzen,
// ohne server.mjs oder die Engine anzufassen.
//
// Standardanbieter: ein OpenAI-kompatibles API (Responses-Endpunkt).
// Es gibt bewusst KEINEN eingebauten Standard-Modellnamen: Modell und
// Schlüssel müssen als Umgebungsvariable gesetzt werden.

import OpenAI from "openai";

class ConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.status = 503;
  }
}

function buildOpenAiProvider() {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL;

  return {
    isConfigured() {
      return Boolean(apiKey && model);
    },
    async getAnswer({ instructions, input }) {
      if (!apiKey) throw new ConfigurationError("OPENAI_API_KEY fehlt auf dem Server.");
      if (!model) throw new ConfigurationError("OPENAI_MODEL fehlt auf dem Server.");
      const client = new OpenAI({ apiKey });
      const response = await client.responses.create({ model, instructions, input });
      return response.output_text || "Es wurde keine Antwort erzeugt.";
    }
  };
}

// Provider-Auswahl über AI_PROVIDER (aktuell nur "openai" implementiert).
// Neue Anbieter werden hier ergänzt, ohne den Rest des Servers zu ändern.
export function createAiProvider() {
  const providerName = process.env.AI_PROVIDER || "openai";
  switch (providerName) {
    case "openai":
      return buildOpenAiProvider();
    default:
      throw new ConfigurationError(`Unbekannter AI_PROVIDER "${providerName}".`);
  }
}

export { ConfigurationError };
