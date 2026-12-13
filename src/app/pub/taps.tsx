"use client";
import { Walk } from "@/components/world/Walk";

import { useSearchParams } from "next/navigation";
import { Arms } from "./arms";

export function Taps() {
  const params = useSearchParams();
  if (!params.has("tap")) return <Walk room="pub" />;
  const tap = Number(params.get("tap"));
  return (
    <Walk room="pub">
      <Arms tap={tap} key={tap} />
    </Walk>
  );
}
