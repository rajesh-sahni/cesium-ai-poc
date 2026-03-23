const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "deepseek-r1:latest";
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 8000);

const CITY_MAP = {
  jaipur: {
    city: "Jaipur",
    longitude: 75.7873,
    latitude: 26.9124,
    height: 25000
  },
  delhi: {
    city: "Delhi",
    longitude: 77.1025,
    latitude: 28.7041,
    height: 25000
  }
};

const extractCommandFromText = (text) => {
  const lower = String(text || "").toLowerCase();
  if (lower.includes("jaipur")) {
    return { action: "flyTo", target: CITY_MAP.jaipur };
  }

  if (lower.includes("delhi")) {
    return { action: "flyTo", target: CITY_MAP.delhi };
  }

  return null;
};

const parseModelJson = (rawText) => {
  try {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    return extractCommandFromText(parsed.city || parsed.target || "");
  } catch (error) {
    return null;
  }
};

const getMapCommandFromQuery = async (query) => {
  const prompt = [
    "You are a command router for a Cesium globe.",
    "Allowed cities: Jaipur, Delhi.",
    'Return only JSON: {"city":"Jaipur"} or {"city":"Delhi"} or {"city":"unknown"}.',
    `User query: ${query}`
  ].join("\n");

  const fallback = extractCommandFromText(query);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);

  try {
    const response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Ollama request failed with status ${response.status}`);
    }

    const data = await response.json();
    const modelOutput = data.response || "";
    const fromModel = parseModelJson(modelOutput);

    return (
      fromModel ||
      fallback || {
        action: "unsupported",
        message: 'Only "fly to jaipur" or "fly to delhi" is supported right now.'
      }
    );
  } catch (error) {
    // For this demo, still support direct commands even if Ollama is down/slow.
    if (fallback) {
      return fallback;
    }

    throw error;
  } finally {
    clearTimeout(timer);
  }
};

module.exports = {
  getMapCommandFromQuery
};
