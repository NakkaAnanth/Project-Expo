const mongoose = require('mongoose');
const { validateEnv } = require('../config/env');
const connectDB = require('../config/db');
const { disconnectDB } = require('../config/db');
const {
  User,
  StudentProfile,
  MentorProfile,
  Team,
  Category,
  Project,
  MentorAssignment,
  Review,
  Evaluation,
  Notification,
  ExpoSchedule,
} = require('../models');

const seedDatabase = async () => {
  validateEnv();
  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  if (shouldReset) {
    console.log('Reset flag detected. Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      MentorProfile.deleteMany({}),
      Team.deleteMany({}),
      Category.deleteMany({}),
      Project.deleteMany({}),
      MentorAssignment.deleteMany({}),
      Review.deleteMany({}),
      Evaluation.deleteMany({}),
      Notification.deleteMany({}),
      ExpoSchedule.deleteMany({}),
    ]);
  } else {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log(
        'Database already contains data. Run `npm run seed -- --reset` to wipe and reseed.'
      );
      await disconnectDB();
      return;
    }
  }

  // 1. Users
  const admin = await User.create({
    name: 'Dr. Elena Vance',
    email: 'admin@expo.edu',
    password: 'Password123!',
    role: 'admin',
    phone: '+1 555-0100',
  });

  const mentor1 = await User.create({
    name: 'Dr. Maya Patel',
    email: 'mentor1@expo.edu',
    password: 'Password123!',
    role: 'mentor',
    phone: '+1 555-0111',
  });

  const mentor2 = await User.create({
    name: 'Prof. David Kim',
    email: 'mentor2@expo.edu',
    password: 'Password123!',
    role: 'mentor',
    phone: '+1 555-0112',
  });

  const student1 = await User.create({
    name: 'Aisha Rahman',
    email: 'student1@expo.edu',
    password: 'Password123!',
    role: 'student',
    phone: '+1 555-0201',
  });

  const student2 = await User.create({
    name: 'Liam Chen',
    email: 'student2@expo.edu',
    password: 'Password123!',
    role: 'student',
    phone: '+1 555-0202',
  });

  const student3 = await User.create({
    name: 'Priya Nair',
    email: 'student3@expo.edu',
    password: 'Password123!',
    role: 'student',
    phone: '+1 555-0203',
  });

  // 2. Profiles
  await MentorProfile.insertMany([
    {
      userId: mentor1._id,
      department: 'Computer Science & AI',
      specialization: 'Machine Learning, Cloud Architecture',
    },
    {
      userId: mentor2._id,
      department: 'Electrical & Computer Engineering',
      specialization: 'IoT Systems, Smart Energy, Embedded Systems',
    },
  ]);

  await StudentProfile.insertMany([
    {
      userId: student1._id,
      registrationNumber: 'CS2026-101',
      department: 'Computer Science',
      semester: 8,
    },
    {
      userId: student2._id,
      registrationNumber: 'CS2026-102',
      department: 'Computer Science',
      semester: 8,
    },
    {
      userId: student3._id,
      registrationNumber: 'EE2026-204',
      department: 'Electrical Engineering',
      semester: 7,
    },
  ]);

  // 3. Categories
  const categories = await Category.insertMany([
    {
      name: 'Artificial Intelligence & ML',
      description: 'Applied machine learning, NLP, computer vision, and intelligent agents.',
    },
    {
      name: 'IoT & Smart Hardware',
      description: 'Connected sensors, robotics, edge computing, and smart campus automation.',
    },
    {
      name: 'Web & Cloud Platforms',
      description: 'Scalable web applications, developer tools, and distributed SaaS systems.',
    },
    {
      name: 'Cybersecurity & Privacy',
      description: 'Zero-trust architectures, threat detection, and privacy-preserving tools.',
    },
    {
      name: 'Sustainable & Green Tech',
      description: 'Clean energy optimization, waste reduction, and climate resilience software.',
    },
  ]);

  const [aiCat, iotCat, webCat, secCat, greenCat] = categories;

  // 4. Teams
  const teamAlpha = await Team.create({
    teamName: 'Quantum Builders',
    leader: student1._id,
    members: [student1._id, student2._id],
  });

  const teamEco = await Team.create({
    teamName: 'EcoGrid Innovators',
    leader: student3._id,
    members: [student3._id, student2._id],
  });

  // 5. Projects covering workflow states
  const publishedProject = await Project.create({
    title: 'CampusVision AI: Real-Time Lab Safety & Occupancy Monitor',
    abstract:
      'An edge-AI vision pipeline that detects PPE compliance and lab occupancy in real time without storing raw video streams, protecting student privacy while improving laboratory safety.',
    description:
      'CampusVision AI runs lightweight quantized vision models at the edge to identify safety goggles, lab coats, and emergency obstructions in university engineering labs. Alerts are dispatched via WebSockets to lab supervisors while anonymized occupancy counts help students find open lab benches.',
    category: aiCat._id,
    technologyStack: ['React', 'Node.js', 'MongoDB', 'Python', 'ONNX Runtime'],
    team: teamAlpha._id,
    studentId: student1._id,
    mentorId: mentor1._id,
    status: 'Published',
    isFeatured: true,
  });

  const evaluatedProject = await Project.create({
    title: 'SolarPulse: Microgrid Load Forecasting & Peer Energy Routing',
    abstract:
      'IoT-backed campus microgrid dashboard that forecasts solar generation 24 hours ahead and optimizes battery discharge schedules across academic blocks.',
    description:
      'SolarPulse ingests telemetry from rooftop solar inverters and weather APIs into a time-series forecasting engine, cutting peak-hour grid draw by up to 18% during pilot simulations.',
    category: greenCat._id,
    technologyStack: ['React', 'Express', 'MongoDB Atlas', 'MQTT', 'Tailwind CSS'],
    team: teamEco._id,
    studentId: student3._id,
    mentorId: mentor2._id,
    status: 'Published',
    isFeatured: true,
  });

  const underReviewProject = await Project.create({
    title: 'ZeroPhish: Browser-Integrated Campus Phishing Guard',
    abstract:
      'A privacy-first threat analyzer that flags lookalike university login pages and suspicious OAuth consent prompts before credentials are entered.',
    description:
      'ZeroPhish combines homoglyph domain detection, SSL certificate anomaly checks, and structural DOM similarity scoring to protect students and faculty from targeted spear-phishing campaigns.',
    category: secCat._id,
    technologyStack: ['JavaScript', 'Node.js', 'Express', 'MongoDB'],
    studentId: student2._id,
    mentorId: mentor1._id,
    status: 'Under Review',
  });

  const revisionProject = await Project.create({
    title: 'LabReserve Cloud: Automated Equipment Booking & Maintenance Tracker',
    abstract:
      'Self-service reservation portal for 3D printers, oscilloscopes, and GPU workstations with automated calibration reminders.',
    description:
      'Streamlines departmental hardware sharing by pairing QR-based checkouts with preventative maintenance logs and usage analytics.',
    category: webCat._id,
    technologyStack: ['React', 'Tailwind CSS', 'Express', 'MongoDB'],
    team: teamAlpha._id,
    studentId: student1._id,
    mentorId: mentor2._id,
    status: 'Revision Requested',
  });

  const submittedProject = await Project.create({
    title: 'SmartHydro: Automated Vertical Farming Telemetry System',
    abstract:
      'Low-cost ESP32 sensor network automating pH, EC, and nutrient dosing for campus greenhouse research plots.',
    description:
      'Continuously monitors hydroponic reservoir metrics and adjusts peristaltic pumps automatically based on crop stage presets.',
    category: iotCat._id,
    technologyStack: ['ESP32', 'Node.js', 'React', 'MongoDB'],
    studentId: student3._id,
    status: 'Submitted',
  });

  // 6. Mentor Assignments
  await MentorAssignment.insertMany([
    { projectId: publishedProject._id, mentorId: mentor1._id },
    { projectId: evaluatedProject._id, mentorId: mentor2._id },
    { projectId: underReviewProject._id, mentorId: mentor1._id },
    { projectId: revisionProject._id, mentorId: mentor2._id },
  ]);

  // 7. Reviews
  await Review.insertMany([
    {
      projectId: publishedProject._id,
      mentorId: mentor1._id,
      feedback: 'Strong privacy-preserving architecture and clean live demonstration.',
      reviewStatus: 'Approved',
    },
    {
      projectId: evaluatedProject._id,
      mentorId: mentor2._id,
      feedback: 'Well-validated forecasting metrics and solid hardware integration.',
      reviewStatus: 'Approved',
    },
    {
      projectId: revisionProject._id,
      mentorId: mentor2._id,
      feedback: 'Good core booking flow, but conflict handling needs clarification.',
      revisionComments:
        'Please upload the database ER diagram and document overlapping reservation lock rules.',
      reviewStatus: 'Revision Requested',
    },
  ]);

  // 8. Evaluations
  await Evaluation.create({
    projectId: publishedProject._id,
    mentorId: mentor1._id,
    innovation: 19,
    technicalImplementation: 23,
    problemSolving: 18,
    presentation: 19,
    documentation: 14,
    remarks: 'Standout edge-AI execution with clear real-world campus safety impact.',
  });

  await Evaluation.create({
    projectId: evaluatedProject._id,
    mentorId: mentor2._id,
    innovation: 18,
    technicalImplementation: 22,
    problemSolving: 19,
    presentation: 17,
    documentation: 13,
    remarks: 'Excellent sustainability focus and thorough telemetry benchmarks.',
  });

  // 9. Expo Schedules
  await ExpoSchedule.insertMany([
    {
      projectId: publishedProject._id,
      date: '2026-12-15',
      time: '10:00 AM - 01:00 PM',
      venue: 'Main Engineering Exhibition Hall',
      boothNumber: 'A-101',
    },
    {
      projectId: evaluatedProject._id,
      date: '2026-12-15',
      time: '10:00 AM - 01:00 PM',
      venue: 'Main Engineering Exhibition Hall',
      boothNumber: 'B-204',
    },
  ]);

  // 10. Notifications
  await Notification.insertMany([
    {
      userId: student1._id,
      title: 'Project Published to Showcase',
      message: `Congratulations! "${publishedProject.title}" is featured on the public showcase at Booth A-101.`,
    },
    {
      userId: student1._id,
      title: 'Revision Requested',
      message: `Prof. David Kim requested revisions on "${revisionProject.title}".`,
    },
    {
      userId: mentor1._id,
      title: 'Project Pending Review',
      message: `"${underReviewProject.title}" is assigned to you and awaiting feedback.`,
    },
    {
      userId: admin._id,
      title: 'New Project Awaits Mentor Assignment',
      message: `"${submittedProject.title}" was submitted by Priya Nair.`,
    },
  ]);

  console.log('Seed completed successfully!');
  console.log('Demo Accounts (Password for all: Password123!):');
  console.log('  Admin:   admin@expo.edu');
  console.log('  Mentor1: mentor1@expo.edu');
  console.log('  Mentor2: mentor2@expo.edu');
  console.log('  Student1: student1@expo.edu');
  console.log('  Student2: student2@expo.edu');
  console.log('  Student3: student3@expo.edu');

  await disconnectDB();
  process.exit(0);
};

seedDatabase().catch(async (err) => {
  console.error('Seed error:', err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
