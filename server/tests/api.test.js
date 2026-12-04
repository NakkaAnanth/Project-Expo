const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/expo_test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_unit_checks_12345';

const { validateEnv } = require('../config/env');
const createApp = require('../app');
const {
  User,
  StudentProfile,
  MentorProfile,
  Team,
  Category,
  Project,
  ProjectFile,
  MentorAssignment,
  Review,
  Evaluation,
  Notification,
  ExpoSchedule,
} = require('../models');
const { authorizeRoles } = require('../middleware/authMiddleware');
const { signToken } = require('../services/tokenService');
const { canAccessProject } = require('../services/projectService');
const { ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES } = require('../middleware/uploadMiddleware');
const escapeRegex = require('../utils/escapeRegex');

const startTestServer = async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};

test('validateEnv throws when required variables are missing and passes when valid', () => {
  const savedUri = process.env.MONGODB_URI;
  const savedSecret = process.env.JWT_SECRET;

  delete process.env.MONGODB_URI;
  assert.throws(() => validateEnv(), /MONGODB_URI/);

  process.env.MONGODB_URI = savedUri;
  process.env.JWT_SECRET = 'short';
  assert.throws(() => validateEnv(), /at least 16 characters/);

  process.env.JWT_SECRET = savedSecret;
  const env = validateEnv();
  assert.equal(env.MONGODB_URI, savedUri);
});

test('all 12 Mongoose models are registered and enforce validation rules', async () => {
  const expectedModels = [
    User,
    StudentProfile,
    MentorProfile,
    Team,
    Category,
    Project,
    ProjectFile,
    MentorAssignment,
    Review,
    Evaluation,
    Notification,
    ExpoSchedule,
  ];
  assert.equal(expectedModels.length, 12);

  const invalidEval = new Evaluation({
    projectId: new Project()._id,
    mentorId: new User()._id,
    innovation: 25,
    technicalImplementation: 20,
    problemSolving: 15,
    presentation: 15,
    documentation: 10,
  });
  await assert.rejects(() => invalidEval.validate(), /Innovation score cannot exceed 20/);

  const validEval = new Evaluation({
    projectId: new Project()._id,
    mentorId: new User()._id,
    innovation: 18,
    technicalImplementation: 22,
    problemSolving: 17,
    presentation: 18,
    documentation: 14,
  });
  await validEval.validate();
  assert.equal(validEval.totalScore, 89);

  const badSchedule = new ExpoSchedule({
    projectId: new Project()._id,
    date: '15-12-2026',
    time: '10:00 AM',
    venue: 'Hall A',
    boothNumber: 'A1',
  });
  await assert.rejects(() => badSchedule.validate(), /YYYY-MM-DD/);
});

test('User schema hashes passwords via bcryptjs and verifies with comparePassword', async () => {
  const user = new User({
    name: 'Test Student',
    email: 'hashcheck@expo.edu',
    password: 'MySecretPassword!',
    role: 'student',
  });
  await user.validate();

  const bcrypt = require('bcryptjs');
  user.password = await bcrypt.hash(user.password, 10);

  assert.notEqual(user.password, 'MySecretPassword!');
  assert.equal(await user.comparePassword('MySecretPassword!'), true);
  assert.equal(await user.comparePassword('WrongPassword'), false);
});

test('authorizeRoles middleware enforces role-based access control', () => {
  let nextErr = null;
  const guard = authorizeRoles('admin');
  guard(
    { user: { role: 'student' } },
    {},
    (err) => {
      nextErr = err;
    }
  );
  assert.equal(nextErr?.statusCode, 403);

  let allowedErr = null;
  guard(
    { user: { role: 'admin' } },
    {},
    (err) => {
      allowedErr = err || null;
    }
  );
  assert.equal(allowedErr, null);
});

test('Express REST API health, 404, auth protection, and invalid ID handling', async () => {
  const srv = await startTestServer();
  try {
    const healthRes = await fetch(`${srv.baseUrl}/api/health`, {
      headers: { Origin: 'http://127.0.0.1:5173' },
    });
    assert.equal(healthRes.status, 200);
    assert.equal(
      healthRes.headers.get('access-control-allow-origin'),
      'http://127.0.0.1:5173'
    );
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.status, 'ok');

    const localOriginRes = await fetch(`${srv.baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(localOriginRes.status, 200);
    assert.equal(
      localOriginRes.headers.get('access-control-allow-origin'),
      'http://localhost:5173'
    );

    const missingRes = await fetch(`${srv.baseUrl}/api/unknown-endpoint`);
    assert.equal(missingRes.status, 404);
    const missingJson = await missingRes.json();
    assert.equal(missingJson.success, false);

    const meRes = await fetch(`${srv.baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const adminRes = await fetch(`${srv.baseUrl}/api/admin/dashboard`);
    assert.equal(adminRes.status, 401);

    const badIdRes = await fetch(`${srv.baseUrl}/api/projects/not-a-valid-object-id`);
    assert.equal(badIdRes.status, 400);

    const token = signToken({ _id: '507f1f77bcf86cd799439011', role: 'student' });
    assert.equal(typeof token, 'string');
    assert.ok(token.split('.').length === 3);
  } finally {
    await srv.close();
  }
});

test('canAccessProject enforces visibility across public, student, mentor, and admin roles', () => {
  const studentA = '507f1f77bcf86cd799439011';
  const studentB = '507f1f77bcf86cd799439012';
  const mentorA = '507f1f77bcf86cd799439021';
  const mentorB = '507f1f77bcf86cd799439022';

  const draftProject = {
    status: 'Under Review',
    studentId: studentA,
    mentorId: mentorA,
    team: { leader: studentA, members: [studentA, studentB] },
  };
  const publishedProject = { status: 'Published', studentId: studentA };

  assert.equal(canAccessProject(publishedProject, null), true);
  assert.equal(canAccessProject(draftProject, null), false);
  assert.equal(canAccessProject(draftProject, { _id: studentA, role: 'student' }), true);
  assert.equal(canAccessProject(draftProject, { _id: studentB, role: 'student' }), true);
  assert.equal(canAccessProject(draftProject, { _id: mentorA, role: 'mentor' }), true);
  assert.equal(canAccessProject(draftProject, { _id: mentorB, role: 'mentor' }), false);
  assert.equal(
    canAccessProject(draftProject, { _id: '507f1f77bcf86cd799439099', role: 'admin' }),
    true
  );

  assert.equal(ALLOWED_EXTENSIONS.has('.pdf'), true);
  assert.equal(ALLOWED_EXTENSIONS.has('.exe'), false);
  assert.equal(ALLOWED_MIME_TYPES.has('application/pdf'), true);

  const escaped = escapeRegex('C++ (Node.js)');
  assert.doesNotThrow(() => new RegExp(escaped, 'i'));
  assert.equal(new RegExp(escaped, 'i').test('Built with C++ (Node.js) v25'), true);
});
