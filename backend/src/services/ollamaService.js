const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "deepseek-r1:latest";
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 8000);
const GEOCODER_TIMEOUT_MS = Number(process.env.GEOCODER_TIMEOUT_MS || 7000);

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

const normalizeCity = (city) => String(city || "").trim().toLowerCase();

const extractCityFromText = (text) => {
  const raw = String(text || "").trim();
  if (!raw) return null;

  const lower = raw.toLowerCase();

  if (lower.includes("jaipur")) return "jaipur";
  if (lower.includes("delhi")) return "delhi";

  const flyToMatch = raw.match(/fly\s+to\s+([a-zA-Z\s-]+)/i);
  if (flyToMatch?.[1]) {
    return normalizeCity(flyToMatch[1].replace(/[^\w\s-]/g, ""));
  }

  return null;
};

const parseModelJson = (rawText) => {
  try {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    return normalizeCity(parsed.city || parsed.target || "");
  } catch (error) {
    return null;
  }
};

const geocodeCity = async (city) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEOCODER_TIMEOUT_MS);

  try {
    const query = new URLSearchParams({
      q: city,
      format: "json",
      limit: "1"
    });

    const response = await fetch(`https://nominatim.openstreetmap.org/search?${query.toString()}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "cesium-ai-poc-demo/1.0"
      },
      signal: controller.signal
    });

    if (!response.ok) {
      return null;
    }

    const results = await response.json();
    if (!Array.isArray(results) || results.length === 0) {
      return null;
    }

    const top = results[0];
    return {
      city: city
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(" "),
      longitude: Number(top.lon),
      latitude: Number(top.lat),
      height: 30000
    };
  } catch (error) {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

const resolveCityTarget = async (city) => {
  const normalized = normalizeCity(city);
  if (!normalized) return null;
  if (CITY_MAP[normalized]) return CITY_MAP[normalized];
  return geocodeCity(normalized);
};

const getMapCommandFromQuery = async (query) => {
  const prompt = [
    "You are a command router for a Cesium globe.",
    'Extract city from user query and return only JSON: {"city":"<city-name>"} or {"city":"unknown"}',
    `User query: ${query}`
  ].join("\n");

  const fallbackCity = extractCityFromText(query);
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
    const modelCity = parseModelJson(modelOutput);
    const city = modelCity && modelCity !== "unknown" ? modelCity : fallbackCity;
    const target = await resolveCityTarget(city);

    return target
      ? { action: "flyTo", target }
      : {
        action: "unsupported",
        message: "Could not identify the city. Try: fly to mumbai"
      };
  } catch (error) {
    // Continue with fallback city parsing if Ollama is down/slow.
    const target = await resolveCityTarget(fallbackCity);
    if (target) {
      return { action: "flyTo", target };
    }

    return {
      action: "unsupported",
      message: "Could not identify the city. Try: fly to mumbai"
    };
  } finally {
    clearTimeout(timer);
  }
};

module.exports = {
  getMapCommandFromQuery
};
