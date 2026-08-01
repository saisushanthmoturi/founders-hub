import { getInternships } from "@/lib/firebase/fetchers";
import { InternshipsClient } from "./internships-client";

export const dynamic = "force-dynamic";

export default async function InternshipsPage() {
  const internships = await getInternships();
  return <InternshipsClient internships={internships} />;
}
