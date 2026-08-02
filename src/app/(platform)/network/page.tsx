import { getNetworkMembers } from "@/lib/firebase/fetchers";
import { NetworkClient } from "./network-client";

export const dynamic = "force-dynamic";

export default async function NetworkPage() {
  const members = await getNetworkMembers();
  return <NetworkClient members={members} />;
}
