import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LandingPageContent from "./components/landing/LandingPageContent";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export default async function Home() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: authData } = await supabase.auth.getUser();
    if (authData?.user) {
      redirect("/app/feed");
    }
  } catch (error) {
    console.error("Auth check failed:", error);
  }

  return (
    <LandingPageContent
      isAuthenticated={false}
      userProfile={null}
      userRole="investor"
    />
  );
}
