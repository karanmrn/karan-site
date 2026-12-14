import { sharing } from "@/lib/sharing";
import { Walk } from "@/components/world/Walk";
export const metadata = sharing("pub");
export default function Page() {
  return <Walk room="pub" />;
}
