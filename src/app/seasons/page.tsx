import { sharing } from "@/lib/sharing";
import { Seasons } from "./sleeves";
export const metadata = sharing("seasons");
export default function Page() {
  return <Seasons />;
}
