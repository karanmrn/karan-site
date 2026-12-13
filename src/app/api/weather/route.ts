import { isCurrent } from "@/lib/london/weather";

// Fixed to Tower Bridge. No visitor coordinates or credentials are needed.
const endpoint =
  "https://api.open-meteo.com/v1/forecast?latitude=51.5055&longitude=-0.0754&current=temperature_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,visibility&daily=sunrise,sunset&timeformat=unixtime&timezone=Europe%2FLondon&forecast_days=1";

export async function GET() {
  try {
    const response = await fetch(endpoint, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(3200),
    });
    if (response.ok) {
      const { current: c, daily } = await response.json();
      const reading = {
        time: c.time,
        temperature: c.temperature_2m,
        cloud: c.cloud_cover,
        code: c.weather_code,
        precipitation: c.precipitation,
        wind: c.wind_speed_10m,
        direction: c.wind_direction_10m,
        visibility: c.visibility,
        sunrise: daily.sunrise[0],
        sunset: daily.sunset[0],
      };
      if (isCurrent(reading))
        return Response.json(reading, {
          headers: { "Cache-Control": "public, max-age=180, s-maxage=300" },
        });
    }
  } catch {
    /* An unavailable sky report must not interrupt the tour. */
  }
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "public, max-age=60" },
  });
}
