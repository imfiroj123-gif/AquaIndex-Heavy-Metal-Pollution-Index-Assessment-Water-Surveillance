jest.mock('../src/models/User', () => ({
  findOne: jest.fn(),
  hashPassword: jest.fn(),
  create: jest.fn(),
}));

jest.mock('../src/middleware/audit', () => ({
  logAudit: jest.fn(),
}));

const User = require('../src/models/User');
const { logAudit } = require('../src/middleware/audit');
const { register } = require('../src/controllers/authController');

describe('public user registration roles', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    User.findOne.mockResolvedValue(null);
    User.hashPassword.mockResolvedValue('hashed-password');
    User.create.mockImplementation(async (user) => ({
      _id: 'new-user-id',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      ...user,
    }));
    logAudit.mockResolvedValue(undefined);
  });

  test.each(['admin', 'viewer'])('does not allow public registration to assign the %s role', async (requestedRole) => {
    const req = {
      body: {
        name: 'Test User',
        email: 'test@example.org',
        password: 'password123',
        role: requestedRole,
      },
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await register(req, res, jest.fn());

    expect(User.create).toHaveBeenCalledWith({
      name: 'Test User',
      email: 'test@example.org',
      passwordHash: 'hashed-password',
      role: 'analyst',
    });
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json.mock.calls[0][0].data.user.role).toBe('analyst');
    expect(logAudit).toHaveBeenCalledWith(expect.objectContaining({
      details: { email: 'test@example.org', role: 'analyst' },
    }));
  });
});
