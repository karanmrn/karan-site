import { Suspense } from "react";
import { Desktop } from "./desktop";
export const metadata = { title: "Karan OS" };
export default function OS() {
  return (
    <Suspense
      fallback={
        <main className="world frame" id="main-content">
          Starting Karan OS…
        </main>
      }
    >
      <Desktop />
    </Suspense>
  );
}
