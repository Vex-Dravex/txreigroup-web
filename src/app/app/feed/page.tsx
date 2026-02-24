import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import AppHeader from "../components/AppHeader";
import { getPrimaryRole, getUserRoles } from "@/lib/roles";
import FeedContent, { type FeedPost } from "./FeedContent";

export const dynamic = "force-dynamic";

type ViewerProfile = {
  role: "admin" | "investor" | "wholesaler" | "contractor" | "vendor";
  display_name: string | null;
  avatar_url: string | null;
};

type FeedRow = {
  id: string;
  user_id: string;
  title: string | null;
  description: string | null;
  caption: string | null;
  image_url: string | null;
  images: string[] | null;
  created_at: string;
  profiles:
    | {
        id: string;
        display_name: string | null;
        first_name: string | null;
        last_name: string | null;
        avatar_url: string | null;
        role: string | null;
      }
    | Array<{
        id: string;
        display_name: string | null;
        first_name: string | null;
        last_name: string | null;
        avatar_url: string | null;
        role: string | null;
      }>
    | null;
};

function getSingleProfile(profile: FeedRow["profiles"]) {
  if (!profile) return null;
  return Array.isArray(profile) ? profile[0] ?? null : profile;
}

export default async function FeedPage() {
  const supabase = await createSupabaseServerClient();
  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) redirect("/login?mode=signup");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, display_name, avatar_url")
    .eq("id", authData.user.id)
    .single();

  const viewerProfile = (profile as ViewerProfile | null) || null;
  const roles = await getUserRoles(supabase, authData.user.id, viewerProfile?.role || "investor");
  const userRole = getPrimaryRole(roles, viewerProfile?.role || "investor");

  const { data: postsData, error } = await supabase
    .from("user_portfolio_items")
    .select(`
      id,
      user_id,
      title,
      description,
      caption,
      image_url,
      images,
      created_at,
      profiles:user_id (
        id,
        display_name,
        first_name,
        last_name,
        avatar_url,
        role
      )
    `)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Error fetching feed posts:", error);
  }

  const feedPosts: FeedPost[] = ((postsData as FeedRow[] | null) || []).map((item) => ({
    id: item.id,
    user_id: item.user_id,
    title: item.title,
    description: item.description,
    caption: item.caption,
    image_url: item.image_url,
    images: item.images,
    created_at: item.created_at,
    profile: getSingleProfile(item.profiles),
  }));

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <div className="noise-overlay opacity-10" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-purple-600/10 blur-[110px]" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-blue-600/10 blur-[110px]" />
      </div>

      <AppHeader
        userRole={userRole}
        currentPage="home"
        avatarUrl={viewerProfile?.avatar_url || null}
        displayName={viewerProfile?.display_name || null}
        email={authData.user.email}
      />

      <main className="relative z-10 pb-10 pt-4">
        <FeedContent initialPosts={feedPosts} />
      </main>
    </div>
  );
}
