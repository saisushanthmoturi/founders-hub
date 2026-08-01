import { getFounders } from "@/lib/firebase/fetchers";
import { FoundersClient } from "./founders-client";

export const dynamic = "force-dynamic";

export default async function FoundersPage() {
  const founders = await getFounders();
  return <FoundersClient founders={founders} />;
}
