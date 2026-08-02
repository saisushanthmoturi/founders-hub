import { getCurrentUser } from "@/lib/auth/session";
import { getUserProfileData, getStartupBySlug } from "@/lib/firebase/fetchers";
import { ProfileClient } from "./profile-client";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    return <ProfileClient profile={null} savedStartups={[]} />;
  }

  const profile = await getUserProfileData(user.id, user.role);

  if (!profile) {
    return <ProfileClient profile={null} savedStartups={[]} />;
  }

  const savedStartups = [];
  if (profile.savedStartupSlugs) {
    for (const slug of profile.savedStartupSlugs) {
      const startup = await getStartupBySlug(slug);
      if (startup) savedStartups.push(startup);
    }
  }

  return <ProfileClient profile={profile} savedStartups={savedStartups} />;
}
