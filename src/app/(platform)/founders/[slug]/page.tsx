import { notFound } from "next/navigation";
import { getFounderBySlug } from "@/lib/firebase/fetchers";
import { FounderProfileView } from "@/components/founders/founder-profile-view";

export const dynamic = "force-dynamic";

export default async function FounderProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const founder = await getFounderBySlug(slug);

  if (!founder) {
    notFound();
  }

  return <FounderProfileView founder={founder} />;
}
