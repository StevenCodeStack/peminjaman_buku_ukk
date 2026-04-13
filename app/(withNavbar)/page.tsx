import LandingPage from "@/components/myUI/LandingPage";
import { auth, authNoRedirect } from "@/lib/auth";
import Link from "next/link";

export default async function Home() {
  const user = await authNoRedirect();

  return <LandingPage user={user} />;
}
