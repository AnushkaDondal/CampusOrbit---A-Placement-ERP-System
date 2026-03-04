/**
 * Bulk seed script — creates 20 diverse students, 3 drives with different
 * requirements, and applies students to drives with proper eligibility checks.
 *
 * Edge cases covered:
 * - Students with 0 CGPA entries (freshers)
 * - Students with only partial CGPA (1-2 semesters filled)
 * - Boundary CGPA (exactly at minCgpa threshold)
 * - Max backlogs at boundary (exactly at maxBacklogs)
 * - Disallowed branches applying to branch-restricted drives
 * - Perfect-match candidates vs zero-skill-overlap candidates
 * - Students with rich achievements vs none
 * - Missing profile fields (no skills, no achievements)
 * - Duplicate skill formats (e.g. "react" vs "React.js")
 *
 * Usage: node scripts/seed-bulk.js
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from 'dotenv';
config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/placechain';
const COLLEGE_ID = '69a7aa930f72700363ae4e9d';
const COMPANY_ID = '69a82ce2e9d575666d542b76';
const TPO_ID = '69a7b621c7b1d9ae73ae7c43';
const PASSWORD_HASH = await bcrypt.hash('Test@1234', 12);

await mongoose.connect(MONGO_URI);
const db = mongoose.connection.db;
console.log('Connected to', MONGO_URI);

// ─── Students ────────────────────────────────────────────────────────
const students = [
  // === STRONG CANDIDATES ===
  {
    name: 'Aarav Sharma', email: 'aarav@test.com',
    profile: {
      prnNumber: 'PRN2021001', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 8.5, secondYear: 8.8, thirdYear: 9.1, finalFirstSem: 9.3 },
      skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'Docker', 'AWS'],
      achievements: 'Winner of Smart India Hackathon 2025. Published paper on distributed systems. GSoC contributor.',
      linkedIn: 'linkedin.com/in/aarav', github: 'github.com/aarav',
    },
  },
  {
    name: 'Priya Patel', email: 'priya@test.com',
    profile: {
      prnNumber: 'PRN2021002', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 9.0, secondYear: 9.2, thirdYear: 9.4, finalFirstSem: 9.5 },
      skills: ['Python', 'Django', 'React', 'PostgreSQL', 'Machine Learning', 'TensorFlow'],
      achievements: 'Published 3 research papers. Interned at Google. Led college coding club. GATE AIR 152.',
      linkedIn: 'linkedin.com/in/priya', github: 'github.com/priya',
    },
  },
  {
    name: 'Rohan Deshmukh', email: 'rohan@test.com',
    profile: {
      prnNumber: 'PRN2021003', branch: 'IT', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 8.2, secondYear: 8.5, thirdYear: 8.9, finalFirstSem: 9.0 },
      skills: ['Java', 'Spring Boot', 'React', 'MySQL', 'Kubernetes', 'Node.js'],
      achievements: 'Completed 500+ problems on LeetCode. AWS Certified Cloud Practitioner.',
      linkedIn: 'linkedin.com/in/rohan', github: 'github.com/rohan',
    },
  },

  // === AVERAGE CANDIDATES ===
  {
    name: 'Sneha Kulkarni', email: 'sneha@test.com',
    profile: {
      prnNumber: 'PRN2021004', branch: 'Computer Science', year: 4, backlogs: 1,
      yearWiseCgpa: { firstYear: 7.5, secondYear: 7.8, thirdYear: 7.2, finalFirstSem: 7.6 },
      skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
      achievements: 'Participated in college hackathon. Completed Coursera ML specialization.',
    },
  },
  {
    name: 'Vikram Singh', email: 'vikram@test.com',
    profile: {
      prnNumber: 'PRN2021005', branch: 'Electronics', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 7.8, secondYear: 8.0, thirdYear: 7.9, finalFirstSem: 8.1 },
      skills: ['C', 'C++', 'Python', 'MATLAB', 'Embedded Systems', 'Arduino'],
      achievements: 'Robotics club lead. Built an IoT home automation system.',
    },
  },
  {
    name: 'Ananya Joshi', email: 'ananya@test.com',
    profile: {
      prnNumber: 'PRN2021006', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 7.0, secondYear: 7.5, thirdYear: 8.0, finalFirstSem: 8.2 },
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Figma'],
      achievements: 'UI/UX design winner at TechFest. Frontend intern at startup.',
    },
  },
  {
    name: 'Karan Mehta', email: 'karan@test.com',
    profile: {
      prnNumber: 'PRN2021007', branch: 'IT', year: 4, backlogs: 2,
      yearWiseCgpa: { firstYear: 6.5, secondYear: 7.0, thirdYear: 7.5, finalFirstSem: 7.8 },
      skills: ['Java', 'SQL', 'HTML', 'CSS', 'Android'],
      achievements: 'Android app with 10K+ downloads on Play Store.',
    },
  },

  // === EDGE CASES ===

  // Boundary CGPA — exactly 7.0 (at the threshold for minCgpa: 7)
  {
    name: 'Boundary CGPA Student', email: 'boundary@test.com',
    profile: {
      prnNumber: 'PRN2021008', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 7.0, secondYear: 7.0, thirdYear: 7.0, finalFirstSem: 7.0 },
      skills: ['React', 'Node.js', 'MongoDB'],
      achievements: '',
    },
  },

  // Just below CGPA threshold — 6.99 avg
  {
    name: 'Below Threshold Student', email: 'belowcgpa@test.com',
    profile: {
      prnNumber: 'PRN2021009', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 6.8, secondYear: 7.1, thirdYear: 7.0, finalFirstSem: 6.97 },
      skills: ['React', 'Node.js', 'Python', 'MongoDB', 'Docker'],
      achievements: 'Excellent coder but low GPA. Multiple open-source contributions.',
    },
  },

  // Boundary backlogs — exactly at maxBacklogs (2)
  {
    name: 'Max Backlogs Student', email: 'maxbacklog@test.com',
    profile: {
      prnNumber: 'PRN2021010', branch: 'Computer Science', year: 4, backlogs: 2,
      yearWiseCgpa: { firstYear: 7.5, secondYear: 7.2, thirdYear: 7.8, finalFirstSem: 7.4 },
      skills: ['Python', 'Flask', 'PostgreSQL'],
      achievements: 'Two backlogs but recovering. Active in coding contests.',
    },
  },

  // Over backlog limit — 3 backlogs (maxBacklogs is 2)
  {
    name: 'Over Backlogs Student', email: 'overbacklog@test.com',
    profile: {
      prnNumber: 'PRN2021011', branch: 'Computer Science', year: 4, backlogs: 3,
      yearWiseCgpa: { firstYear: 8.0, secondYear: 7.5, thirdYear: 7.0, finalFirstSem: 7.2 },
      skills: ['React', 'Node.js', 'TypeScript', 'GraphQL'],
      achievements: 'Strong skills but too many backlogs.',
    },
  },

  // Disallowed branch — Mechanical (not in CS, IT, Electronics)
  {
    name: 'Mechanical Student', email: 'mech@test.com',
    profile: {
      prnNumber: 'PRN2021012', branch: 'Mechanical', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 8.5, secondYear: 8.7, thirdYear: 9.0, finalFirstSem: 9.2 },
      skills: ['AutoCAD', 'SolidWorks', 'Python', 'MATLAB'],
      achievements: 'Topper in Mechanical dept. GATE AIR 89.',
    },
  },

  // Missing CGPA data — only 1 semester filled (fresher/transfer)
  {
    name: 'Partial CGPA Student', email: 'partialcgpa@test.com',
    profile: {
      prnNumber: 'PRN2021013', branch: 'Computer Science', year: 2, backlogs: 0,
      yearWiseCgpa: { firstYear: 8.0, secondYear: 0, thirdYear: 0, finalFirstSem: 0 },
      skills: ['Python', 'C++', 'HTML'],
      achievements: 'Second year student, limited experience.',
    },
  },

  // No skills at all
  {
    name: 'No Skills Student', email: 'noskills@test.com',
    profile: {
      prnNumber: 'PRN2021014', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 8.0, secondYear: 8.2, thirdYear: 8.5, finalFirstSem: 8.3 },
      skills: [],
      achievements: 'Good academics but no listed technical skills.',
    },
  },

  // No achievements, no extras
  {
    name: 'Minimal Profile Student', email: 'minimal@test.com',
    profile: {
      prnNumber: 'PRN2021015', branch: 'IT', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 7.5, secondYear: 7.7, thirdYear: 7.9, finalFirstSem: 8.0 },
      skills: ['Java', 'SQL'],
      achievements: '',
    },
  },

  // Zero-skill-overlap — has skills but none matching typical tech drives
  {
    name: 'Biotech Skills Student', email: 'biotech@test.com',
    profile: {
      prnNumber: 'PRN2021016', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 8.5, secondYear: 8.8, thirdYear: 8.7, finalFirstSem: 9.0 },
      skills: ['Bioinformatics', 'R', 'SPSS', 'Lab Automation'],
      achievements: 'Research intern at biotech lab. Published in Nature sub-journal.',
    },
  },

  // Very high CGPA, perfect profile — the "ideal" candidate
  {
    name: 'Perfect Candidate', email: 'perfect@test.com',
    profile: {
      prnNumber: 'PRN2021017', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 9.5, secondYear: 9.7, thirdYear: 9.8, finalFirstSem: 9.9 },
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'Docker', 'AWS', 'Python', 'Machine Learning'],
      achievements: 'Google Summer of Code. Microsoft Imagine Cup finalist. 3 patents filed. Full-stack intern at Amazon.',
      linkedIn: 'linkedin.com/in/perfect', github: 'github.com/perfect',
    },
  },

  // Duplicate / variant skill names
  {
    name: 'Variant Skills Student', email: 'variant@test.com',
    profile: {
      prnNumber: 'PRN2021018', branch: 'Computer Science', year: 4, backlogs: 0,
      yearWiseCgpa: { firstYear: 7.8, secondYear: 8.0, thirdYear: 8.2, finalFirstSem: 8.0 },
      skills: ['react.js', 'node', 'mongo', 'typescript', 'express.js'],
      achievements: 'Skills listed with variant names. Should still be recognized by AI.',
    },
  },

  // All zeroes in CGPA — completely empty profile
  {
    name: 'Empty CGPA Student', email: 'emptycgpa@test.com',
    profile: {
      prnNumber: 'PRN2021019', branch: 'Computer Science', year: 1, backlogs: 0,
      yearWiseCgpa: { firstYear: 0, secondYear: 0, thirdYear: 0, finalFirstSem: 0 },
      skills: ['C', 'Python'],
      achievements: '',
    },
  },

  // Very long achievements text
  {
    name: 'Long Achievements Student', email: 'longachieve@test.com',
    profile: {
      prnNumber: 'PRN2021020', branch: 'IT', year: 4, backlogs: 1,
      yearWiseCgpa: { firstYear: 7.2, secondYear: 7.5, thirdYear: 7.8, finalFirstSem: 8.0 },
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Redis', 'GraphQL'],
      achievements: 'Built a full-stack e-commerce platform serving 500+ daily users. Led a team of 5 developers for college ERP system. Won first prize in 3 consecutive college hackathons. Completed AWS Solutions Architect certification. Mentored 20+ junior students in web development bootcamp. Contributed to 10+ open source projects including React and Express. Published technical blog with 50K+ monthly readers. Freelanced building websites for 8 local businesses.',
    },
  },
];

// ─── Drives ──────────────────────────────────────────────────────────
const drives = [
  // Drive 1: Full-stack role — should match many CS/IT students
  {
    title: 'Full Stack Developer - TechCorp 2026',
    description: 'Looking for skilled full-stack developers proficient in modern web technologies.',
    companyId: new mongoose.Types.ObjectId(COMPANY_ID),
    collegeId: new mongoose.Types.ObjectId(COLLEGE_ID),
    skillsRequired: ['React', 'Node.js', 'MongoDB', 'TypeScript'],
    roles: [{ title: 'Full Stack Developer', package: '12 LPA', location: 'Pune' }],
    eligibility: { minCgpa: 7, maxBacklogs: 2, allowedBranches: ['Computer Science', 'IT'] },
    timeline: { registrationEnd: new Date('2026-12-31'), driveDate: new Date('2026-06-15') },
    status: 'open',
    createdBy: new mongoose.Types.ObjectId(TPO_ID),
  },
  // Drive 2: ML/Data role — strict eligibility, narrow skill match
  {
    title: 'ML Engineer - DataMinds AI',
    description: 'Research-oriented ML role. Strong math and Python required. Published papers preferred.',
    companyId: new mongoose.Types.ObjectId(COMPANY_ID),
    collegeId: new mongoose.Types.ObjectId(COLLEGE_ID),
    skillsRequired: ['Python', 'Machine Learning', 'TensorFlow', 'Deep Learning', 'Statistics'],
    roles: [{ title: 'ML Engineer', package: '18 LPA', location: 'Bangalore' }],
    eligibility: { minCgpa: 8, maxBacklogs: 0, allowedBranches: ['Computer Science'] },
    timeline: { registrationEnd: new Date('2026-12-31'), driveDate: new Date('2026-07-01') },
    status: 'open',
    createdBy: new mongoose.Types.ObjectId(TPO_ID),
  },
  // Drive 3: No branch restriction, low CGPA bar — maximum inclusion
  {
    title: 'Junior Developer - StartupX',
    description: 'Open to all branches. Looking for passion and willingness to learn over GPA.',
    companyId: new mongoose.Types.ObjectId(COMPANY_ID),
    collegeId: new mongoose.Types.ObjectId(COLLEGE_ID),
    skillsRequired: ['JavaScript', 'HTML', 'CSS'],
    roles: [{ title: 'Junior Developer', package: '5 LPA', location: 'Remote' }],
    eligibility: { minCgpa: 0, maxBacklogs: 99, allowedBranches: [] },
    timeline: { registrationEnd: new Date('2026-12-31'), driveDate: new Date('2026-08-01') },
    status: 'open',
    createdBy: new mongoose.Types.ObjectId(TPO_ID),
  },
];

// ─── Insert ──────────────────────────────────────────────────────────
console.log('\n--- Inserting students ---');
const studentDocs = [];
for (const s of students) {
  const existing = await db.collection('users').findOne({ email: s.email });
  if (existing) {
    console.log(`  SKIP ${s.email} (exists)`);
    studentDocs.push(existing);
    continue;
  }
  const doc = {
    name: s.name,
    email: s.email,
    passwordHash: PASSWORD_HASH,
    role: 'student',
    collegeId: new mongoose.Types.ObjectId(COLLEGE_ID),
    profile: { ...s.profile, collegeName: 'PVPIT College', collegeAddress: 'Pune' },
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const result = await db.collection('users').insertOne(doc);
  doc._id = result.insertedId;
  studentDocs.push(doc);
  console.log(`  + ${s.name} (${s.email})`);
}

console.log('\n--- Inserting drives ---');
const driveDocs = [];
for (const d of drives) {
  const existing = await db.collection('drives').findOne({ title: d.title });
  if (existing) {
    console.log(`  SKIP "${d.title}" (exists)`);
    driveDocs.push(existing);
    continue;
  }
  const result = await db.collection('drives').insertOne({ ...d, createdAt: new Date(), updatedAt: new Date() });
  d._id = result.insertedId;
  driveDocs.push(d);
  console.log(`  + "${d.title}"`);
}

console.log('\n--- Creating applications ---');
let created = 0, skipped = 0, ineligible = 0;

for (const drive of driveDocs) {
  const elig = drive.eligibility || {};
  for (const student of studentDocs) {
    const p = student.profile || {};
    const cgpaVals = Object.values(p.yearWiseCgpa || {}).filter(v => v > 0);
    const avgCgpa = cgpaVals.length ? +(cgpaVals.reduce((a, b) => a + b, 0) / cgpaVals.length).toFixed(2) : 0;

    // Check eligibility
    const cgpaOk = !elig.minCgpa || avgCgpa >= elig.minCgpa;
    const backlogsOk = elig.maxBacklogs === undefined || elig.maxBacklogs === 99 || (p.backlogs || 0) <= elig.maxBacklogs;
    const branchOk = !elig.allowedBranches?.length || elig.allowedBranches.includes(p.branch);
    const isEligible = cgpaOk && backlogsOk && branchOk;

    // Check if already applied
    const exists = await db.collection('applications').findOne({
      studentId: student._id,
      driveId: drive._id,
    });
    if (exists) { skipped++; continue; }

    const appDoc = {
      studentId: student._id,
      driveId: drive._id,
      collegeId: new mongoose.Types.ObjectId(COLLEGE_ID),
      status: isEligible ? 'eligible' : 'ineligible',
      eligibilitySnapshot: { cgpa: avgCgpa, backlogs: p.backlogs || 0, branch: p.branch },
      additionalNotes: isEligible ? '' : `Ineligible: cgpa=${avgCgpa} backlogs=${p.backlogs} branch=${p.branch}`,
      appliedAt: new Date(),
      updatedAt: new Date(),
    };
    await db.collection('applications').insertOne(appDoc);
    created++;
    if (!isEligible) ineligible++;
  }
}

console.log(`  Created: ${created}, Skipped (existing): ${skipped}, Ineligible: ${ineligible}`);

// ─── Summary ─────────────────────────────────────────────────────────
const totalStudents = await db.collection('users').countDocuments({ role: 'student' });
const totalDrives = await db.collection('drives').countDocuments();
const totalApps = await db.collection('applications').countDocuments();
const eligibleApps = await db.collection('applications').countDocuments({ status: 'eligible' });
const ineligibleApps = await db.collection('applications').countDocuments({ status: 'ineligible' });

console.log('\n=== SUMMARY ===');
console.log(`Students: ${totalStudents}`);
console.log(`Drives:   ${totalDrives}`);
console.log(`Applications: ${totalApps} (eligible: ${eligibleApps}, ineligible: ${ineligibleApps})`);

// Per-drive breakdown
for (const drive of driveDocs) {
  const e = await db.collection('applications').countDocuments({ driveId: drive._id, status: 'eligible' });
  const i = await db.collection('applications').countDocuments({ driveId: drive._id, status: 'ineligible' });
  console.log(`  "${drive.title}": ${e} eligible, ${i} ineligible`);
}

await mongoose.disconnect();
console.log('\nDone!');
