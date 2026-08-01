import { getEvents } from "@/lib/firebase/fetchers";
import { EventsClient } from "./events-client";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await getEvents();
  return <EventsClient events={events} />;
}
