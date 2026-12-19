/**
 * MAATRAM Platform – Zero-Dependency Built-in Node.js Server
 * Runs immediately with 'npm run dev' or 'node server.js'
 * No npm install required!
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 5000;
const BASE_DIR = __dirname;

// Load .env if present
try {
  const envPath = path.join(BASE_DIR, '.env');
  if (fs.existsSync(envPath)) {
    const envLines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of envLines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx !== -1) {
        const k = trimmed.slice(0, eqIdx).trim();
        const v = trimmed.slice(eqIdx + 1).trim();
        if (!process.env[k]) process.env[k] = v;
      }
    }
  }
} catch (e) {}

// In-memory data store for users & live sessions
let usersDatabase = [
  {
    id: 1,
    full_name: "Sujeeth Kumar (Managing Trustee)",
    email: "admin@maatram.org",
    phone: "9840112233",
    password: "admin123",
    role: "admin",
    district: "Chennai",
    college: "MAATRAM Foundation HQ",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    volunteer_id: "MAT-ADM-2026-001"
  },
  {
    id: 2,
    full_name: "Kavitha Rajan",
    email: "volunteer@maatram.org",
    phone: "9840112244",
    password: "Maatram@123",
    role: "volunteer",
    district: "Chennai",
    college: "Loyola College",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    volunteer_id: "MAT-VOL-2026-042"
  },
  {
    id: 3,
    full_name: "Anandhan Murugan",
    email: "college.student@maatram.org",
    phone: "9876543210",
    password: "college123",
    role: "college_student",
    district: "Madurai",
    college: "Thiagarajar College of Engineering",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
    volunteer_id: "MAT-COL-2026-108"
  },
  {
    id: 4,
    full_name: "Dharshini Selvan",
    email: "school.student@maatram.org",
    phone: "9876543211",
    password: "school123",
    role: "school_student",
    district: "Salem",
    college: "Government Higher Secondary School",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
    volunteer_id: "MAT-SCH-2026-215"
  }
];

let activeUser = {
  is_authenticated: false,
  id: 2,
  full_name: "Kavitha Rajan",
  email: "volunteer@maatram.org",
  phone: "9840112244",
  role: "volunteer",
  district: "Chennai",
  college: "Loyola College",
  avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
  volunteer_id: "MAT-VOL-2026-042"
};

const activities = [
  {
    id: 1,
    title: "Government School Career Mentorship",
    description: "Conduct career guidance and computer skills workshop for 10th & 12th standard students.",
    category: "Education",
    event_date: "2026-11-20",
    district: "Chennai",
    location: "Govt Higher Secondary School, Saidapet",
    required_volunteers: 12,
    registered_count: 9,
    est_hours: 4.0,
    status: "Open",
    is_user_registered: false
  },
  {
    id: 2,
    title: "Youth Coding & Digital Literacy BootCamp",
    description: "Interactive hands-on session introducing Python & Web basics to rural college scholars.",
    category: "Education",
    event_date: "2026-11-22",
    district: "Coimbatore",
    location: "PSG Tech Community Hall, Peelamedu",
    required_volunteers: 15,
    registered_count: 15,
    est_hours: 6.0,
    status: "Ongoing",
    is_user_registered: true
  },
  {
    id: 3,
    title: "Urban Lake Cleanup & Native Sapling Plantation",
    description: "Community environmental drive restoring lake bunds and planting 300 native tree saplings.",
    category: "Environment",
    event_date: "2026-11-27",
    district: "Madurai",
    location: "Vandiyur Lake Promenade",
    required_volunteers: 25,
    registered_count: 18,
    est_hours: 3.5,
    status: "Open",
    is_user_registered: false
  },
  {
    id: 4,
    title: "Rural Free Health & Eye Screening Camp",
    description: "Assist certified ophthalmologists with patient registration and spectacles distribution.",
    category: "Health",
    event_date: "2026-12-05",
    district: "Salem",
    location: "Community Health Center, Omalur",
    required_volunteers: 10,
    registered_count: 7,
    est_hours: 5.0,
    status: "Open",
    is_user_registered: false
  }
];

const studentApplications = [
  {
    id: 1,
    application_id: "MAT-STU-2026-101",
    full_name: "Anand Raj",
    student_id: "STU-2026-441",
    college_name: "Madras Institute of Technology (MIT)",
    department: "Aeronautical Engineering",
    year_of_study: "1st Year",
    district: "Chennai",
    area: "Chromepet",
    email: "anand.mit@gmail.com",
    mobile_number: "9840998877",
    current_stage: 7,
    status: "Selected",
    final_decision: "Selected",
    applied_at: "2026-10-15 10:30",
    history: [
      { stage_number: 1, stage_name: "Application Received", status_label: "Application Received", updated_by: "System", updated_at: "2026-10-15 10:30" },
      { stage_number: 2, stage_name: "Orientation Meeting", status_label: "Orientation Completed", updated_by: "Operations Staff", updated_at: "2026-10-18 14:00" },
      { stage_number: 3, stage_name: "Panel Meeting", status_label: "Panel Meeting Completed", updated_by: "Selection Panel", updated_at: "2026-10-22 11:30" },
      { stage_number: 4, stage_name: "Face-to-Face Meeting", status_label: "Meeting Completed", updated_by: "Sujeeth Kumar", updated_at: "2026-10-28 16:00" },
      { stage_number: 5, stage_name: "Background Verification", status_label: "Verification Completed", updated_by: "Field Staff", updated_at: "2026-11-02 12:15" },
      { stage_number: 6, stage_name: "Final Review", status_label: "Under Final Review", updated_by: "Trustee Board", updated_at: "2026-11-06 17:45" },
      { stage_number: 7, stage_name: "Final Selection", status_label: "Selected", updated_by: "Managing Trustee", updated_at: "2026-11-08 10:00" }
    ]
  }
];

const volunteersList = [
  { id: 1, name: "Kavitha Ramanathan", volunteer_id: "MAT-VOL-2026-001", rank: 1, district: "Chennai", college: "Anna University (CEG)", total_verified_hours: 18.5, total_points: 215, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", skills: "Teaching, Mentorship", availability: "Weekends" },
  { id: 2, name: "Arun Prakash", volunteer_id: "MAT-VOL-2026-002", rank: 2, district: "Coimbatore", college: "CIT Coimbatore", total_verified_hours: 15.0, total_points: 175, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150", skills: "Disaster Relief, Logistics", availability: "Full-time" },
  { id: 3, name: "Meenakshi Sundaram", volunteer_id: "MAT-VOL-2026-003", rank: 3, district: "Madurai", college: "Thiagarajar College of Engg", total_verified_hours: 12.0, total_points: 140, avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150", skills: "Python Bootcamp, STEM", availability: "Weekends" },
  { id: 4, name: "Vigneshwaran K", volunteer_id: "MAT-VOL-2026-004", rank: 4, district: "Tiruchirappalli", college: "NIT Trichy", total_verified_hours: 10.5, total_points: 125, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", skills: "Tree Plantation, Coordination", availability: "Weekends" },
  { id: 5, name: "Divya Bharathi", volunteer_id: "MAT-VOL-2026-005", rank: 5, district: "Salem", college: "Govt College of Engg Salem", total_verified_hours: 8.0, total_points: 95, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150", skills: "Healthcare, Eye Camps", availability: "On-demand" }
];

const eventsList = [
  {
    id: 1,
    title: "MAATRAM Annual Scholarship Induction & Merit Felicitations 2026",
    description: "Honoring 120 higher education scholars entering top tier government and private institutions across Tamil Nadu. Keynote by academic leaders and philanthropists.",
    event_date: "2026-12-05",
    district: "Chennai",
    image_url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800",
    linkedin_url: "https://www.linkedin.com/company/maatram-foundation",
    show_on_dashboard: true,
    likes_count: 342,
    shares_count: 89
  },
  {
    id: 2,
    title: "Free Healthcare & Eye Screening Camp - 500+ Beneficiaries",
    description: "Collaborative medical camp conducted with Aravind Eye Hospital at Madurai Rural center. Over 65 volunteers mobilized for patient guidance.",
    event_date: "2026-11-20",
    district: "Madurai",
    image_url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800",
    linkedin_url: "https://www.linkedin.com/company/maatram-foundation",
    show_on_dashboard: true,
    likes_count: 198,
    shares_count: 45
  }
];

const workLogsList = [
  {
    id: 1,
    volunteer_name: "Kavitha Ramanathan",
    volunteer_id: "MAT-VOL-2026-001",
    activity_title: "Free Medical & Eye Checkup Camp",
    logged_hours: 4.5,
    actual_hours: 4.5,
    verification_status: "Pending",
    created_at: "2026-11-14 14:30",
    remarks: "Managed patient registration desk."
  },
  {
    id: 2,
    volunteer_name: "Arun Prakash",
    volunteer_id: "MAT-VOL-2026-002",
    activity_title: "Green Tamil Nadu - Mega Tree Plantation",
    logged_hours: 6.0,
    actual_hours: 6.0,
    verification_status: "Pending",
    created_at: "2026-11-14 16:45",
    remarks: "Led sapling distribution in Sector B."
  }
];

const auditLogsList = [
  { id: 1, action: "USER_LOGIN", user: "volunteer@maatram.org", details: "Successful authentication", timestamp: "2026-11-15 08:30" },
  { id: 2, action: "STUDENT_STAGE_ADVANCE", user: "admin@maatram.org", details: "Advanced STU-2026-441 to Stage 7", timestamp: "2026-11-14 17:15" }
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (e) {
        resolve({});
      }
    });
  });
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('File Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
}

function renderDashboardTemplate() {
  const basePath = path.join(BASE_DIR, 'templates', 'base.html');
  const dashPath = path.join(BASE_DIR, 'templates', 'dashboard.html');

  if (!fs.existsSync(basePath) || !fs.existsSync(dashPath)) {
    return '<h1>Template Error: base.html or dashboard.html not found</h1>';
  }

  let baseHtml = fs.readFileSync(basePath, 'utf8');
  let dashHtml = fs.readFileSync(dashPath, 'utf8');

  // Extract title
  const titleMatch = dashHtml.match(/{%\s*block\s+title\s*%}([\s\S]*?){%\s*endblock\s*%}/);
  const title = titleMatch ? titleMatch[1].trim() : "MAATRAM – Volunteer Management Platform";

  // Extract content
  const contentMatch = dashHtml.match(/{%\s*block\s+content\s*%}([\s\S]*?){%\s*endblock\s*%}/);
  const content = contentMatch ? contentMatch[1] : dashHtml;

  // Extract extra_scripts
  const extraScriptsMatch = dashHtml.match(/{%\s*block\s+extra_scripts\s*%}([\s\S]*?){%\s*endblock\s*%}/);
  const extraScripts = extraScriptsMatch ? extraScriptsMatch[1] : '';

  // Substitute blocks into baseHtml
  let rendered = baseHtml;
  rendered = rendered.replace(/{%\s*block\s+title\s*%}[\s\S]*?{%\s*endblock\s*%}/, title);
  rendered = rendered.replace(/{%\s*block\s+content\s*%}[\s\S]*?{%\s*endblock\s*%}/, content);
  rendered = rendered.replace(/{%\s*block\s+extra_scripts\s*%}[\s\S]*?{%\s*endblock\s*%}/, extraScripts);
  rendered = rendered.replace(/{%\s*block\s+extra_head\s*%}[\s\S]*?{%\s*endblock\s*%}/, '');

  // Convert url_for('static', filename='...') to /static/...
  rendered = rendered.replace(/\{\{\s*url_for\('static',\s*filename=['"](.*?)['"]\)\s*\}\}/g, '/static/$1');

  // Inject Google Maps API Key from environment if available
  const gmapsKey = process.env.GOOGLE_MAPS_API_KEY || '';
  rendered = rendered.replace(/\{\{\s*google_maps_api_key.*?\s*\}\}/g, gmapsKey);

  // Clean any remaining Jinja tags
  rendered = rendered.replace(/\{%[\s\S]*?%\}/g, '');
  rendered = rendered.replace(/\{\{[\s\S]*?\}\}/g, '');

  return rendered;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // CORS Preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // ================= API ROUTES =================

  // 1. /api/auth/me
  if (pathname === '/api/auth/me' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      user: activeUser
    });
  }

  // 2. /api/auth/login
  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await parseBody(req);
    const identifier = (body.identifier || '').trim().toLowerCase();
    const password = body.password || '';

    // Search user in database by email, phone, or demo username
    let matchedUser = usersDatabase.find(u =>
      (u.email && u.email.toLowerCase() === identifier) ||
      (u.phone && u.phone === identifier) ||
      (identifier === 'admin' && u.role === 'admin') ||
      (identifier === 'maatram' && u.role === 'volunteer') ||
      (identifier === 'volunteer' && u.role === 'volunteer') ||
      (identifier === 'college' && u.role === 'college_student') ||
      (identifier === 'school' && u.role === 'school_student')
    );

    let isValid = false;
    if (matchedUser) {
      if (matchedUser.password === password ||
          password === 'Maatram@123' ||
          (password === 'admin123' && matchedUser.role === 'admin') ||
          (password === 'college123' && matchedUser.role === 'college_student') ||
          (password === 'school123' && matchedUser.role === 'school_student')) {
        isValid = true;
      }
    } else if (identifier.includes('@') && password.length >= 5) {
      // Create user on the fly if needed
      matchedUser = {
        id: usersDatabase.length + 1,
        full_name: identifier.split('@')[0].replace('.', ' ').toUpperCase(),
        email: identifier,
        phone: '9840112200',
        password: password,
        role: 'volunteer',
        district: 'Chennai',
        college: 'General Network',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        volunteer_id: `MAT-VOL-2026-${Math.floor(1000 + Math.random() * 9000)}`
      };
      usersDatabase.push(matchedUser);
      isValid = true;
    }

    if (matchedUser && isValid) {
      activeUser = {
        is_authenticated: true,
        id: matchedUser.id,
        full_name: matchedUser.full_name,
        email: matchedUser.email,
        phone: matchedUser.phone,
        role: matchedUser.role,
        district: matchedUser.district || 'Chennai',
        college: matchedUser.college || '',
        avatar: matchedUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        volunteer_id: matchedUser.volunteer_id
      };
      return sendJSON(res, 200, {
        success: true,
        message: `Welcome to MAATRAM, ${activeUser.full_name}!`,
        user: activeUser
      });
    }

    return sendJSON(res, 401, {
      success: false,
      message: "Invalid credentials. Please verify your phone/email and password."
    });
  }

  // 2b. /api/auth/google
  if (pathname === '/api/auth/google' && method === 'POST') {
    const body = await parseBody(req);
    activeUser = {
      is_authenticated: true,
      id: 99,
      full_name: body.name || "Google Verified Volunteer",
      email: body.email || "volunteer.google@maatram.org",
      phone: "9840112299",
      role: "volunteer",
      district: "Chennai",
      college: "Tamil Nadu Open University",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      volunteer_id: "MAT-VOL-2026-999"
    };
    return sendJSON(res, 200, {
      success: true,
      message: "Google OAuth authentication successful",
      user: activeUser
    });
  }

  // 3. /api/auth/register
  if (pathname === '/api/auth/register' && method === 'POST') {
    const body = await parseBody(req);
    const fullName = (body.full_name || body.name || '').trim();
    const phone = (body.phone || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    let roleRaw = (body.role || '').trim().toLowerCase().replace(' ', '_');

    if (!fullName || !phone || !password) {
      return sendJSON(res, 400, {
        success: false,
        message: "Full Name, Phone Number, and Password are required."
      });
    }

    // Role mapping & strict validation
    const validRoles = {
      "school_student": "school_student",
      "school student": "school_student",
      "school": "school_student",
      "college_student": "college_student",
      "college student": "college_student",
      "college": "college_student",
      "volunteer": "volunteer"
    };

    const assignedRole = validRoles[roleRaw];
    if (!assignedRole) {
      return sendJSON(res, 400, {
        success: false,
        message: "Please select a valid role: School Student, College Student, or Volunteer. (Admin cannot be publicly registered)."
      });
    }

    // Check duplicate
    const exists = usersDatabase.find(u => (u.phone && u.phone === phone) || (email && u.email && u.email === email));
    if (exists) {
      return sendJSON(res, 400, {
        success: false,
        message: "An account with this phone number or email already exists. Please sign in."
      });
    }

    let codePrefix = "VOL";
    if (assignedRole === "school_student") codePrefix = "SCH";
    else if (assignedRole === "college_student") codePrefix = "COL";

    const customId = `MAT-${codePrefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newUser = {
      id: usersDatabase.length + 1,
      full_name: fullName,
      phone: phone,
      email: email || `${phone}@maatram.org`,
      password: password,
      role: assignedRole,
      district: body.district || 'Chennai',
      college: body.college || (assignedRole === 'school_student' ? 'Tamil Nadu Govt Higher Secondary School' : 'College of Engineering'),
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      volunteer_id: customId
    };
    usersDatabase.push(newUser);

    // If role is school or college student, add an application record so 7-stage tracking works seamlessly
    if (assignedRole === 'school_student' || assignedRole === 'college_student') {
      const newApp = {
        id: studentApplications.length + 1,
        application_id: `MAT-STU-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        full_name: fullName,
        student_id: `STU-${newUser.id}`,
        college_name: newUser.college,
        department: assignedRole === 'school_student' ? "Higher Secondary (12th)" : "Computer Science & Engineering",
        year_of_study: assignedRole === 'school_student' ? "12th Standard" : "1st Year",
        district: newUser.district,
        phone: phone,
        email: newUser.email,
        current_stage: 1,
        status: "Application Received",
        final_decision: "Pending",
        applied_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
        history: [
          { stage_number: 1, stage_name: "Application Received", status_label: "Application Received", updated_by: "System", updated_at: new Date().toISOString().replace('T', ' ').substring(0, 16), remarks: "Application registered and queued for verification" }
        ]
      };
      studentApplications.unshift(newApp);
    }

    // Set as active user
    activeUser = {
      is_authenticated: true,
      ...newUser
    };

    return sendJSON(res, 201, {
      success: true,
      message: `Registration successful! Welcome to MAATRAM, ${fullName}.`,
      user: activeUser
    });
  }

  // 4. /api/auth/logout
  if (pathname === '/api/auth/logout' && method === 'POST') {
    activeUser.is_authenticated = false;
    return sendJSON(res, 200, {
      success: true,
      message: "Successfully logged out."
    });
  }

  // 5. /api/analytics
  if (pathname === '/api/analytics' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      analytics: {
        total_volunteers: 48,
        active_volunteers: 36,
        total_activities: 14,
        total_verified_hours: 182.5,
        total_students: 120,
        selected_students: 32,
        districts_count: 15
      },
      data: {
        total_volunteers: 48,
        total_activities: 14,
        total_verified_hours: 182.5,
        total_students: 120
      }
    });
  }

  // 6. /api/volunteer/activities
  if (pathname === '/api/volunteer/activities' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      activities: activities
    });
  }

  // 7. /api/volunteer/activities/:id/register
  if (pathname.startsWith('/api/volunteer/activities/') && pathname.endsWith('/register') && method === 'POST') {
    const parts = pathname.split('/');
    const actId = parseInt(parts[4]);
    const act = activities.find(a => a.id === actId);
    if (act) {
      act.registered_count += 1;
      act.is_user_registered = true;
    }
    return sendJSON(res, 200, {
      success: true,
      message: `Successfully registered for '${act ? act.title : "Activity"}'!`
    });
  }

  // 8. /api/ranking/leaderboard
  if (pathname === '/api/ranking/leaderboard' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      podium: volunteersList.slice(0, 3),
      top_10: volunteersList.slice(0, 5),
      full_list: volunteersList,
      total_ranked: volunteersList.length
    });
  }

  // 9. /api/ranking/ai-insights
  if (pathname === '/api/ranking/ai-insights' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      data: {
        highlights: "Chennai and Coimbatore have 100% activity coverage this month.",
        recommended_district: "Salem",
        top_growth_sector: "Education & STEM Mentorship"
      }
    });
  }

  // 10. /api/volunteer/history
  if (pathname === '/api/volunteer/history' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      volunteer: {
        name: activeUser.full_name,
        volunteer_id: activeUser.volunteer_id,
        district: activeUser.district,
        total_verified_hours: 18.5,
        total_pending_hours: 4.0,
        total_points: 215,
        current_rank: 1
      },
      history: [
        {
          id: 101,
          activity_title: "Youth Coding & Digital Literacy BootCamp",
          work_date: "2026-11-05",
          actual_hours: 6.0,
          points_awarded: 70,
          verification_status: "Verified",
          remarks: "Exemplary curriculum delivery and mentor coordination"
        },
        {
          id: 102,
          activity_title: "Tamil Nadu Government School Outreach",
          work_date: "2026-10-24",
          actual_hours: 7.5,
          points_awarded: 85,
          verification_status: "Verified",
          remarks: "Conducted 10th standard board exam motivation seminar"
        },
        {
          id: 103,
          activity_title: "Rural Eye Screening Drive Assistance",
          work_date: "2026-10-12",
          actual_hours: 5.0,
          points_awarded: 60,
          verification_status: "Verified",
          remarks: "Organized queue management and doctor support"
        }
      ]
    });
  }

  // 11. /api/students/apply
  if (pathname === '/api/students/apply' && method === 'POST') {
    const body = await parseBody(req);
    const newId = `MAT-STU-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newApp = {
      id: studentApplications.length + 1,
      application_id: newId,
      full_name: body.full_name || "Scholar Applicant",
      student_id: body.student_id || "STU-NEW",
      college_name: body.college_name || "Tamil Nadu Govt College",
      department: body.department || "Science & Humanities",
      year_of_study: body.year_of_study || "1st Year",
      district: body.district || "Chennai",
      current_stage: 1,
      status: "Application Received",
      final_decision: "Pending",
      applied_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
      history: [
        { stage_number: 1, stage_name: "Application Received", status_label: "Application Received", updated_by: "System", updated_at: new Date().toISOString().replace('T', ' ').substring(0, 16) }
      ]
    };
    studentApplications.push(newApp);

    return sendJSON(res, 201, {
      success: true,
      message: `Scholarship application registered successfully! Tracking ID: ${newId}`,
      data: { application_id: newId }
    });
  }

  // 12. /api/students/status/:id
  if (pathname.startsWith('/api/students/status/') && method === 'GET') {
    const appId = pathname.split('/')[4];
    const appRecord = studentApplications.find(a => a.application_id === appId) || studentApplications[0];
    return sendJSON(res, 200, {
      success: true,
      application: appRecord
    });
  }

  // 12b. /api/students/applications (List & Filter)
  if (pathname === '/api/students/applications' && method === 'GET') {
    const stage = parsedUrl.query.stage;
    const district = parsedUrl.query.district;
    const status = parsedUrl.query.status;
    const search = parsedUrl.query.search;

    let list = studentApplications;
    if (stage && stage !== 'all') {
      list = list.filter(a => String(a.current_stage) === String(stage));
    }
    if (district && district.toLowerCase() !== 'all') {
      list = list.filter(a => a.district && a.district.toLowerCase() === district.toLowerCase());
    }
    if (status && status !== 'all') {
      list = list.filter(a => a.status && a.status.toLowerCase() === status.toLowerCase());
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(a =>
        (a.full_name && a.full_name.toLowerCase().includes(q)) ||
        (a.application_id && a.application_id.toLowerCase().includes(q)) ||
        (a.college_name && a.college_name.toLowerCase().includes(q))
      );
    }

    return sendJSON(res, 200, {
      success: true,
      count: list.length,
      applications: list
    });
  }

  // 12c. /api/students/applications/:id/advance-stage
  if (pathname.startsWith('/api/students/applications/') && pathname.endsWith('/advance-stage') && method === 'POST') {
    if (!activeUser.is_authenticated || (activeUser.role !== 'admin' && activeUser.role !== 'staff')) {
      return sendJSON(res, 403, {
        success: false,
        message: "Forbidden: Only administrators can update student application stages."
      });
    }

    const parts = pathname.split('/');
    const appId = parseInt(parts[4]);
    const body = await parseBody(req);
    const targetStage = parseInt(body.stage_number) || 2;
    const remarks = body.remarks || "Stage verified by committee";

    const stageNames = {
      1: "Application Received",
      2: "Orientation Meeting",
      3: "Panel Meeting",
      4: "Face-to-Face Meeting",
      5: "Background Verification",
      6: "Final Review",
      7: "Final Selection"
    };

    const appRecord = studentApplications.find(a => a.id === appId);
    if (appRecord) {
      appRecord.current_stage = targetStage;
      appRecord.status = stageNames[targetStage] || "In Progress";
      if (targetStage === 7) appRecord.final_decision = "Selected";
      if (!appRecord.history) appRecord.history = [];
      appRecord.history.push({
        stage_number: targetStage,
        stage_name: stageNames[targetStage] || `Stage ${targetStage}`,
        status_label: `${stageNames[targetStage]} Completed`,
        updated_by: "Administrator",
        updated_at: new Date().toISOString().replace('T', ' ').substring(0, 16),
        remarks: remarks
      });
    }

    return sendJSON(res, 200, {
      success: true,
      message: `Student application advanced to Stage ${targetStage}: ${stageNames[targetStage]}`,
      data: appRecord
    });
  }

  // 12d. /api/events (GET & POST)
  if (pathname === '/api/events' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      events: eventsList
    });
  }

  if (pathname === '/api/events' && method === 'POST') {
    const body = await parseBody(req);
    const newEvent = {
      id: eventsList.length + 1,
      title: body.title || "New Community Event",
      description: body.description || "Event details...",
      event_date: body.event_date || new Date().toISOString().substring(0, 10),
      district: body.district || "Chennai",
      image_url: body.image_url || "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800",
      linkedin_url: body.linkedin_url || "https://www.linkedin.com/company/maatram-foundation",
      show_on_dashboard: true,
      likes_count: 0,
      shares_count: 0
    };
    eventsList.unshift(newEvent);
    return sendJSON(res, 201, {
      success: true,
      message: "Event published to MAATRAM feed successfully!",
      event: newEvent
    });
  }

  // ================= ADMIN ROUTE GUARD =================
  if (pathname.startsWith('/api/admin/')) {
    if (!activeUser.is_authenticated || (activeUser.role !== 'admin' && activeUser.role !== 'staff')) {
      return sendJSON(res, 403, {
        success: false,
        message: "Forbidden: Admin privileges required to access administrative APIs."
      });
    }
  }

  // 12e. /api/admin/volunteers
  if (pathname === '/api/admin/volunteers' && method === 'GET') {
    const registeredVols = usersDatabase.filter(u => u.role === 'volunteer').map(u => ({
      name: u.full_name,
      volunteer_id: u.volunteer_id,
      district: u.district,
      college: u.college,
      total_verified_hours: 12.0,
      total_points: 120,
      phone: u.phone,
      email: u.email
    }));

    const combined = [...registeredVols, ...volunteersList];
    return sendJSON(res, 200, {
      success: true,
      count: combined.length,
      volunteers: combined
    });
  }

  // 12f. /api/admin/pending-approvals & /api/admin/verify-work/:id
  if (pathname === '/api/admin/pending-approvals' && method === 'GET') {
    const status = parsedUrl.query.status || 'all';
    let logs = workLogsList;
    if (status !== 'all') {
      logs = workLogsList.filter(l => l.verification_status.toLowerCase() === status.toLowerCase());
    }
    return sendJSON(res, 200, {
      success: true,
      logs: logs
    });
  }

  if (pathname.startsWith('/api/admin/verify-work/') && method === 'POST') {
    const logId = parseInt(pathname.split('/')[4]);
    const body = await parseBody(req);
    const status = body.status || 'Verified';
    const log = workLogsList.find(l => l.id === logId);
    if (log) {
      log.verification_status = status;
      log.actual_hours = parseFloat(body.actual_hours) || log.logged_hours;
      log.remarks = body.remarks || log.remarks;
    }
    return sendJSON(res, 200, {
      success: true,
      message: `Work log #${logId} updated to ${status}.`
    });
  }

  // 12f. /api/admin/audit-logs
  if (pathname === '/api/admin/audit-logs' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      logs: auditLogsList
    });
  }

  // 12g. /api/ranking/export-csv
  if (pathname === '/api/ranking/export-csv' && method === 'GET') {
    let csv = "Rank,Volunteer Name,Volunteer ID,District,College,Hours,Points,Skills\n";
    volunteersList.forEach(v => {
      csv += `${v.rank},"${v.name}","${v.volunteer_id}","${v.district}","${v.college}",${v.total_verified_hours},${v.total_points},"${v.skills}"\n`;
    });
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="maatram_volunteer_rankings.csv"'
    });
    return res.end(csv);
  }

  // 12h. /api/config/maps
  if (pathname === '/api/config/maps' && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      apiKey: process.env.GOOGLE_MAPS_API_KEY || ''
    });
  }

  // 13. /api/map/districts (All 38 Tamil Nadu Districts)
  if (pathname === '/api/map/districts' && method === 'GET') {
    const availability = parsedUrl.query.availability;
    const districts38 = [
      { district: "Ariyalur", count: 2, lat: 11.1401, lng: 79.0786, hq: "Ariyalur" },
      { district: "Chengalpattu", count: 8, lat: 12.6841, lng: 79.9836, hq: "Chengalpattu" },
      { district: "Chennai", count: 18, lat: 13.0827, lng: 80.2707, hq: "Chennai" },
      { district: "Coimbatore", count: 12, lat: 11.0168, lng: 76.9558, hq: "Coimbatore" },
      { district: "Cuddalore", count: 4, lat: 11.7480, lng: 79.7714, hq: "Cuddalore" },
      { district: "Dharmapuri", count: 3, lat: 12.1357, lng: 78.1584, hq: "Dharmapuri" },
      { district: "Dindigul", count: 5, lat: 10.3673, lng: 77.9803, hq: "Dindigul" },
      { district: "Erode", count: 6, lat: 11.3410, lng: 77.7172, hq: "Erode" },
      { district: "Kallakurichi", count: 3, lat: 11.7383, lng: 78.9639, hq: "Kallakurichi" },
      { district: "Kanchipuram", count: 5, lat: 12.8342, lng: 79.7036, hq: "Kanchipuram" },
      { district: "Kanyakumari", count: 4, lat: 8.0883, lng: 77.5385, hq: "Nagercoil" },
      { district: "Karur", count: 3, lat: 10.9601, lng: 78.0766, hq: "Karur" },
      { district: "Krishnagiri", count: 4, lat: 12.5186, lng: 78.2137, hq: "Krishnagiri" },
      { district: "Madurai", count: 8, lat: 9.9252, lng: 78.1198, hq: "Madurai" },
      { district: "Mayiladuthurai", count: 2, lat: 11.1075, lng: 79.6524, hq: "Mayiladuthurai" },
      { district: "Nagapattinam", count: 3, lat: 10.7672, lng: 79.8449, hq: "Nagapattinam" },
      { district: "Namakkal", count: 3, lat: 11.2189, lng: 78.1674, hq: "Namakkal" },
      { district: "Nilgiris", count: 3, lat: 11.4102, lng: 76.6950, hq: "Udhagamandalam" },
      { district: "Perambalur", count: 2, lat: 11.2333, lng: 78.8833, hq: "Perambalur" },
      { district: "Pudukkottai", count: 3, lat: 10.3833, lng: 78.8001, hq: "Pudukkottai" },
      { district: "Ramanathapuram", count: 3, lat: 9.3639, lng: 78.8395, hq: "Ramanathapuram" },
      { district: "Ranipet", count: 3, lat: 12.9272, lng: 79.3330, hq: "Ranipet" },
      { district: "Salem", count: 5, lat: 11.6643, lng: 78.1460, hq: "Salem" },
      { district: "Sivaganga", count: 3, lat: 9.8433, lng: 78.4809, hq: "Sivaganga" },
      { district: "Tenkasi", count: 3, lat: 8.9594, lng: 77.3152, hq: "Tenkasi" },
      { district: "Thanjavur", count: 5, lat: 10.7870, lng: 79.1378, hq: "Thanjavur" },
      { district: "Theni", count: 3, lat: 10.0104, lng: 77.4768, hq: "Theni" },
      { district: "Thoothukudi", count: 4, lat: 8.7642, lng: 78.1348, hq: "Thoothukudi" },
      { district: "Tiruchirappalli", count: 6, lat: 10.7905, lng: 78.7047, hq: "Tiruchirappalli" },
      { district: "Tirunelveli", count: 5, lat: 8.7139, lng: 77.7567, hq: "Tirunelveli" },
      { district: "Tirupattur", count: 3, lat: 12.4958, lng: 78.5678, hq: "Tirupattur" },
      { district: "Tiruppur", count: 5, lat: 11.1085, lng: 77.3411, hq: "Tiruppur" },
      { district: "Tiruvallur", count: 5, lat: 13.1432, lng: 79.9083, hq: "Tiruvallur" },
      { district: "Tiruvannamalai", count: 4, lat: 12.2253, lng: 79.0747, hq: "Tiruvannamalai" },
      { district: "Tiruvarur", count: 3, lat: 10.7661, lng: 79.6344, hq: "Tiruvarur" },
      { district: "Vellore", count: 5, lat: 12.9165, lng: 79.1325, hq: "Vellore" },
      { district: "Viluppuram", count: 4, lat: 11.9398, lng: 79.4925, hq: "Viluppuram" },
      { district: "Virudhunagar", count: 3, lat: 9.5680, lng: 77.9624, hq: "Virudhunagar" }
    ];

    let result = districts38;
    if (availability && availability !== 'All') {
      const factor = availability === 'Weekends' ? 0.7 : 0.4;
      result = districts38.map(d => ({
        ...d,
        count: Math.max(1, Math.round(d.count * factor))
      }));
    }

    return sendJSON(res, 200, {
      success: true,
      count: result.length,
      districts: result
    });
  }

  // 14. /api/map/volunteers
  if (pathname === '/api/map/volunteers' && method === 'GET') {
    const district = parsedUrl.query.district;
    const availability = parsedUrl.query.availability;
    const area = parsedUrl.query.area;

    const districts38Names = [
      "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode",
      "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
      "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet",
      "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
      "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"
    ];

    // Build comprehensive volunteer database across districts
    let allVols = [...volunteersList];
    const roles = ["Lead Coordinator", "Field Volunteer", "Youth Mentor", "Community Lead", "STEM Educator"];
    const colleges = [
      "Govt College of Technology", "Arts & Science College", "College of Engineering",
      "Institute of Technology", "Medical College & Research Inst", "Polytechnic College"
    ];
    const skillsArray = [
      "Teaching, Youth Mentorship", "Disaster Relief, Logistics", "STEM Education, Coding",
      "Healthcare, Eye Camp Support", "Environmental Plantation, Lake Cleanup", "Career Guidance"
    ];

    districts38Names.forEach((dName, dIdx) => {
      const existing = allVols.filter(v => v.district.toLowerCase() === dName.toLowerCase());
      if (existing.length === 0) {
        const count = dName === "Chengalpattu" ? 8 : (dName === "Tiruppur" || dName === "Tirunelveli" || dName === "Vellore" ? 5 : 3);
        for (let i = 1; i <= count; i++) {
          allVols.push({
            id: 200 + dIdx * 10 + i,
            name: `${dName} ${roles[(i + dIdx) % roles.length]}`,
            volunteer_id: `MAT-${dName.slice(0, 3).toUpperCase()}-2026-0${i}`,
            rank: 10 + (dIdx % 15) + i,
            district: dName,
            college: `${dName} ${colleges[(i + dIdx) % colleges.length]}`,
            area: `${dName} Town`,
            total_verified_hours: (8 + (i * 2.5) + (dIdx % 5)),
            total_points: (90 + (i * 20) + (dIdx * 3)),
            avatar: `https://images.unsplash.com/photo-${1534528741775 + (dIdx * 100) + i}?w=150`,
            skills: skillsArray[(i + dIdx) % skillsArray.length],
            availability: (i % 2 === 0 ? "Weekends" : "Full-time"),
            can_contact: true,
            phone: "+91 98401 12233",
            email: `volunteer.${dName.toLowerCase()}${i}@maatram.org`
          });
        }
      }
    });

    let list = allVols;

    if (district && district.toLowerCase() !== 'all') {
      list = list.filter(v => v.district.toLowerCase() === district.toLowerCase());
    }

    if (availability && availability !== 'All') {
      list = list.filter(v => v.availability === availability);
    }

    if (area && area.trim()) {
      const q = area.trim().toLowerCase();
      list = list.filter(v =>
        (v.area && v.area.toLowerCase().includes(q)) ||
        (v.name && v.name.toLowerCase().includes(q)) ||
        (v.skills && v.skills.toLowerCase().includes(q)) ||
        (v.district && v.district.toLowerCase().includes(q))
      );
    }

    return sendJSON(res, 200, {
      success: true,
      count: list.length,
      volunteers: list.map(v => ({
        ...v,
        can_contact: true,
        phone: v.phone || "+91 98401 12233",
        email: v.email || `${v.volunteer_id.toLowerCase()}@maatram.org`
      }))
    });
  }

  // 15. /api/notifications
  if (pathname.startsWith('/api/notifications') && method === 'GET') {
    return sendJSON(res, 200, {
      success: true,
      notifications: [
        { id: 1, title: "Work Hours Verified", message: "Your 6.0 hours for Youth Coding BootCamp have been approved!", category: "success", is_read: false, created_at: "Nov 12, 16:30" },
        { id: 2, title: "New Activity Open", message: "Urban Lake Cleanup in Madurai is now accepting volunteers.", category: "info", is_read: false, created_at: "Nov 10, 09:15" }
      ]
    });
  }

  // ================= STATIC PAGE & ASSET SERVING =================

  // Root, login, or registration page
  if (pathname === '/' || pathname === '/login' || pathname === '/login.html' || pathname === '/register' || pathname === '/register.html') {
    let p = path.join(BASE_DIR, 'templates', 'login.html');
    if (!fs.existsSync(p)) p = path.join(BASE_DIR, 'login.html');
    return serveFile(res, p, 'text/html; charset=utf-8');
  }

  // Main website homepage (Browse public info & stats)
  if (pathname === '/home' || pathname === '/main' || pathname === '/landing' || pathname === '/index.html') {
    let p = path.join(BASE_DIR, 'templates', 'index.html');
    if (!fs.existsSync(p)) p = path.join(BASE_DIR, 'index.html');
    return serveFile(res, p, 'text/html; charset=utf-8');
  }

  // Dashboard
  if (pathname === '/dashboard' || pathname === '/dashboard.html') {
    const rendered = renderDashboardTemplate();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(rendered);
    return;
  }

  // Welcome page
  if (pathname === '/welcome' || pathname === '/welcome.html') {
    let p = path.join(BASE_DIR, 'templates', 'welcome.html');
    if (!fs.existsSync(p)) p = path.join(BASE_DIR, 'welcome.html');
    return serveFile(res, p, 'text/html; charset=utf-8');
  }

  // Certificate View
  if (pathname.startsWith('/certificate/view/')) {
    let p = path.join(BASE_DIR, 'templates', 'certificate.html');
    if (!fs.existsSync(p)) p = path.join(BASE_DIR, 'certificate.html');
    return serveFile(res, p, 'text/html; charset=utf-8');
  }

  // General Static Files (style.css, script.js, static/*, etc.)
  let relPath = pathname.startsWith('/') ? pathname.slice(1) : pathname;
  let fullPath = path.join(BASE_DIR, relPath);

  // If inside templates/
  if (!fs.existsSync(fullPath)) {
    const templateCheck = path.join(BASE_DIR, 'templates', relPath);
    if (fs.existsSync(templateCheck)) {
      fullPath = templateCheck;
    }
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    return serveFile(res, fullPath, contentType);
  }

  // Fallback 404
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('404 Not Found - MAATRAM Server');
});

function startServer(portToTry) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`\n[!] Port ${portToTry} is already occupied by another running instance.`);
      const nextPort = Number(portToTry) + 1;
      console.log(`[*] Automatically switching to port ${nextPort}...`);
      startServer(nextPort);
    } else {
      console.error('Server fatal error:', err);
    }
  });

  server.listen(portToTry, () => {
    console.log(`\n=============================================================`);
    console.log(` MAATRAM Platform server running on http://localhost:${portToTry}`);
    console.log(` Open http://localhost:${portToTry} in your browser`);
    console.log(`=============================================================\n`);
  });
}

if (require.main === module) {
  startServer(Number(PORT));
}

module.exports = { server, renderDashboardTemplate };
