const jwt = require("jsonwebtoken");
const { supabaseClient } = require("../config/db");

const JWT_SECRET = process.env.JWT_SECRET || "cbit_secret_jwt_key_2026";
const ADMIN_REGISTRATION_SECRET = process.env.ADMIN_REGISTRATION_SECRET || "cbit_admin_2026";

// Helper to generate custom JWT
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Helper to generate clean slugs
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars
    .replace(/\-\-+/g, "-"); // Replace multiple - with single -
}

/**
 * Register User (Student, Founder, or Admin)
 */
async function registerUser(req, res) {
  const { 
    email, 
    password, 
    name, 
    role,
    program, // Student only
    year,    // Student only
    company, // Founder only
    startupStage, // Founder only
    adminSecret // Admin only
  } = req.body;

  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: "Missing email, password, name, or role" });
  }

  const sanitizedRole = role.toUpperCase();
  if (!["STUDENT", "FOUNDER", "ADMIN"].includes(sanitizedRole)) {
    return res.status(400).json({ error: "Invalid role specified" });
  }

  // 1. Role-specific Validations
  if (sanitizedRole === "ADMIN") {
    if (adminSecret !== ADMIN_REGISTRATION_SECRET) {
      return res.status(403).json({ error: "Invalid admin registration secret code" });
    }
  } else if (sanitizedRole === "STUDENT") {
    if (!program || !year) {
      return res.status(400).json({ error: "Students must provide program and current year" });
    }
  } else if (sanitizedRole === "FOUNDER") {
    if (!company || !startupStage) {
      return res.status(400).json({ error: "Founders must provide company name and startup stage" });
    }
  }

  try {
    // ---- Supabase Registration ----
    console.log(`[Supabase Auth] Signing up user: ${email}`);
    const { data: authData, error: authError } = await supabaseClient.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error("Supabase Auth returned no user data");

    const uid = authData.user.id;
    
    // Save base user in PostgreSQL users table
    const { error: dbError } = await supabaseClient.from("users").insert([{
      id: uid,
      email: email.toLowerCase().trim(),
      name,
      role: sanitizedRole,
      avatar_url: null,
      headline: sanitizedRole === "FOUNDER" ? `Founder of ${company}` : sanitizedRole === "STUDENT" ? `${program} Student` : "Administrator",
      program: program || "",
      year: year || "",
      linkedin: "",
      github: "",
      resume_url: "",
      skills: [],
      projects: [],
      startup_interests: [],
      saved_startup_slugs: []
    }]);

    if (dbError) throw dbError;

    // Save founder profile if user is a Founder
    if (sanitizedRole === "FOUNDER") {
      const companySlug = slugify(company);
      const { error: fpError } = await supabaseClient.from("founder_profiles").insert([{
        user_id: uid,
        slug: slugify(name),
        title: "Founder",
        company,
        company_slug: companySlug,
        graduation_year: new Date().getFullYear(),
        industry: "",
        startup_stage: startupStage || "Idea",
        funding_stage: "Idea",
        revenue_stage: "",
        location: "Hyderabad",
        hiring: false,
        mentorship: true,
        bio: "",
        journey: [],
        achievements: [],
        funding: "",
        revenue: "",
        website: "",
        tone: ""
      }]);

      if (fpError) throw fpError;
      
      // Also register startup stub in startups table
      const { error: sError } = await supabaseClient.from("startups").insert([{
        slug: companySlug,
        name: company,
        college: "CBIT",
        description: "",
        short_description: `Empowered by Founders Club. Founded by ${name}`,
        industry: "",
        funding_stage: startupStage || "Idea",
        founded_year: new Date().getFullYear(),
        location: "Hyderabad",
        hiring: false,
        website: "",
        tech_stack: [],
        founder_slugs: [slugify(name)],
        team_size: 1,
        active_users: "",
        annual_revenue: "",
        raised: "",
        highlights: [],
        tone: ""
      }]);
      
      if (sError) {
        console.warn("Startup stub insert error (might already exist):", sError.message);
      }
    }

    const token = generateToken({ id: uid, email, role: sanitizedRole });
    return res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: uid,
        email,
        name,
        role: sanitizedRole
      }
    });
  } catch (err) {
    console.error("Registration Controller Error:", err);
    return res.status(500).json({ error: err.message || "Failed to register user" });
  }
}

/**
 * Login User
 */
async function loginUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }

  try {
    // ---- Supabase Login ----
    console.log(`[Supabase Auth] Attempting login: ${email}`);
    const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    });

    if (authError) {
      return res.status(401).json({ error: authError.message || "Invalid credentials" });
    }

    const uid = authData.user.id;

    // Fetch user details from users table
    const { data: userProfile, error: dbError } = await supabaseClient
      .from("users")
      .select("*")
      .eq("id", uid)
      .single();

    if (dbError || !userProfile) {
      return res.status(404).json({ error: "User profile not found in database" });
    }

    const token = generateToken({ id: uid, email: userProfile.email, role: userProfile.role });

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: userProfile.id,
        email: userProfile.email,
        name: userProfile.name,
        role: userProfile.role,
        avatarUrl: userProfile.avatar_url,
        headline: userProfile.headline,
        program: userProfile.program,
        year: userProfile.year,
      }
    });
  } catch (err) {
    console.error("Login Controller Error:", err);
    return res.status(500).json({ error: err.message || "Failed to log in" });
  }
}

/**
 * Get Current User Profile (Protected)
 */
async function getMe(req, res) {
  // User is injected by authMiddleware (containing id, email, role)
  const { id } = req.user;

  try {
    const { data: userProfile, error: dbError } = await supabaseClient
      .from("users")
      .select("*")
      .eq("id", id)
      .single();

    if (dbError || !userProfile) {
      return res.status(404).json({ error: "User profile not found" });
    }

    return res.status(200).json({
      user: {
        id: userProfile.id,
        email: userProfile.email,
        name: userProfile.name,
        role: userProfile.role,
        avatarUrl: userProfile.avatar_url,
        headline: userProfile.headline,
        program: userProfile.program,
        year: userProfile.year,
        linkedIn: userProfile.linkedin,
        github: userProfile.github,
        resumeUrl: userProfile.resume_url,
        skills: userProfile.skills,
        projects: userProfile.projects,
        startupInterests: userProfile.startup_interests,
      }
    });
  } catch (err) {
    console.error("GetMe Controller Error:", err);
    return res.status(500).json({ error: "Failed to fetch user profile" });
  }
}

module.exports = {
  registerUser,
  loginUser,
  getMe
};
