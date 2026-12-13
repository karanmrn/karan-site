import { Press } from "@/components/world/Press";
export const metadata = {
  title: "X",
  description: "Posts, favourite replies and off-duty moments from @karansznx.",
};
export default function Page() {
  return (
    <main className="frame press-room" id="main-content">
      <Press archive />
    </main>
  );
}
