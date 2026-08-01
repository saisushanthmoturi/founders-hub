import { getFounders, getStartups, getInternships, getEvents } from "@/lib/firebase/fetchers";
import { SearchClient } from "./search-client";

export const dynamic = "force-dynamic";

export default async function SearchPage() {
  const [founders, startups, internships, events] = await Promise.all([
    getFounders(),
    getStartups(),
    getInternships(),
    getEvents(),
  ]);

  return (
    <SearchClient
      founders={founders}
      startups={startups}
      internships={internships}
      events={events}
    />
  );
}
