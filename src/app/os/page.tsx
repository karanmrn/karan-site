import { sharing } from "@/lib/sharing";
import { Suspense } from "react";
import { Desktop } from "./desktop";
export const metadata = sharing("os");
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
