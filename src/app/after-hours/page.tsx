import { sharing } from "@/lib/sharing";
import { Suspense } from "react";
import { After } from "./radio";
export const metadata = sharing("after-hours");
export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="frame world" id="main-content">
          Tuning in…
        </main>
      }
    >
      <After />
    </Suspense>
  );
}
