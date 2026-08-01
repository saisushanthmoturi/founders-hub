/**
 * Firestore collection names — single source of truth.
 */
export const Collections = {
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
} as const;
