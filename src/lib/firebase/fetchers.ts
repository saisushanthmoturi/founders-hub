import { adminDb } from "./admin";
import { Collections } from "./collections";
import type {
  Founder,
  Startup,
  Internship,
  EventItem,
  NotificationItem,
  NewsItem,
  FounderPost,
  OfficeHourSlot,
  StudentProfile,
} from "@/lib/types";

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (Array.isArray(value) || (typeof value === "object" && value !== null)) {
    return value as T;
  }
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function toISOString(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "toDate" in value) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

// ─── Safe Execution Wrapper ─────────────────────────────────────────

async function safeDbCall<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.warn("Firestore fetch error (credentials missing or network issue):", error instanceof Error ? error.message : error);
    return fallback;
  }
}

// ─── Founders ───────────────────────────────────────────────────────

export async function getFounders(): Promise<Founder[]> {
  return safeDbCall(async () => {
    const snapshot = await adminDb.collection(Collections.FOUNDER_PROFILES).get();
    const founders: Founder[] = [];

    for (const doc of snapshot.docs) {
      const data = doc.data();

      const ohSnap = await adminDb
        .collection(Collections.OFFICE_HOUR_SLOTS)
        .where("founderProfileId", "==", doc.id)
        .get();
      const officeHours: OfficeHourSlot[] = ohSnap.docs.map((oh) => ({
        id: oh.id,
        date: toISOString(oh.data().date),
        mode: oh.data().mode || "Remote",
        topic: oh.data().topic || "",
        seatsLeft: oh.data().seatsLeft ?? 5,
      }));

      const postSnap = await adminDb
        .collection(Collections.FOUNDER_POSTS)
        .where("founderProfileId", "==", doc.id)
        .get();
      const recentPosts: FounderPost[] = postSnap.docs.map((p) => ({
        title: p.data().title,
        excerpt: p.data().excerpt,
        publishedAt: toISOString(p.data().publishedAt),
      }));

      founders.push({
        id: doc.id,
        slug: data.slug,
        name: data.name,
        title: data.title,
        company: data.company,
        companySlug: data.companySlug,
        graduationYear: data.graduationYear,
        industry: data.industry,
        startupStage: data.startupStage,
        fundingStage: data.fundingStage,
        revenueStage: data.revenueStage || "",
        location: data.location,
        hiring: data.hiring ?? false,
        mentorship: data.mentorship ?? false,
        bio: data.bio,
        journey: parseJsonField<string[]>(data.journey, []),
        achievements: parseJsonField<string[]>(data.achievements, []),
        funding: data.funding,
        revenue: data.revenue,
        linkedIn: data.linkedIn,
        website: data.website,
        tone: data.tone || "",
        officeHours,
        recentPosts,
      });
    }

    return founders;
  }, []);
}

export async function getFounderBySlug(slug: string): Promise<Founder | null> {
  return safeDbCall(async () => {
    const snapshot = await adminDb
      .collection(Collections.FOUNDER_PROFILES)
      .where("slug", "==", slug)
      .limit(1)
      .get();

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    const data = doc.data();

    const ohSnap = await adminDb
      .collection(Collections.OFFICE_HOUR_SLOTS)
      .where("founderProfileId", "==", doc.id)
      .get();
    const officeHours: OfficeHourSlot[] = ohSnap.docs.map((oh) => ({
      id: oh.id,
      date: toISOString(oh.data().date),
      mode: oh.data().mode || "Remote",
      topic: oh.data().topic || "",
      seatsLeft: oh.data().seatsLeft ?? 5,
    }));

    const postSnap = await adminDb
      .collection(Collections.FOUNDER_POSTS)
      .where("founderProfileId", "==", doc.id)
      .get();
    const recentPosts: FounderPost[] = postSnap.docs.map((p) => ({
      title: p.data().title,
      excerpt: p.data().excerpt,
      publishedAt: toISOString(p.data().publishedAt),
    }));

    return {
      id: doc.id,
      slug: data.slug,
      name: data.name,
      title: data.title,
      company: data.company,
      companySlug: data.companySlug,
      graduationYear: data.graduationYear,
      industry: data.industry,
      startupStage: data.startupStage,
      fundingStage: data.fundingStage,
      revenueStage: data.revenueStage || "",
      location: data.location,
      hiring: data.hiring ?? false,
      mentorship: data.mentorship ?? false,
      bio: data.bio,
      journey: parseJsonField<string[]>(data.journey, []),
      achievements: parseJsonField<string[]>(data.achievements, []),
      funding: data.funding,
      revenue: data.revenue,
      linkedIn: data.linkedIn,
      website: data.website,
      tone: data.tone || "",
      officeHours,
      recentPosts,
    };
  }, null);
}

export async function getFoundersByCompanySlug(companySlug: string): Promise<Founder[]> {
  return safeDbCall(async () => {
    const snapshot = await adminDb
      .collection(Collections.FOUNDER_PROFILES)
      .where("companySlug", "==", companySlug)
      .get();

    const founders: Founder[] = [];
    for (const doc of snapshot.docs) {
      const data = doc.data();
      founders.push({
        id: doc.id,
        slug: data.slug,
        name: data.name,
        title: data.title,
        company: data.company,
        companySlug: data.companySlug,
        graduationYear: data.graduationYear,
        industry: data.industry,
        startupStage: data.startupStage,
        fundingStage: data.fundingStage,
        revenueStage: data.revenueStage || "",
        location: data.location,
        hiring: data.hiring ?? false,
        mentorship: data.mentorship ?? false,
        bio: data.bio,
        journey: parseJsonField<string[]>(data.journey, []),
        achievements: parseJsonField<string[]>(data.achievements, []),
        funding: data.funding,
        revenue: data.revenue,
        linkedIn: data.linkedIn,
        website: data.website,
        tone: data.tone || "",
        officeHours: [],
        recentPosts: [],
      });
    }
    return founders;
  }, []);
}

// ─── Startups ───────────────────────────────────────────────────────

export async function getStartups(): Promise<Startup[]> {
  return safeDbCall(async () => {
    const snapshot = await adminDb.collection(Collections.STARTUPS).get();
    return snapshot.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        slug: d.slug,
        name: d.name,
        college: d.college || "CBIT",
        description: d.description,
        shortDescription: d.shortDescription,
        industry: d.industry,
        fundingStage: d.fundingStage,
        foundedYear: d.foundedYear,
        location: d.location,
        hiring: d.hiring ?? false,
        website: d.website,
        techStack: parseJsonField<string[]>(d.techStack, []),
        founderSlugs: parseJsonField<string[]>(d.founderSlugs, []),
        metrics: parseJsonField(d.metrics, { teamSize: 0 }),
        highlights: parseJsonField<string[]>(d.highlights, []),
        tone: d.tone || "",
      };
    });
  }, []);
}

export async function getStartupBySlug(slug: string): Promise<Startup | null> {
  return safeDbCall(async () => {
    const snapshot = await adminDb
      .collection(Collections.STARTUPS)
      .where("slug", "==", slug)
      .limit(1)
      .get();

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    const d = doc.data();
    return {
      id: doc.id,
      slug: d.slug,
      name: d.name,
      college: d.college || "CBIT",
      description: d.description,
      shortDescription: d.shortDescription,
      industry: d.industry,
      fundingStage: d.fundingStage,
      foundedYear: d.foundedYear,
      location: d.location,
      hiring: d.hiring ?? false,
      website: d.website,
      techStack: parseJsonField<string[]>(d.techStack, []),
      founderSlugs: parseJsonField<string[]>(d.founderSlugs, []),
      metrics: parseJsonField(d.metrics, { teamSize: 0 }),
      highlights: parseJsonField<string[]>(d.highlights, []),
      tone: d.tone || "",
    };
  }, null);
}

// ─── Internships ────────────────────────────────────────────────────

export async function getInternships(): Promise<Internship[]> {
  return safeDbCall(async () => {
    const snapshot = await adminDb
      .collection(Collections.INTERNSHIPS)
      .orderBy("postedAt", "desc")
      .get();

    return snapshot.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        title: d.title,
        company: d.company,
        companySlug: d.companySlug,
        founderName: d.founderName,
        founderSlug: d.founderSlug,
        location: d.location,
        remote: d.remote ?? false,
        type: d.type || "Internship",
        stipend: d.stipend,
        postedAt: toISOString(d.postedAt),
        skills: parseJsonField<string[]>(d.skills, []),
        description: d.description,
        applyUrl: d.applyUrl,
      };
    });
  }, []);
}

// ─── Events ─────────────────────────────────────────────────────────

export async function getEvents(): Promise<EventItem[]> {
  return safeDbCall(async () => {
    const snapshot = await adminDb
      .collection(Collections.EVENTS)
      .orderBy("startAt", "asc")
      .get();

    return snapshot.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        title: d.title,
        type: d.type,
        startAt: toISOString(d.startAt),
        endAt: toISOString(d.endAt),
        venue: d.venue,
        format: d.format,
        host: d.host,
        description: d.description,
        seats: d.seats,
        registered: d.registeredCount ?? 0,
        tags: parseJsonField<string[]>(d.tags, []),
      };
    });
  }, []);
}

// ─── Notifications ──────────────────────────────────────────────────

export async function getNotifications(userId: string): Promise<NotificationItem[]> {
  return safeDbCall(async () => {
    const snapshot = await adminDb
      .collection(Collections.NOTIFICATIONS)
      .where("userId", "==", userId)
      .orderBy("createdAt", "desc")
      .get();

    return snapshot.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        title: d.title,
        detail: d.detail,
        createdAt: toISOString(d.createdAt),
        type: d.type,
        read: d.read ?? false,
      };
    });
  }, []);
}

// ─── News ───────────────────────────────────────────────────────────

export async function getNews(): Promise<NewsItem[]> {
  return safeDbCall(async () => {
    const snapshot = await adminDb
      .collection(Collections.NEWS)
      .orderBy("publishedAt", "desc")
      .get();

    return snapshot.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        headline: d.headline,
        source: d.source,
        publishedAt: toISOString(d.publishedAt),
        summary: d.summary,
      };
    });
  }, []);
}

// ─── User Profile ───────────────────────────────────────────────────

export async function getUserProfile(userId: string): Promise<StudentProfile | null> {
  return safeDbCall(async () => {
    const userDoc = await adminDb.collection(Collections.USERS).doc(userId).get();
    if (!userDoc.exists) return null;

    const d = userDoc.data()!;

    const mentorSnap = await adminDb
      .collection(Collections.MENTORSHIP_REQUESTS)
      .where("studentId", "==", userId)
      .get();

    const mentorshipRequests = [];
    for (const mr of mentorSnap.docs) {
      const mrData = mr.data();
      let founderName = "Unknown Founder";
      if (mrData.founderProfileId) {
        const fpDoc = await adminDb
          .collection(Collections.FOUNDER_PROFILES)
          .doc(mrData.founderProfileId)
          .get();
        if (fpDoc.exists) {
          founderName = fpDoc.data()?.name || founderName;
        }
      }
      mentorshipRequests.push({
        founder: founderName,
        topic: mrData.topic,
        status: mrData.status,
      });
    }

    const appSnap = await adminDb
      .collection(Collections.APPLICATIONS)
      .where("userId", "==", userId)
      .get();

    const applications = [];
    for (const app of appSnap.docs) {
      const appData = app.data();
      let role = "Unknown Role";
      let company = "Unknown Company";
      if (appData.internshipId) {
        const intDoc = await adminDb
          .collection(Collections.INTERNSHIPS)
          .doc(appData.internshipId)
          .get();
        if (intDoc.exists) {
          role = intDoc.data()?.title || role;
          company = intDoc.data()?.company || company;
        }
      }
      applications.push({
        role,
        company,
        status: appData.status,
      });
    }

    return {
      name: d.name,
      program: d.program || "",
      year: d.year || "",
      headline: d.headline || "",
      skills: parseJsonField<string[]>(d.skills, []),
      projects: parseJsonField<{ name: string; summary: string }[]>(d.projects, []),
      resumeUrl: d.resumeUrl || "",
      linkedIn: d.linkedIn || "",
      github: d.github || "",
      startupInterests: parseJsonField<string[]>(d.startupInterests, []),
      mentorshipRequests,
      applications,
      savedStartupSlugs: parseJsonField<string[]>(d.savedStartupSlugs, []),
    };
  }, null);
}
