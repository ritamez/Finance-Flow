import { GoogleGenAI } from "@google/genai";
import { MonthlySummary, BudgetConfig } from "../types";

// Note: In a real production app, this call should be proxied through a backend to protect the API Key.
// Since this is a client-side PWA demo, we use the env variable directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialAdvice = async (
  summary: MonthlySummary,
  config: BudgetConfig,
  month: string
): Promise<string> => {
  try {
    const prompt = `
      Actúa como un asesor financiero experto. Analiza los siguientes datos presupuestarios mensuales para ${month}.
      El usuario sigue una configuración de presupuesto personalizada (Necesidades/Deseos/Ahorros).
      
      Configuración del usuario:
      - Objetivo de Necesidades: ${config.needs}%
      - Objetivo de Deseos: ${config.wants}%
      - Objetivo de Ahorro: ${config.savings}%

      Rendimiento Real:
      - Ingreso Total: $${summary.totalIncome}
      - Gastado en Necesidades: $${summary.needsSpent} (Límite: $${summary.needsLimit})
      - Gastado en Deseos: $${summary.wantsSpent} (Límite: $${summary.wantsLimit})
      - Contribuido a Ahorros: $${summary.savingsSpent} (Objetivo: $${summary.savingsTarget})

      Proporciona consejos concisos y accionables en 3 párrafos cortos en ESPAÑOL:
      1. Analiza dónde se excedieron o quedaron por debajo del presupuesto.
      2. Da consejos específicos sobre cómo mejorar.
      3. Proporciona un cierre motivacional.
      No uses formato markdown como negritas, solo texto plano con saltos de línea.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No se pudo generar el consejo en este momento.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Lo sentimos, nuestro asesor financiero IA no está disponible actualmente. Por favor revisa tu conexión a internet o la clave API.";
  }
};