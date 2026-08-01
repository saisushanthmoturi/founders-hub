import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import * as fs from "fs";
import * as path from "path";

// Load .env manually without external dependencies
try {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, "utf-8");
    envConfig.split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("#")) {
        const idx = trimmed.indexOf("=");
        if (idx !== -1) {
          const key = trimmed.substring(0, idx).trim();
          const val = trimmed.substring(idx + 1).trim();
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    });
  }
} catch {
  // Ignore error
}

function getAdminDb() {
  if (getApps().length === 0) {
    const key = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (key) {
      const sa = JSON.parse(key);
      initializeApp({ credential: cert(sa) });
    } else {
      initializeApp({ projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-cbit" });
    }
  }
  return { db: getFirestore(), auth: getAuth() };
}

async function seed() {
  console.log("Seeding Firestore data...");
  const { db } = getAdminDb();

  const Collections = {
    USERS: "users",
    FOUNDER_PROFILES: "founderProfiles",
    FOUNDER_POSTS: "founderPosts",
    STARTUPS: "startups",
    INTERNSHIPS: "internships",
    APPLICATIONS: "applications",
    EVENTS: "events",
    EVENT_REGISTRATIONS: "eventRegistrations",
    OFFICE_HOUR_SLOTS: "officeHourSlots",
    OFFICE_HOUR_BOOKINGS: "officeHourBookings",
    MENTORSHIP_REQUESTS: "mentorshipRequests",
    NOTIFICATIONS: "notifications",
    VERIFICATION_QUEUE: "verificationQueue",
    NEWS: "news",
  };

  async function clearCollection(colName: string) {
    const snap = await db.collection(colName).get();
    const batch = db.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  for (const col of Object.values(Collections)) {
    await clearCollection(col);
  }

  console.log("Cleared existing Firestore documents.");

  // Seed Users
  const studentUserRef = db.collection(Collections.USERS).doc("student-1");
  await studentUserRef.set({
    email: "student@cbit.ac.in",
    name: "Sushanth Moturi",
    role: "STUDENT",
    program: "B.Tech Computer Science",
    year: "3rd Year",
    headline: "Full-stack developer passionate about startups and developer tools",
    linkedIn: "https://linkedin.com/in/sushanth",
    github: "https://github.com/sushanth",
    resumeUrl: "https://resume.io/sushanth",
    skills: ["React", "Next.js", "TypeScript", "Node.js", "Python", "Tailwind CSS"],
    projects: [
      { name: "Alumni Hub", summary: "Platform for CBIT founders and students to connect" },
    ],
    startupInterests: ["Fintech", "DevTools", "AI"],
    savedStartupSlugs: ["stackpay", "cloudnest"],
    createdAt: new Date().toISOString(),
  });

  // Seed Founders
  const f1Ref = db.collection(Collections.FOUNDER_PROFILES).doc("f1");
  await f1Ref.set({
    userId: "founder-1",
    slug: "arjun-mehta",
    name: "Arjun Mehta",
    title: "CEO & Co-founder",
    company: "StackPay",
    companySlug: "stackpay",
    graduationYear: 2018,
    industry: "Fintech",
    startupStage: "Series A",
    fundingStage: "Series A",
    revenueStage: "₹4Cr ARR",
    location: "Hyderabad",
    hiring: true,
    mentorship: true,
    bio: "Building StackPay to simplify B2B payments for Indian SMBs. Previously worked at Razorpay for 2 years before starting up.",
    journey: [
      "2018 — Graduated from CBIT (CSE)",
      "2018–2020 — Software Engineer at Razorpay",
      "2020 — Founded StackPay with college batchmate",
      "2021 — Y Combinator W21 batch",
      "2024 — Series A led by Matrix Partners ($8M)",
    ],
    achievements: ["Y Combinator W21", "Forbes 30 Under 30 Asia 2023", "Processing ₹200Cr+ monthly"],
    funding: "$10.4M total raised",
    revenue: "₹4Cr ARR",
    linkedIn: "https://linkedin.com/in/arjunmehta",
    website: "https://stackpay.in",
    tone: "Fintech builder. YC alum.",
  });

  const f2Ref = db.collection(Collections.FOUNDER_PROFILES).doc("f2");
  await f2Ref.set({
    userId: "founder-2",
    slug: "priya-reddy",
    name: "Priya Reddy",
    title: "Founder & CEO",
    company: "GreenKart",
    companySlug: "greenkart",
    graduationYear: 2019,
    industry: "Agritech",
    startupStage: "Seed",
    fundingStage: "Seed",
    revenueStage: "₹80L ARR",
    location: "Bangalore",
    hiring: true,
    mentorship: true,
    bio: "Building GreenKart to connect organic farmers directly with urban consumers.",
    journey: [
      "2019 — Graduated from CBIT (ECE)",
      "2021 — Started GreenKart",
      "2023 — Raised ₹3.5Cr Seed from Blume Ventures",
    ],
    achievements: ["Nasscom 10,000 Startups", "8,000+ monthly active subscribers"],
    funding: "₹3.5Cr raised",
    revenue: "₹80L ARR",
    linkedIn: "https://linkedin.com/in/priyareddy",
    website: "https://greenkart.co",
    tone: "Farm-to-fork. Sustainable supply chain.",
  });

  // Founder Posts
  await db.collection(Collections.FOUNDER_POSTS).add({
    founderProfileId: "f1",
    title: "Why B2B payments in India is a $50B opportunity",
    excerpt: "Most people think UPI solved payments. It did — for consumers. B2B is still broken...",
    publishedAt: new Date().toISOString(),
  });

  // Office Hours
  await db.collection(Collections.OFFICE_HOUR_SLOTS).add({
    founderProfileId: "f1",
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    mode: "Remote",
    topic: "Fintech product-market fit",
    seatsLeft: 3,
  });

  // Startups
  await db.collection(Collections.STARTUPS).doc("s1").set({
    slug: "stackpay",
    name: "StackPay",
    college: "CBIT",
    description: "StackPay simplifies B2B payments for Indian SMBs with instant reconciliation and smart invoicing. Processing ₹200Cr+ monthly across 15,000 businesses.",
    shortDescription: "B2B payments infrastructure for Indian SMBs",
    industry: "Fintech",
    fundingStage: "Series A",
    foundedYear: 2020,
    location: "Hyderabad",
    hiring: true,
    website: "https://stackpay.in",
    techStack: ["React", "Node.js", "PostgreSQL", "Redis", "Go"],
    founderSlugs: ["arjun-mehta"],
    metrics: { teamSize: 42, activeUsers: "15,000+", annualRevenue: "₹4Cr", raised: "$10.4M" },
    highlights: ["Y Combinator W21 batch", "Processing ₹200Cr+ monthly", "Series A led by Matrix Partners"],
  });

  await db.collection(Collections.STARTUPS).doc("s2").set({
    slug: "greenkart",
    name: "GreenKart",
    college: "CBIT",
    description: "GreenKart connects organic farmers directly with urban consumers.",
    shortDescription: "Farm-to-fork organic produce delivery",
    industry: "Agritech",
    fundingStage: "Seed",
    foundedYear: 2021,
    location: "Bangalore",
    hiring: true,
    website: "https://greenkart.co",
    techStack: ["Next.js", "Python", "FastAPI", "MongoDB"],
    founderSlugs: ["priya-reddy"],
    metrics: { teamSize: 18, activeUsers: "8,000+", annualRevenue: "₹80L", raised: "₹3.5Cr" },
    highlights: ["Nasscom 10,000 Startups", "200+ organic farm partners"],
  });

  // Internships
  await db.collection(Collections.INTERNSHIPS).add({
    title: "Frontend Engineer Intern",
    company: "StackPay",
    companySlug: "stackpay",
    founderName: "Arjun Mehta",
    founderSlug: "arjun-mehta",
    location: "Hyderabad",
    remote: false,
    type: "Internship",
    stipend: "₹25,000/mo",
    postedAt: new Date().toISOString(),
    skills: ["React", "TypeScript", "Tailwind CSS"],
    description: "Work on StackPay's merchant dashboard used by 15,000+ businesses.",
    applyUrl: "https://stackpay.in/careers",
  });

  // Events
  await db.collection(Collections.EVENTS).add({
    title: "Building in Public: From CBIT to YC",
    type: "Founder Talk",
    startAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    endAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 2 * 3600 * 1000).toISOString(),
    venue: "CBIT Seminar Hall",
    format: "Hybrid",
    host: "Arjun Mehta",
    description: "Arjun Mehta shares his journey from CBIT to Y Combinator and building StackPay.",
    seats: 200,
    registeredCount: 156,
    tags: ["YC", "Fintech", "Fundraising"],
  });

  // News
  await db.collection(Collections.NEWS).add({
    headline: "StackPay raises $8M Series A from Matrix Partners",
    source: "YourStory",
    publishedAt: new Date().toISOString(),
    summary: "CBIT alumni startup StackPay announces funding to expand B2B payment offerings across South Asia.",
  });

  // Verification Queue
  await db.collection(Collections.VERIFICATION_QUEUE).add({
    name: "Karthik Rao",
    type: "Founder",
    status: "Pending",
    submittedAt: new Date().toISOString(),
  });

  console.log("Firestore seeding completed successfully!");
}

seed().catch(console.error);
