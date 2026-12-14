// Units at the API boundary: Unix seconds, °C, %, mm per interval, km/h,
// meteorological degrees (from north), metres.
export type LondonWeather = {
  time: number;
  temperature: number;
  cloud: number;
  code: number;
  precipitation: number;
  wind: number;
  direction: number;
  visibility: number;
  sunrise: number;
  sunset: number;
};
export function isCurrent(value: unknown): value is LondonWeather {
  if (!value || typeof value !== "object") return false;
  const w = value as LondonWeather;
  const now = Date.now() / 1000;
  const between = (n: number, min: number, max: number) =>
    Number.isFinite(n) && n >= min && n <= max;
  return (
    between(w.time, now - 2400, now + 120) &&
    between(w.temperature, -50, 55) &&
    between(w.cloud, 0, 100) &&
    Number.isInteger(w.code) &&
    between(w.code, 0, 99) &&
    between(w.precipitation, 0, 500) &&
    between(w.wind, 0, 350) &&
    between(w.direction, 0, 360) &&
    between(w.visibility, 0, 300000) &&
    between(w.sunrise, now - 86400, now + 86400) &&
    between(w.sunset, w.sunrise + 1, w.sunrise + 86400)
  );
}
export function description({ code, precipitation }: LondonWeather) {
  if (code >= 95) return "Thunderstorm";
  if (code === 85 || code === 86 || (code >= 71 && code <= 77)) return "Snow";
  if (code >= 80) return "Showers";
  if (code >= 61) return "Rain";
  if (code >= 51) return "Drizzle";
  if (code === 45 || code === 48) return "Fog";
  if (precipitation > 0) return "Rain";
  return (
    ["Clear", "Mostly clear", "Partly cloudy", "Overcast"][code] ?? "Cloudy"
  );
}

export function atmosphere(data: LondonWeather | null, sky: number) {
  if (!data || sky !== 0) {
    return {
      cloud: 0.36,
      rain: sky === 4 ? 0.75 : 0,
      snow: 0,
      fog: 0,
      wind: 0.24,
      east: 0.18,
      warm: 0,
    };
  }
  const kind = description(data);
  const wet = data.code >= 51 || data.precipitation > 0;
  const snow = kind === "Snow";
  const wind = Math.min(1, data.wind / 45);
  const mist = Math.max(0, 1 - data.visibility / 8000);
  // Golden light follows London's actual sunrise and sunset even across DST.
  const edge = Math.min(
    Math.abs(data.time - data.sunrise),
    Math.abs(data.time - data.sunset),
  );
  return {
    cloud: data.cloud / 100,
    rain:
      wet && !snow
        ? Math.min(1, 0.12 + Math.sqrt(data.precipitation) * 0.58)
        : 0,
    snow: snow ? Math.min(1, 0.3 + data.precipitation) : 0,
    fog: kind === "Fog" ? Math.max(0.7, mist) : mist,
    wind,
    east: -Math.sin((data.direction * Math.PI) / 180) * wind,
    warm: Math.max(0, 1 - edge / 3600),
  };
}
