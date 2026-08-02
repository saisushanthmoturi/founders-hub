export const siteConfig = {
  name: "CBIT Founder Network",
  description:
    "A founder and startup network for current students, alumni founders, mentors, recruiters, and the entrepreneurship cell.",
} as const;

export const navigationItems = [
  { label: "Home", href: "/", icon: "home" },
  { label: "My Network", href: "/network", icon: "network" },
  { label: "Founders", href: "/founders", icon: "users" },
  { label: "Startups", href: "/startups", icon: "rocket" },
  { label: "Internships", href: "/internships", icon: "briefcase" },
  { label: "Events", href: "/events", icon: "calendar" },
  { label: "Profile", href: "/profile", icon: "user" },
] as const;

export const authRoles = [
  {
    title: "Google Login",
    body: "Fastest path for students exploring founders, events, and internships.",
  },
  {
    title: "Student Login",
    body: "Track applications, save startups, and request mentorship from one place.",
  },
  {
    title: "Founder Login",
    body: "Manage office hours, publish roles, and reach high-intent student talent.",
  },
  {
    title: "Admin Login",
    body: "Review verification queues, analytics, content, and platform activity.",
  },
] as const;

export const pageTitles: Array<[string, string]> = [
  ["/", "Today"],
  ["/network", "My network"],
  ["/founders", "Founder directory"],
  ["/startups", "Startup radar"],
  ["/internships", "Open roles"],
  ["/events", "Campus pulse"],
  ["/profile", "Your profile"],
  ["/search", "Global search"],
  ["/notifications", "Notifications"],
  ["/auth", "Sign in"],
  ["/admin", "Admin"],
];
