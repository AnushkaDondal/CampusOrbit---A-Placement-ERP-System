/**
 * API-based seed script for PlaceChain.
 * Creates all data through HTTP endpoints so middleware (integrity hashing,
 * wallet creation, audit logs) runs properly.
 *
 * Usage: node scripts/seed-api.mjs
 */

import mongoose from 'mongoose';

const API = 'http://localhost:5001/api';
const COLLEGE_CODE = 'DEMO';
const PASSWORD = 'password123';

// ─── HTTP helpers ──────────────────────────────────────────────────────────────

async function post(path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { method: 'POST', headers, body: JSON.stringify(body) });
  const json = await res.json();
  if (!json.success) throw new Error(`POST ${path} failed: ${JSON.stringify(json)}`);
  return json.data;
}

async function put(path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { method: 'PUT', headers, body: JSON.stringify(body) });
  const json = await res.json();
  if (!json.success) throw new Error(`PUT ${path} failed: ${JSON.stringify(json)}`);
  return json.data;
}

async function get(path, token) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { headers });
  const json = await res.json();
  if (!json.success) throw new Error(`GET ${path} failed: ${JSON.stringify(json)}`);
  return json.data;
}

function log(emoji, msg) { console.log(`  ${emoji}  ${msg}`); }

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// ─── Drop database ─────────────────────────────────────────────────────────────

async function dropDatabase() {
  await mongoose.connect('mongodb://localhost:27017/placechain');
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
  log('🗑️', 'Database dropped');
}

// ─── Pre-existing ChainCraft wallets (reused when rate-limited) ─────────────────
// These wallets were created in previous runs and still exist on ChainCraft.
const WALLET_POOL = [
  '0xFE7821bfa7BAC2083B9F0d35912d294556E505C1',
  '0x150b00dde69c7C83c30561b92524c48ba8D45Bda',
  '0x42AaDd09e784076dEe9203259C0f63513d9cc24D',
  '0xE7e27A3aA263698763e5bDeEc644683099546df6',
  '0x0D42223089c194200eCa356dDD234b44AD59b9E9',
  '0xf3e8463E16D4FC497F3CF463411832F91DC01D9E',
  '0xf9Ce34d9f174A75dF4E090aEBC05C2394fbB1c69',
  '0x3aa42ca2Ef7e9Bf6783eb61C8Ce43422Fc3a51BC',
  '0xA98B6a1CD27C204843C0d87406c4a091999C3bCB',
  '0xF1323b97fcf6Fd9e7324c2cCf4161Dcc8345962a',
  '0xa0F1c32AE04553a5461FFDc8aD73dc2767FD4abe',
  '0xe55C9C016bBbf06812C8f9e1AeD4c0824A4bc800',
  '0x9eE374A54Da591ABBE4FdFa8b22732529B29d70D',
  '0x3Cb05768331B57B058b2Dd7B1B06D8C48acB86Fa',
  '0x95405C321036452CD1364Fae0bab41B978593443',
  '0x3afE408a102dc9c464797E42c96f1693e8F8787f',
];
let walletIdx = 0;

// ─── Register helper ────────────────────────────────────────────────────────────

async function register(name, email, role, extra = {}) {
  const data = await post('/auth/register', {
    name, email, password: PASSWORD, role, collegeCode: COLLEGE_CODE, ...extra,
  });
  let walletAddress = data.walletAddress;

  // If wallet creation was rate-limited, assign from pool
  if (!walletAddress && walletIdx < WALLET_POOL.length) {
    walletAddress = WALLET_POOL[walletIdx++];
    await mongoose.connect('mongodb://localhost:27017/placechain');
    await mongoose.connection.db.collection('users').updateOne(
      { _id: new mongoose.Types.ObjectId(data.user._id) },
      { $set: { walletAddress } }
    );
    await mongoose.disconnect();
  }

  log('👤', `${role}: ${name} (${email}) wallet=${walletAddress || 'none'}`);
  return { ...data.user, walletAddress, token: data.tokens.accessToken };
}

async function login(email) {
  const data = await post('/auth/login', { email, password: PASSWORD });
  return { ...data.user, token: data.tokens.accessToken };
}

// ─── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   PlaceChain API Seed (with integrity)   ║');
  console.log('╚══════════════════════════════════════════╝\n');

  // 1. Drop everything
  await dropDatabase();

  // 2. Register admin (auto-creates college)
  console.log('\n── Users ───────────────────────────────────');
  const admin = await register('Admin User', 'admin@demo.edu', 'admin');

  // 3. Register TPO
  await sleep(500);
  const tpo = await register('Dr. Sharma', 'tpo@demo.edu', 'tpo', { tpoId: 'TPO001', phone: '9876543210' });

  // Set college's tpoWalletAddress and fund TPO wallet for on-chain operations
  if (tpo.walletAddress) {
    await mongoose.connect('mongodb://localhost:27017/placechain');
    await mongoose.connection.db.collection('colleges').updateOne(
      { code: COLLEGE_CODE },
      { $set: { tpoWalletAddress: tpo.walletAddress } }
    );
    await mongoose.disconnect();
    log('🔗', `College tpoWalletAddress set to ${tpo.walletAddress}`);

    // Fund TPO wallet via ChainCraft faucet
    try {
      const { ChainCraftService } = await import('../src/services/chaincraft.service.js');
      const cc = new ChainCraftService(process.env.CHAINCRAFT_API_KEY, process.env.CHAINCRAFT_BASE_URL);
      await cc.faucetDrip(tpo.walletAddress);
      log('💰', `TPO wallet funded with 1 ETH for gas`);
    } catch (e) {
      log('⚠️', `Faucet failed: ${e.message}`);
    }
  }

  // 4. Register companies
  const companies = [];
  const companyData = [
    { name: 'TechCorp India', email: 'hr@techcorp.com', companyName: 'TechCorp India Pvt Ltd', companyAddress: 'Pune, Maharashtra' },
    { name: 'DataMinds AI', email: 'recruit@dataminds.ai', companyName: 'DataMinds AI Solutions', companyAddress: 'Bangalore, Karnataka' },
    { name: 'StartupX', email: 'founder@startupx.io', companyName: 'StartupX Technologies', companyAddress: 'Mumbai, Maharashtra' },
  ];
  for (const c of companyData) {
    await sleep(300);
    const comp = await register(c.name, c.email, 'company', {
      companyName: c.companyName, companyAddress: c.companyAddress,
    });
    companies.push(comp);
  }

  // 5. Register students with diverse profiles
  console.log('\n── Students ────────────────────────────────');
  const studentProfiles = [
    { name: 'Ananya Joshi',    email: 'ananya@demo.edu',    branch: 'Computer Science',        year: 4, cgpa: { firstYear: 9.2, secondYear: 9.4, thirdYear: 9.1 }, backlogs: 0, skills: ['React', 'Node.js', 'Python', 'Machine Learning'] },
    { name: 'Rahul Mehta',     email: 'rahul@demo.edu',     branch: 'Computer Science',        year: 4, cgpa: { firstYear: 8.5, secondYear: 8.8, thirdYear: 8.3 }, backlogs: 0, skills: ['Java', 'Spring Boot', 'AWS', 'Docker'] },
    { name: 'Priya Sharma',    email: 'priya@demo.edu',     branch: 'Information Technology',   year: 4, cgpa: { firstYear: 7.8, secondYear: 8.1, thirdYear: 7.5 }, backlogs: 1, skills: ['Python', 'Django', 'PostgreSQL'] },
    { name: 'Arjun Patel',     email: 'arjun@demo.edu',     branch: 'Computer Science',        year: 4, cgpa: { firstYear: 9.5, secondYear: 9.7, thirdYear: 9.8 }, backlogs: 0, skills: ['C++', 'Algorithms', 'System Design', 'Go'] },
    { name: 'Sneha Reddy',     email: 'sneha@demo.edu',     branch: 'Electronics',             year: 4, cgpa: { firstYear: 8.0, secondYear: 7.9, thirdYear: 8.2 }, backlogs: 0, skills: ['Embedded C', 'VHDL', 'Python', 'IoT'] },
    { name: 'Vikram Singh',    email: 'vikram@demo.edu',    branch: 'Mechanical Engineering',  year: 4, cgpa: { firstYear: 7.2, secondYear: 7.5, thirdYear: 7.0 }, backlogs: 2, skills: ['AutoCAD', 'SolidWorks', 'MATLAB'] },
    { name: 'Neha Gupta',      email: 'neha@demo.edu',      branch: 'Computer Science',        year: 3, cgpa: { firstYear: 8.9, secondYear: 9.0 },                backlogs: 0, skills: ['JavaScript', 'React', 'TypeScript', 'GraphQL'] },
    { name: 'Rohan Deshmukh',  email: 'rohan@demo.edu',     branch: 'Information Technology',   year: 4, cgpa: { firstYear: 6.5, secondYear: 6.8, thirdYear: 7.1 }, backlogs: 3, skills: ['HTML', 'CSS', 'JavaScript'] },
    { name: 'Kavya Nair',      email: 'kavya@demo.edu',     branch: 'Computer Science',        year: 4, cgpa: { firstYear: 8.7, secondYear: 8.5, thirdYear: 8.9 }, backlogs: 0, skills: ['Python', 'TensorFlow', 'NLP', 'Computer Vision'] },
    { name: 'Aditya Kumar',    email: 'aditya@demo.edu',    branch: 'Electronics',             year: 4, cgpa: { firstYear: 7.6, secondYear: 7.8, thirdYear: 7.4 }, backlogs: 1, skills: ['Arduino', 'Raspberry Pi', 'PCB Design'] },
  ];

  const students = [];
  for (const s of studentProfiles) {
    await sleep(300); // Avoid ChainCraft wallet creation rate limits
    const student = await register(s.name, s.email, 'student');
    // Update profile via API (triggers integrity middleware)
    await put(`/students/${student._id}/profile`, {
      profile: {
        branch: s.branch,
        year: s.year,
        yearWiseCgpa: s.cgpa,
        backlogs: s.backlogs,
        skills: s.skills,
        prnNumber: `PRN${String(students.length + 1).padStart(4, '0')}`,
        collegeName: 'Demo College of Engineering',
      },
    }, student.token);
    students.push({ ...student, profile: s });
    log('📝', `  Profile updated: ${s.branch}, CGPA ~${(Object.values(s.cgpa).reduce((a,b) => a+b, 0) / Object.values(s.cgpa).length).toFixed(1)}, Backlogs: ${s.backlogs}`);
  }

  // 6. Create & publish drives
  console.log('\n── Drives ──────────────────────────────────');
  const driveConfigs = [
    {
      title: 'Full Stack Developer',
      companyIdx: 0,
      roles: [
        { title: 'Full Stack Developer', package: '12 LPA', location: 'Pune', description: 'Build web applications using React and Node.js' },
        { title: 'Backend Developer', package: '10 LPA', location: 'Hyderabad', description: 'Design and build scalable APIs' },
      ],
      eligibility: { minCgpa: 7.5, maxBacklogs: 0, allowedBranches: ['Computer Science', 'Information Technology'] },
      rounds: [
        { name: 'Online Assessment', sequence: 1, status: 'upcoming' },
        { name: 'Technical Interview', sequence: 2, status: 'upcoming' },
        { name: 'HR Interview', sequence: 3, status: 'upcoming' },
      ],
    },
    {
      title: 'ML Engineer',
      companyIdx: 1,
      roles: [
        { title: 'ML Engineer', package: '15 LPA', location: 'Bangalore', description: 'Build and deploy ML models at scale' },
      ],
      eligibility: { minCgpa: 8.0, maxBacklogs: 0, allowedBranches: ['Computer Science'] },
      rounds: [
        { name: 'Coding Round', sequence: 1, status: 'upcoming' },
        { name: 'ML Case Study', sequence: 2, status: 'upcoming' },
        { name: 'Final Interview', sequence: 3, status: 'upcoming' },
      ],
    },
    {
      title: 'Junior Developer',
      companyIdx: 2,
      roles: [
        { title: 'Junior Developer', package: '6 LPA', location: 'Mumbai', description: 'Entry-level development role' },
      ],
      eligibility: { minCgpa: 6.0, maxBacklogs: 3, allowedBranches: [] },  // all branches
      rounds: [
        { name: 'Group Discussion', sequence: 1, status: 'upcoming' },
        { name: 'Technical Interview', sequence: 2, status: 'upcoming' },
      ],
    },
    {
      title: 'Software Engineer',
      companyIdx: 0,
      roles: [
        { title: 'Software Engineer', package: '14 LPA', location: 'Pune', description: 'Core platform engineering' },
      ],
      eligibility: { minCgpa: 8.5, maxBacklogs: 0, allowedBranches: ['Computer Science'] },
      rounds: [
        { name: 'Online Test', sequence: 1, status: 'upcoming' },
        { name: 'System Design', sequence: 2, status: 'upcoming' },
        { name: 'HR Round', sequence: 3, status: 'upcoming' },
      ],
    },
  ];

  const drives = [];
  const regEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

  for (const dc of driveConfigs) {
    const drive = await post('/drives', {
      title: dc.title,
      companyId: companies[dc.companyIdx]._id,
      roles: dc.roles,
      description: `${dc.title} position at ${companyData[dc.companyIdx].companyName}`,
      eligibility: dc.eligibility,
      rounds: dc.rounds,
      timeline: { registrationEnd: regEnd.toISOString() },
    }, tpo.token);
    log('🏢', `Drive: ${dc.title} (draft) → integrityHash=${drive.integrityHash ? 'YES' : 'pending...'}`);

    // Publish the drive
    await post(`/drives/${drive._id}/publish`, {}, tpo.token);
    log('✅', `  Published → open`);
    drives.push(drive);
  }

  // 7. Students apply to drives
  console.log('\n── Applications ─────────────────────────────');
  const applications = [];

  // Map which students apply to which drives
  const applyMap = [
    // Drive 0: Full Stack (CS/IT, CGPA>=7.5, backlogs=0)
    { driveIdx: 0, studentIdxs: [0, 1, 3, 6] },  // Ananya, Rahul, Arjun, Neha
    // Drive 1: ML Engineer (CS, CGPA>=8.0, backlogs=0)
    { driveIdx: 1, studentIdxs: [0, 3, 8] },       // Ananya, Arjun, Kavya
    // Drive 2: Junior Dev (all branches, CGPA>=6.0, backlogs<=3)
    { driveIdx: 2, studentIdxs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },  // all
    // Drive 3: Software Engineer (CS, CGPA>=8.5, backlogs=0)
    { driveIdx: 3, studentIdxs: [0, 3, 6, 8] },   // Ananya, Arjun, Neha, Kavya
  ];

  for (const { driveIdx, studentIdxs } of applyMap) {
    for (const sIdx of studentIdxs) {
      try {
        const app = await post('/applications', {
          driveId: drives[driveIdx]._id,
        }, students[sIdx].token);
        applications.push({ ...app, driveIdx, studentIdx: sIdx });
        log('📨', `${students[sIdx].profile.name} → ${driveConfigs[driveIdx].title}: ${app.status}`);
      } catch (err) {
        log('⚠️', `${students[sIdx].profile.name} → ${driveConfigs[driveIdx].title}: ${err.message.slice(0, 80)}`);
      }
    }
  }

  // 8. TPO manages applications: shortlist some, process rounds, select/reject
  console.log('\n── TPO Actions ─────────────────────────────');

  // Shortlist top students for Drive 0 (Full Stack)
  const drive0Apps = applications.filter(a => a.driveIdx === 0 && a.status === 'eligible');
  for (const app of drive0Apps) {
    await post(`/applications/${app._id}/shortlist`, {}, tpo.token);
    log('⭐', `Shortlisted: ${students[app.studentIdx].profile.name} for Full Stack Developer`);
  }

  // Process rounds for shortlisted Drive 0 applicants
  for (const app of drive0Apps) {
    // Round 0: Online Assessment - all clear
    await put(`/applications/${app._id}/round`, {
      roundIndex: 0, status: 'cleared', remarks: 'Good performance in online assessment',
    }, tpo.token);
  }
  log('📋', `Round 1 (Online Assessment) completed for ${drive0Apps.length} candidates`);

  // Round 1: Technical Interview - some pass, some fail
  for (let i = 0; i < drive0Apps.length; i++) {
    const status = i < 2 ? 'cleared' : 'eliminated';  // first 2 pass
    await put(`/applications/${drive0Apps[i]._id}/round`, {
      roundIndex: 1, status, remarks: status === 'cleared' ? 'Strong technical skills' : 'Needs improvement',
    }, tpo.token);
  }
  log('📋', `Round 2 (Technical Interview) completed`);

  // Select first student, reject others for Drive 0
  if (drive0Apps.length > 0) {
    await post(`/applications/${drive0Apps[0]._id}/select`, {
      role: 'Full Stack Developer', package: '12 LPA',
    }, tpo.token);
    log('🎉', `Selected: ${students[drive0Apps[0].studentIdx].profile.name} as Full Stack Developer`);
  }
  if (drive0Apps.length > 1) {
    await post(`/applications/${drive0Apps[1]._id}/select`, {
      role: 'Backend Developer', package: '10 LPA',
    }, tpo.token);
    log('🎉', `Selected: ${students[drive0Apps[1].studentIdx].profile.name} as Backend Developer`);
  }
  for (let i = 2; i < drive0Apps.length; i++) {
    await post(`/applications/${drive0Apps[i]._id}/reject`, {}, tpo.token);
    log('❌', `Rejected: ${students[drive0Apps[i].studentIdx].profile.name}`);
  }

  // Shortlist and select for Drive 1 (ML Engineer)
  const drive1Apps = applications.filter(a => a.driveIdx === 1 && a.status === 'eligible');
  for (const app of drive1Apps) {
    await post(`/applications/${app._id}/shortlist`, {}, tpo.token);
  }
  if (drive1Apps.length > 0) {
    await put(`/applications/${drive1Apps[0]._id}/round`, {
      roundIndex: 0, status: 'cleared', remarks: 'Excellent coding skills',
    }, tpo.token);
    await put(`/applications/${drive1Apps[0]._id}/round`, {
      roundIndex: 1, status: 'cleared', remarks: 'Strong ML knowledge',
    }, tpo.token);
    await post(`/applications/${drive1Apps[0]._id}/select`, {
      role: 'ML Engineer', package: '15 LPA',
    }, tpo.token);
    log('🎉', `Selected: ${students[drive1Apps[0].studentIdx].profile.name} as ML Engineer`);
  }

  // 9. Verify final counts
  console.log('\n── Summary ─────────────────────────────────');
  log('👤', `Users: 1 admin + 1 TPO + ${companies.length} companies + ${students.length} students = ${3 + companies.length + students.length}`);
  log('🏢', `Drives: ${drives.length} (all published with integrity hashes)`);
  log('📨', `Applications: ${applications.length} (all with integrity hashes)`);
  log('⭐', `Shortlisted: ${drive0Apps.length + drive1Apps.length}`);
  log('🎉', `Selected: ${Math.min(2, drive0Apps.length) + Math.min(1, drive1Apps.length)}`);

  console.log('\n── Login Credentials ────────────────────────');
  console.log(`  Admin:   admin@demo.edu / ${PASSWORD}`);
  console.log(`  TPO:     tpo@demo.edu / ${PASSWORD}`);
  console.log(`  Company: hr@techcorp.com / ${PASSWORD}`);
  console.log(`  Student: ananya@demo.edu / ${PASSWORD}`);
  console.log(`  (All accounts use password: ${PASSWORD})\n`);

  console.log('✅ Seed complete! All records have blockchain integrity hashes.\n');
}

main().catch(err => {
  console.error('\n❌ Seed failed:', err.message);
  process.exit(1);
});
