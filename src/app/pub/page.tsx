import { Suspense } from "react";
import { Taps } from "./taps";

export const metadata = { title: "The PubMaxx Arms" };
export default function Page() {
  return (
    <Suspense
      fallback={
        <main id="main-content">
          <h1>The PubMaxx Arms</h1>
        </main>
      }
    >
      <Taps />
    </Suspense>
  );
}
