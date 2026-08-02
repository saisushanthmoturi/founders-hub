import { supabase } from "./admin";
import type {
  Founder,
  Startup,
  Internship,
  EventItem,
  NewsItem,
  OfficeHourSlot,
  FounderPost,
  NotificationItem,
} from "../types";

// Helper to format ISO dates cleanly
function toISOString(timestamp: any): string {
  if (!timestamp) return new Date().toISOString();
  if (typeof timestamp.toISOString === "function") return timestamp.toISOString();
  if (timestamp.toDate && typeof timestamp.toDate === "function") {
    return timestamp.toDate().toISOString();
  }
  return new Date(timestamp).toISOString();
}

// Graceful database error logging utility
function handleDbError(funcName: string, err: any) {
  const isTableMissing = err && (
    err.code === "PGRST205" || 
    (err.message && err.message.includes("does not exist"))
  );
  
  if (isTableMissing) {
    console.warn(`\n⚠️  [Supabase Schema Warning] Table not found in ${funcName}(). Have you executed the updated 'backend/schema.sql' script in your Supabase SQL editor?\n`);
  } else {
    console.error(`Supabase ${funcName} error:`, err?.message || err);
  }
}

// ─── Founders ───────────────────────────────────────────────────────

export async function getFounders(): Promise<Founder[]> {
  try {
    const { data: profiles, error: pError } = await supabase
      .from("founder_profiles")
      .select("*");
    if (pError) throw pError;

    const { data: users, error: uError } = await supabase
      .from("users")
      .select("id, name, linkedin, github")
      .eq("role", "FOUNDER");
    if (uError) throw uError;

    const founders: Founder[] = [];
    const userMap = new Map(users?.map(u => [u.id, u]) || []);

    for (const fp of (profiles || [])) {
      const u = userMap.get(fp.user_id);
      if (!u) continue;

      const { data: oh } = await supabase
        .from("office_hour_slots")
        .select("*")
        .eq("founder_profile_id", fp.user_id);

      const { data: posts } = await supabase
        .from("founder_posts")
        .select("*")
        .eq("founder_profile_id", fp.user_id);

      founders.push({
        id: fp.user_id,
        slug: fp.slug,
        name: u.name,
        title: fp.title || "Founder",
        company: fp.company,
        companySlug: fp.company_slug,
        graduationYear: fp.graduation_year || new Date().getFullYear(),
        industry: fp.industry || "",
        startupStage: fp.startup_stage || "Idea",
        fundingStage: fp.funding_stage || "Idea",
        revenueStage: fp.revenue_stage || "",
        location: fp.location || "",
        hiring: fp.hiring || false,
        mentorship: fp.mentorship || false,
        bio: fp.bio || "",
        journey: fp.journey || [],
        achievements: fp.achievements || [],
        funding: fp.funding || "",
        revenue: fp.revenue || "",
        linkedIn: u.linkedin || "",
        website: fp.website || "",
        tone: fp.tone || "",
        officeHours: (oh || []).map((o: any) => ({
          id: o.id,
          date: toISOString(o.date),
          mode: o.mode,
          topic: o.topic,
          seatsLeft: o.seats_left
        })),
        recentPosts: (posts || []).map((p: any) => ({
          title: p.title,
          excerpt: p.excerpt,
          publishedAt: toISOString(p.published_at)
        }))
      });
    }
    return founders;
  } catch (err) {
    handleDbError("getFounders", err);
    return [];
  }
}

export async function getFounderBySlug(slug: string): Promise<Founder | null> {
  try {
    const { data: fp, error: pError } = await supabase
      .from("founder_profiles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (pError || !fp) return null;

    const { data: u, error: uError } = await supabase
      .from("users")
      .select("id, name, linkedin, github")
      .eq("id", fp.user_id)
      .maybeSingle();
    if (uError || !u) return null;

    const { data: oh } = await supabase
      .from("office_hour_slots")
      .select("*")
      .eq("founder_profile_id", fp.user_id);

    const { data: posts } = await supabase
      .from("founder_posts")
      .select("*")
      .eq("founder_profile_id", fp.user_id);

    return {
      id: fp.user_id,
      slug: fp.slug,
      name: u.name,
      title: fp.title || "Founder",
      company: fp.company,
      companySlug: fp.company_slug,
      graduationYear: fp.graduation_year || new Date().getFullYear(),
      industry: fp.industry || "",
      startupStage: fp.startup_stage || "Idea",
      fundingStage: fp.funding_stage || "Idea",
      revenueStage: fp.revenue_stage || "",
      location: fp.location || "",
      hiring: fp.hiring || false,
      mentorship: fp.mentorship || false,
      bio: fp.bio || "",
      journey: fp.journey || [],
      achievements: fp.achievements || [],
      funding: fp.funding || "",
      revenue: fp.revenue || "",
      linkedIn: u.linkedin || "",
      website: fp.website || "",
      tone: fp.tone || "",
      officeHours: (oh || []).map((o: any) => ({
        id: o.id,
        date: toISOString(o.date),
        mode: o.mode,
        topic: o.topic,
        seatsLeft: o.seats_left
      })),
      recentPosts: (posts || []).map((p: any) => ({
        title: p.title,
        excerpt: p.excerpt,
        publishedAt: toISOString(p.published_at)
      }))
    };
  } catch (err) {
    handleDbError("getFounderBySlug", err);
    return null;
  }
}

export async function getFoundersByCompanySlug(companySlug: string): Promise<Founder[]> {
  try {
    const { data: profiles, error: pError } = await supabase
      .from("founder_profiles")
      .select("*")
      .eq("company_slug", companySlug);
    if (pError) throw pError;

    const { data: users, error: uError } = await supabase
      .from("users")
      .select("id, name, linkedin, github")
      .eq("role", "FOUNDER");
    if (uError) throw uError;

    const founders: Founder[] = [];
    const userMap = new Map(users?.map(u => [u.id, u]) || []);

    for (const fp of (profiles || [])) {
      const u = userMap.get(fp.user_id);
      if (!u) continue;

      founders.push({
        id: fp.user_id,
        slug: fp.slug,
        name: u.name,
        title: fp.title || "Founder",
        company: fp.company,
        companySlug: fp.company_slug,
        graduationYear: fp.graduation_year || new Date().getFullYear(),
        industry: fp.industry || "",
        startupStage: fp.startup_stage || "Idea",
        fundingStage: fp.funding_stage || "Idea",
        revenueStage: fp.revenue_stage || "",
        location: fp.location || "",
        hiring: fp.hiring || false,
        mentorship: fp.mentorship || false,
        bio: fp.bio || "",
        journey: fp.journey || [],
        achievements: fp.achievements || [],
        funding: fp.funding || "",
        revenue: fp.revenue || "",
        linkedIn: u.linkedin || "",
        website: fp.website || "",
        tone: fp.tone || "",
        officeHours: [],
        recentPosts: [],
      });
    }
    return founders;
  } catch (err) {
    handleDbError("getFoundersByCompanySlug", err);
    return [];
  }
}

// ─── Startups ───────────────────────────────────────────────────────

export async function getStartups(): Promise<Startup[]> {
  try {
    // 1. Get company slugs of registered founders
    const { data: profiles, error: pError } = await supabase
      .from("founder_profiles")
      .select("company_slug");
    if (pError) throw pError;

    const registeredCompanySlugs = new Set(
      (profiles || []).map((p: any) => p.company_slug).filter(Boolean)
    );

    // 2. Fetch startups
    const { data, error } = await supabase.from("startups").select("*");
    if (error) throw error;

    // 3. Filter to only show startups linked to a registered founder
    const filteredData = (data || []).filter((s: any) => registeredCompanySlugs.has(s.slug));

    return filteredData.map((s: any) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      college: s.college || "CBIT",
      description: s.description || "",
      shortDescription: s.short_description || "",
      industry: s.industry || "",
      fundingStage: s.funding_stage || "Idea",
      foundedYear: s.founded_year || new Date().getFullYear(),
      location: s.location || "",
      hiring: s.hiring || false,
      website: s.website || "",
      techStack: s.tech_stack || [],
      founderSlugs: s.founder_slugs || [],
      metrics: {
        teamSize: s.team_size || 1,
        activeUsers: s.active_users || "",
        annualRevenue: s.annual_revenue || "",
        raised: s.raised || "",
      },
      highlights: s.highlights || [],
      tone: s.tone || "",
    }));
  } catch (err) {
    handleDbError("getStartups", err);
    return [];
  }
}

export async function getStartupBySlug(slug: string): Promise<Startup | null> {
  try {
    const { data: s, error } = await supabase
      .from("startups")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error || !s) return null;
    return {
      id: s.id,
      slug: s.slug,
      name: s.name,
      college: s.college || "CBIT",
      description: s.description || "",
      shortDescription: s.short_description || "",
      industry: s.industry || "",
      fundingStage: s.funding_stage || "Idea",
      foundedYear: s.founded_year || new Date().getFullYear(),
      location: s.location || "",
      hiring: s.hiring || false,
      website: s.website || "",
      techStack: s.tech_stack || [],
      founderSlugs: s.founder_slugs || [],
      metrics: {
        teamSize: s.team_size || 1,
        activeUsers: s.active_users || "",
        annualRevenue: s.annual_revenue || "",
        raised: s.raised || "",
      },
      highlights: s.highlights || [],
      tone: s.tone || "",
    };
  } catch (err) {
    handleDbError("getStartupBySlug", err);
    return null;
  }
}

// ─── Internships ────────────────────────────────────────────────────

export async function getInternships(): Promise<Internship[]> {
  try {
    const { data, error } = await supabase
      .from("internships")
      .select("*")
      .order("posted_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((i: any) => ({
      id: i.id,
      title: i.title,
      company: i.company,
      companySlug: i.company_slug,
      founderName: i.founder_name,
      founderSlug: i.founder_slug,
      location: i.location || "",
      remote: i.remote || false,
      type: i.type || "Internship",
      stipend: i.stipend || "",
      postedAt: toISOString(i.posted_at),
      skills: i.skills || [],
      description: i.description || "",
      applyUrl: i.apply_url || "",
    }));
  } catch (err) {
    handleDbError("getInternships", err);
    return [];
  }
}

// ─── Events ─────────────────────────────────────────────────────────

export async function getEvents(): Promise<EventItem[]> {
  try {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("start_at", { ascending: true });
    if (error) throw error;
    return (data || []).map((e: any) => ({
      id: e.id,
      title: e.title,
      type: e.type,
      startAt: toISOString(e.start_at),
      endAt: toISOString(e.end_at),
      venue: e.venue || "",
      format: e.format,
      host: e.host || "",
      description: e.description || "",
      seats: e.seats || 50,
      registered: e.registered || 0,
      tags: e.tags || [],
    }));
  } catch (err) {
    handleDbError("getEvents", err);
    return [];
  }
}

// ─── News ───────────────────────────────────────────────────────────

export async function getNews(): Promise<NewsItem[]> {
  try {
    const { data, error } = await supabase
      .from("news")
      .select("*")
      .order("published_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((n: any) => ({
      id: n.id,
      headline: n.headline,
      source: n.source || "",
      publishedAt: toISOString(n.published_at),
      summary: n.summary || "",
    }));
  } catch (err) {
    handleDbError("getNews", err);
    return [];
  }
}

// ─── User Profile ───────────────────────────────────────────────────

export interface UserProfileData {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
  headline?: string;
  program?: string;
  year?: string;
  linkedIn?: string;
  github?: string;
  resumeUrl?: string;
  skills?: string[];
  projects?: { name: string; summary: string }[];
  startupInterests?: string[];
  savedStartupSlugs?: string[];
  mentorshipRequests?: any[];
  applications?: any[];
  founderProfile?: any;
  startup?: any;
  hostedOfficeHours?: any[];
  receivedMentorshipRequests?: any[];
}

export async function getUserProfileData(userId: string, role: string): Promise<UserProfileData | null> {
  try {
    const { data: user, error: uError } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (uError || !user) return null;

    const baseData: UserProfileData = {
      id: userId,
      name: user.name,
      email: user.email,
      role: user.role || role,
      avatarUrl: user.avatar_url || null,
      headline: user.headline || "",
      linkedIn: user.linkedin || "",
      github: user.github || "",
    };

    if (user.role === "FOUNDER") {
      const { data: fp } = await supabase
        .from("founder_profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (fp) {
        baseData.founderProfile = {
          slug: fp.slug,
          title: fp.title,
          company: fp.company,
          companySlug: fp.company_slug,
          graduationYear: fp.graduation_year,
          industry: fp.industry,
          startupStage: fp.startup_stage,
          fundingStage: fp.funding_stage,
          revenueStage: fp.revenue_stage,
          location: fp.location,
          hiring: fp.hiring,
          mentorship: fp.mentorship,
          bio: fp.bio,
          journey: fp.journey,
          achievements: fp.achievements,
          funding: fp.funding,
          revenue: fp.revenue,
          website: fp.website,
          tone: fp.tone,
        };

        if (fp.company_slug) {
          const { data: startup } = await supabase
            .from("startups")
            .select("*")
            .eq("slug", fp.company_slug)
            .maybeSingle();
          if (startup) {
            baseData.startup = {
              id: startup.id,
              slug: startup.slug,
              name: startup.name,
              college: startup.college || "CBIT",
              description: startup.description || "",
              shortDescription: startup.short_description || "",
              industry: startup.industry || "",
              fundingStage: startup.funding_stage || "Idea",
              foundedYear: startup.founded_year || new Date().getFullYear(),
              location: startup.location || "",
              hiring: startup.hiring || false,
              website: startup.website || "",
              techStack: startup.tech_stack || [],
              founderSlugs: startup.founder_slugs || [],
              metrics: {
                teamSize: startup.team_size || 1,
                activeUsers: startup.active_users || "",
                annualRevenue: startup.annual_revenue || "",
                raised: startup.raised || "",
              },
              highlights: startup.highlights || [],
              tone: startup.tone || "",
            };
          }
        }
      }

      const { data: oh } = await supabase
        .from("office_hour_slots")
        .select("*")
        .eq("founder_profile_id", userId);
      baseData.hostedOfficeHours = oh || [];

      const { data: mr } = await supabase
        .from("mentorship_requests")
        .select("*")
        .eq("founder_profile_id", userId);
      
      const received = [];
      if (mr) {
        for (const req of mr) {
          const { data: student } = await supabase
            .from("users")
            .select("name, email")
            .eq("id", req.student_id)
            .maybeSingle();
          received.push({
            id: req.id,
            studentName: student ? student.name : "Unknown Student",
            studentEmail: student ? student.email : "",
            topic: req.topic,
            status: req.status,
            createdAt: toISOString(req.created_at)
          });
        }
      }
      baseData.receivedMentorshipRequests = received;

    } else if (user.role === "STUDENT") {
      baseData.program = user.program || "";
      baseData.year = user.year || "";
      baseData.resumeUrl = user.resume_url || "";
      baseData.skills = user.skills || [];
      baseData.projects = user.projects || [];
      baseData.startupInterests = user.startup_interests || [];
      baseData.savedStartupSlugs = user.saved_startup_slugs || [];

      const { data: mr } = await supabase
        .from("mentorship_requests")
        .select("*")
        .eq("student_id", userId);
      
      const requests = [];
      if (mr) {
        for (const req of mr) {
          const { data: founder } = await supabase
            .from("users")
            .select("name")
            .eq("id", req.founder_profile_id)
            .maybeSingle();
          requests.push({
            id: req.id,
            founder: founder ? founder.name : "Unknown Founder",
            topic: req.topic,
            status: req.status,
          });
        }
      }
      baseData.mentorshipRequests = requests;

      const { data: apps } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", userId);
      
      const studentApps = [];
      if (apps) {
        for (const app of apps) {
          const { data: internship } = await supabase
            .from("internships")
            .select("title, company")
            .eq("id", app.internship_id)
            .maybeSingle();
          studentApps.push({
            id: app.id,
            role: internship ? internship.title : "Unknown Role",
            company: internship ? internship.company : "Unknown Company",
            status: app.status,
          });
        }
      }
      baseData.applications = studentApps;
    }

    return baseData;
  } catch (err) {
    handleDbError("getUserProfileData", err);
    return null;
  }
}

export interface NetworkMember {
  id: string;
  name: string;
  email: string;
  role: string;
  headline?: string;
  program?: string;
  year?: string;
  skills?: string[];
  company?: string;
  companySlug?: string;
  linkedin?: string;
  github?: string;
}

export async function getNetworkMembers(): Promise<NetworkMember[]> {
  try {
    const { data: users, error: uError } = await supabase
      .from("users")
      .select("*")
      .neq("role", "ADMIN");
    if (uError) throw uError;

    const { data: profiles, error: pError } = await supabase
      .from("founder_profiles")
      .select("user_id, company, company_slug");
    if (pError) throw pError;

    const fpMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

    return (users || []).map((u: any) => {
      const fp = fpMap.get(u.id);
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        headline: u.headline || "",
        program: u.program || "",
        year: u.year || "",
        skills: u.skills || [],
        company: fp ? fp.company : "",
        companySlug: fp ? fp.company_slug : "",
        linkedin: u.linkedin || "",
        github: u.github || "",
      };
    });
  } catch (err) {
    handleDbError("getNetworkMembers", err);
    return [];
  }
}

export async function getNotifications(userId: string): Promise<NotificationItem[]> {
  try {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((n: any) => ({
      id: n.id,
      title: n.title,
      detail: n.detail || "",
      createdAt: toISOString(n.created_at),
      type: n.type || "",
      read: n.read ?? false,
    }));
  } catch (err) {
    handleDbError("getNotifications", err);
    return [];
  }
}
