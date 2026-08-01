export type RoleStage =
  | "Idea"
  | "Pre-seed"
  | "Seed"
  | "Series A"
  | "Profitable";

export interface FounderPost {
  title: string;
  excerpt: string;
  publishedAt: string;
}

export interface OfficeHourSlot {
  id: string;
  date: string;
  mode: "In person" | "Remote";
  topic: string;
  seatsLeft: number;
}

export interface Founder {
  id: string;
  slug: string;
  name: string;
  title: string;
  company: string;
  companySlug: string;
  graduationYear: number;
  industry: string;
  startupStage: RoleStage;
  fundingStage: RoleStage;
  revenueStage: string;
  location: string;
  hiring: boolean;
  mentorship: boolean;
  bio: string;
  journey: string[];
  achievements: string[];
  funding: string;
  revenue?: string;
  linkedIn: string;
  website: string;
  tone: string;
  officeHours: OfficeHourSlot[];
  recentPosts: FounderPost[];
}

export interface Startup {
  id: string;
  slug: string;
  name: string;
  college: string;
  description: string;
  shortDescription: string;
  industry: string;
  fundingStage: RoleStage;
  foundedYear: number;
  location: string;
  hiring: boolean;
  website: string;
  techStack: string[];
  founderSlugs: string[];
  metrics: {
    teamSize: number;
    activeUsers?: string;
    annualRevenue?: string;
    raised?: string;
  };
  highlights: string[];
  tone: string;
}

export interface Internship {
  id: string;
  title: string;
  company: string;
  companySlug: string;
  founderName: string;
  founderSlug: string;
  location: string;
  remote: boolean;
  type: "Internship" | "Part-time";
  stipend: string;
  postedAt: string;
  skills: string[];
  description: string;
  applyUrl: string;
}

export interface EventItem {
  id: string;
  title: string;
  type:
    | "Founder Talk"
    | "Hackathon"
    | "Workshop"
    | "Networking"
    | "Office Hours";
  startAt: string;
  endAt: string;
  venue: string;
  format: "In person" | "Hybrid" | "Remote";
  host: string;
  description: string;
  seats: number;
  registered: number;
  tags: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  type: string;
  read: boolean;
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  publishedAt: string;
  summary: string;
}

export interface StudentProfile {
  name: string;
  program: string;
  year: string;
  headline: string;
  skills: string[];
  projects: { name: string; summary: string }[];
  resumeUrl: string;
  linkedIn: string;
  github: string;
  startupInterests: string[];
  mentorshipRequests: {
    founder: string;
    topic: string;
    status: "Pending" | "Accepted" | "Scheduled";
  }[];
  applications: {
    role: string;
    company: string;
    status: "Applied" | "Interview" | "Shortlisted";
  }[];
  savedStartupSlugs: string[];
}
