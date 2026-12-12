const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { connectTestDb, closeTestDb, clearDb, getApp } = require('./setup');

let app;
let userA;
let tokenA;
let userB;
let tokenB;
let createdApplicationId;

const futureDate = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
const userPayload = (suffix) => ({
  name: `Test User ${suffix}`,
  email: `user${suffix}@example.com`,
  password: 'password123',
});

beforeAll(async () => {
  app = await connectTestDb();
});

beforeEach(async () => {
  await clearDb();
  userA = null;
  userB = null;
  tokenA = null;
  tokenB = null;
  createdApplicationId = null;
});

afterAll(async () => {
  await closeTestDb();
});

const register = (payload) => request(app).post('/api/auth/register').send(payload);
const login = (payload) => request(app).post('/api/auth/login').send(payload);

async function registerAndLogin(suffix) {
  const payload = userPayload(suffix);
  const registration = await register(payload);
  expect(registration.status).toBe(201);
  const credentials = await login({ email: payload.email, password: payload.password });
  expect(credentials.status).toBe(200);
  return { user: credentials.body.user, token: credentials.body.token };
}

function validApplication(overrides = {}) {
  return {
    company: 'Example Corp',
    role: 'Frontend Intern',
    link: 'https://example.com/jobs/frontend-intern',
    status: 'Applied',
    appliedDate: new Date().toISOString(),
    deadline: futureDate(10),
    followUpDate: futureDate(3),
    notes: 'Referred by a friend.',
    compensation: { amount: 1200, currency: 'USD', type: 'Stipend' },
    ...overrides,
  };
}

describe('authentication', () => {
  test('successful registration and login', async () => {
    const payload = userPayload('1');
    const registration = await register(payload);
    expect(registration.status).toBe(201);
    expect(registration.body.user.email).toBe(payload.email);
    expect(registration.body.user.password).toBeUndefined();
    expect(registration.body.token).toBeTruthy();

    const credentials = await login({ email: payload.email, password: payload.password });
    expect(credentials.status).toBe(200);
    expect(credentials.body.token).toBeTruthy();
    expect(credentials.body.user.password).toBeUndefined();
  });

  test('duplicate email registration returns error', async () => {
    const payload = userPayload('2');
    expect((await register(payload)).status).toBe(201);
    const duplicate = await register(payload);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.success).toBe(false);
  });

  test('incorrect password rejected', async () => {
    const payload = userPayload('3');
    await register(payload);
    const response = await login({ email: payload.email, password: 'wrong-password' });
    expect(response.status).toBe(401);
    expect(response.body.error.message).toMatch(/invalid email or password/i);
  });

  test('invalid and expired JWT rejected', async () => {
    const { user } = await registerAndLogin('4');
    const invalid = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-real-token');
    expect(invalid.status).toBe(401);

    const expired = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '-1s' });
    const expiredResponse = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);
    expect(expiredResponse.status).toBe(401);
    expect(expiredResponse.body.error.message).toMatch(/expired/i);

    const missing = await request(app).get('/api/auth/me');
    expect(missing.status).toBe(401);
  });

  test('validation errors for registration and login inputs', async () => {
    const badRegister = await register({ name: '', email: 'not-an-email', password: 'short' });
    expect(badRegister.status).toBe(400);
    const badLogin = await login({ email: 'not-an-email', password: '' });
    expect(badLogin.status).toBe(400);
  });
});

describe('application CRUD and authorization', () => {
  beforeEach(async () => {
    ({ user: userA, token: tokenA } = await registerAndLogin('10'));
    ({ user: userB, token: tokenB } = await registerAndLogin('11'));
  });

  test('application CRUD - create and read individually', async () => {
    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(validApplication());
    expect(created.status).toBe(201);
    createdApplicationId = created.body.application._id;
    expect(created.body.application.compensation).toEqual({ amount: 1200, currency: 'USD', type: 'Stipend' });

    const fetched = await request(app)
      .get(`/api/applications/${createdApplicationId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.application.company).toBe('Example Corp');

    const listed = await request(app)
      .get('/api/applications?search=Example&status=Applied')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(listed.status).toBe(200);
    expect(listed.body.applications).toHaveLength(1);
  });

  test('application CRUD - update individually', async () => {
    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(validApplication());
    const id = created.body.application._id;

    const updated = await request(app)
      .put(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ role: 'Software Engineering Intern', notes: 'Updated notes' });
    expect(updated.status).toBe(200);
    expect(updated.body.application.role).toBe('Software Engineering Intern');

    const statusUpdated = await request(app)
      .patch(`/api/applications/${id}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'Interview' });
    expect(statusUpdated.status).toBe(200);
    expect(statusUpdated.body.application.status).toBe('Interview');
  });

  test('application CRUD - delete individually', async () => {
    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(validApplication());
    const id = created.body.application._id;

    const deleted = await request(app)
      .delete(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(deleted.status).toBe(200);

    const fetched = await request(app)
      .get(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(fetched.status).toBe(404);
  });

  test('cross-user application access prevented', async () => {
    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(validApplication());
    const id = created.body.application._id;

    expect((await request(app).get(`/api/applications/${id}`).set('Authorization', `Bearer ${tokenB}`)).status).toBe(404);
    expect((await request(app).put(`/api/applications/${id}`).set('Authorization', `Bearer ${tokenB}`).send({ company: 'Other User Co' })).status).toBe(404);
    expect((await request(app).patch(`/api/applications/${id}/status`).set('Authorization', `Bearer ${tokenB}`).send({ status: 'Offer' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set('Authorization', `Bearer ${tokenB}`)).status).toBe(404);

    const ownerView = await request(app).get(`/api/applications/${id}`).set('Authorization', `Bearer ${tokenA}`);
    expect(ownerView.status).toBe(200);
    expect(ownerView.body.application.company).toBe('Example Corp');
  });

  test('invalid ObjectId handled', async () => {
    const response = await request(app)
      .get('/api/applications/not-an-object-id')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test('invalid application status rejected', async () => {
    const response = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(validApplication({ status: 'Pending Review' }));
    expect(response.status).toBe(400);
  });
});

describe('analytics', () => {
  test('GET /api/stats aggregation returns correct shape', async () => {
    const { token } = await registerAndLogin('20');
    const statuses = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
    for (const [index, status] of statuses.entries()) {
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${token}`)
        .send(validApplication({ company: `Stats Co ${index}`, status }));
      expect(response.status).toBe(201);
    }

    const stats = await request(app).get('/api/stats').set('Authorization', `Bearer ${token}`);
    expect(stats.status).toBe(200);
    expect(stats.body.data.totalApplications).toBe(5);
    expect(stats.body.data.byStatus).toHaveLength(5);
    expect(stats.body.data.byStatus.map((item) => item.status).sort()).toEqual([...statuses].sort());
    expect(stats.body.data.byMonth.length).toBeGreaterThan(0);
    expect(stats.body.data.responseRate).toEqual(expect.objectContaining({ total: 5, responded: 3, responseRate: 60 }));
    expect(Array.isArray(stats.body.data.upcomingDeadlines)).toBe(true);
    expect(Array.isArray(stats.body.data.dueFollowups)).toBe(true);
    expect(mongoose.Types.ObjectId.isValid(tokenA || '000000000000000000000000')).toBe(true);
  });
});
