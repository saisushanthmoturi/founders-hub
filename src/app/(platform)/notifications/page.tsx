import { getCurrentUser } from "@/lib/auth/session";
import { getNotifications } from "@/lib/firebase/fetchers";
import { NotificationsClient } from "./notifications-client";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  const notifications = user ? await getNotifications(user.id) : [];
  return <NotificationsClient notifications={notifications} />;
}
