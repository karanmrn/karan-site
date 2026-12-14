import { sharing } from "@/lib/sharing";
import { Press } from "@/components/world/Press";
export const metadata = sharing("x");
export default function Page() {
  return (
    <main className="frame press-room" id="main-content">
      <Press />
    </main>
  );
}
