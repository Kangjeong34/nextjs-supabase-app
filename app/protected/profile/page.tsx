import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", data.claims.sub)
    .single();

  return (
    <div className="flex-1 w-full flex flex-col gap-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-bold text-3xl">내 프로필</h1>
        <p className="text-sm text-muted-foreground">
          프로필 정보를 조회하고 수정합니다.
        </p>
      </div>
      <ProfileForm profile={profile} />
    </div>
  );
}
