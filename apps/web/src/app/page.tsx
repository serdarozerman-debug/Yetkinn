import { redirect } from "next/navigation";

// Root catches / and hands off to (marketing) group layout
export default function RootPage() {
  redirect("/home");
}
