import { Suspense } from "react";
import { Taps } from "./taps";
import { Arms } from "./arms";
export const metadata = { title: "The PubMaxx Arms" };
export default function Page() {
  return (
    <Suspense fallback={<Arms tap={0} />}>
      <Taps />
    </Suspense>
  );
}
