"use client";
import { useSearchParams } from "next/navigation";
import { Arms } from "./arms";

export function Taps() {
  const tap = Number(useSearchParams().get("tap"));
  return <Arms tap={tap} key={tap} />;
}
