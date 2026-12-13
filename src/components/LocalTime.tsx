"use client";
import { useEffect, useState } from "react";
import { useWorld } from "./world/World";
import { description } from "@/lib/london/weather";
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
});
export function LocalTime() {
  const { conditions } = useWorld();
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => setTime(clock.format(new Date()));
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="place">
      <span />
      London, UK {time && <time>{time}</time>}
      {conditions && (
        <a
          className="forecast"
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
          title={
            "London at " +
            clock.format(conditions.time * 1000) +
            " · Open-Meteo"
          }
        >
          {Math.round(conditions.temperature)}°C · {description(conditions)}
        </a>
      )}
    </div>
  );
}
