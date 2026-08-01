import { getStartups } from "@/lib/firebase/fetchers";
import { StartupsClient } from "./startups-client";

export const dynamic = "force-dynamic";

export default async function StartupsPage() {
  const startups = await getStartups();
  return <StartupsClient startups={startups} />;
}
