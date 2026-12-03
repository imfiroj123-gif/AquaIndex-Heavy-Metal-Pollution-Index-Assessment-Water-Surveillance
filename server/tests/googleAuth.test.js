jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(function OAuth2ClientMock() {
    this.verifyIdToken = jest.fn();
  }),
}));

jest.mock('../src/models/User', () => ({
  findOne: jest.fn(),
  hashPassword: jest.fn(),
  create: jest.fn(),
}));

jest.mock('../src/middleware/audit', () => ({
  logAudit: jest.fn(),
}));

const { OAuth2Client } = require('google-auth-library');
const User = require('../src/models/User');
const { logAudit } = require('../src/middleware/audit');
const { googleLogin } = require('../src/controllers/authController');

const googleClient = OAuth2Client.mock.instances[0];
const verifiedProfile = {
  sub: 'google-subject-123',
  email: 'analyst@example.org',
  email_verified: true,
  name: 'Test Analyst',
};

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn(),
});

describe('Google authentication', () => {
  beforeEach(() => {
    process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';
    process.env.JWT_SECRET = 'test-jwt-secret';
    jest.clearAllMocks();
    googleClient.verifyIdToken.mockResolvedValue({
      getPayload: () => verifiedProfile,
    });
    User.hashPassword.mockResolvedValue('hashed-random-password');
    logAudit.mockResolvedValue(undefined);
  });

  afterAll(() => {
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.JWT_SECRET;
  });

  test('creates an analyst account from a verified Google identity', async () => {
    const newUser = {
      _id: 'new-user-id',
      name: verifiedProfile.name,
      email: verifiedProfile.email,
      role: 'analyst',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    };
    User.findOne.mockImplementation((query) => {
      if (query.googleId) return Promise.resolve(null);
      return { select: jest.fn().mockResolvedValue(null) };
    });
    User.create.mockResolvedValue(newUser);
    const res = createResponse();

    await googleLogin({ body: { credential: 'signed-google-token' } }, res, jest.fn());

    expect(googleClient.verifyIdToken).toHaveBeenCalledWith({
      idToken: 'signed-google-token',
      audience: 'test-google-client-id',
    });
    expect(User.create).toHaveBeenCalledWith(expect.objectContaining({
      email: verifiedProfile.email,
      googleId: verifiedProfile.sub,
      passwordHash: 'hashed-random-password',
      role: 'analyst',
    }));
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json.mock.calls[0][0].data.user.role).toBe('analyst');
    expect(logAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: 'USER_REGISTER',
      details: expect.objectContaining({ provider: 'google' }),
    }));
  });

  test('links a verified Google identity to an existing client account', async () => {
    const existingUser = {
      _id: 'existing-user-id',
      name: 'Existing Analyst',
      email: verifiedProfile.email,
      role: 'analyst',
      googleId: undefined,
      save: jest.fn().mockResolvedValue(undefined),
    };
    User.findOne
      .mockResolvedValueOnce(null)
      .mockReturnValueOnce({ select: jest.fn().mockResolvedValue(existingUser) });
    const res = createResponse();

    await googleLogin({ body: { credential: 'signed-google-token' } }, res, jest.fn());

    expect(existingUser.googleId).toBe(verifiedProfile.sub);
    expect(existingUser.save).toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('rejects an unverified Google email', async () => {
    googleClient.verifyIdToken.mockResolvedValue({
      getPayload: () => ({ ...verifiedProfile, email_verified: false }),
    });
    const res = createResponse();

    await googleLogin({ body: { credential: 'signed-google-token' } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(401);
    expect(User.findOne).not.toHaveBeenCalled();
  });

  test('does not allow Google sign-in to an administrator account', async () => {
    User.findOne.mockResolvedValue({
      _id: 'admin-user-id',
      role: 'admin',
    });
    const res = createResponse();

    await googleLogin({ body: { credential: 'signed-google-token' } }, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(403);
    expect(User.create).not.toHaveBeenCalled();
  });
});
