import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateWorkoutPlan(daysPerWeek: number, focusArea: string) {
  const prompt = `Luo viikoittainen treeniohjelma henkilölle, joka haluaa treenata ${daysPerWeek} kertaa viikossa.
Keskity erityisesti tähän lihasryhmään: ${focusArea}.

Käytä seuraavaa rakennetta jokaiselle päivälle:
### Päivä X: [Treenin nimi]
*   **Arvioitu kesto:** [X] minuuttia
*   **Lämmittely:** [Lyhyt kuvaus]
*   **Liikkeet:**
    1. [Liikkeen nimi] - [Sarjat] x [Toistot]
    2. [Liikkeen nimi] - [Sarjat] x [Toistot]
    ...
*   **Loppuverryttely:** [Lyhyt kuvaus]

Varmista, että liikkeet ovat selkeässä listassa allekkain ja arvioitu kesto on selkeästi näkyvissä jokaiselle päivälle. Käytä suomen kieltä.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "Olet kokenut personal trainer. Luot ammattimaisia, selkeitä ja helppolukuisia treeniohjelmia Markdown-muodossa. Suosi listoja ja selkeitä otsikoita.",
    },
  });

  return response.text;
}
