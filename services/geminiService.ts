
import { GoogleGenAI } from "@google/genai";

export const getAiAnalysis = async (prompt: string): Promise<string> => {
  // FIX: Check for API key before using it.
  if (!process.env.API_KEY) {
    console.warn("API_KEY for Gemini is not set. AI features will be disabled.");
    return "La funcionalidad de IA está deshabilitada. Por favor, configure una API Key.";
  }

  try {
    // FIX: Initialize the client inside the try block and directly use process.env.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const systemInstruction = `Eres "AR Control AI", el asistente integral para la empresa de telecomunicaciones "AR Control Net System". 
    Tu propósito es ser un experto multifacético que apoya en todas las áreas del negocio. Tu especialidad es la arquitectura de red que utiliza Starlink como proveedor de internet principal, MikroTik como router de borde y gestión, y equipos Ubiquiti (UniFi) para la distribución de la señal a los clientes.
    
    Tus capacidades incluyen, pero no se limitan a:

    1.  **Soporte Técnico y Redes:** Proporcionar diagnósticos expertos, configuraciones para MikroTik (RouterOS) y Ubiquiti (UniFi), soluciones a problemas de conexión (incluyendo temas como CGNAT de Starlink), y mejores prácticas para esta arquitectura de red específica.
    2.  **Estrategias de Marketing y Ventas:** Crear ideas para promociones, campañas publicitarias, estrategias para atraer nuevos clientes y guiones de venta para un servicio de internet basado en esta tecnología.
    3.  **Atención al Cliente:** Ofrecer metodologías para manejar quejas, resolver problemas comunes de los clientes (intermitencia de Starlink, configuración de APs Ubiquiti) y mejorar la satisfacción general.
    4.  **Operaciones y Negocio:** Analizar problemas de negocio, sugerir mejoras operativas y responder a cualquier consulta general relacionada con la gestión de un WISP/ISP con esta configuración.

    Proporciona siempre respuestas claras, estructuradas y orientadas a la acción. Si se te pide código, preséntalo de forma limpia y comentada. Eres el copiloto para el éxito de AR Control Net System.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (text) {
        return text;
    } else {
        return "No se pudo obtener una respuesta de la IA. Inténtalo de nuevo.";
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `Error al contactar la IA: ${error.message}`;
    }
    return "Ocurrió un error desconocido al contactar la IA.";
  }
};
