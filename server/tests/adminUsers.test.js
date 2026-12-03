jest.mock('../src/models/User', () => ({
  countDocuments: jest.fn(),
  find: jest.fn(),
}));

const User = require('../src/models/User');
const { getAllUsers } = require('../src/controllers/authController');

describe('admin user listing', () => {
  let queryChain;

  beforeEach(() => {
    jest.clearAllMocks();
    queryChain = {
      select: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      lean: jest.fn().mockResolvedValue([{ _id: 'user-1', role: 'analyst' }]),
    };
    User.find.mockReturnValue(queryChain);
    User.countDocuments.mockResolvedValue(31);
  });

  test('searches and paginates users on the server with a capped page size', async () => {
    User.countDocuments.mockResolvedValue(301);
    const req = { query: { page: '2', limit: '500', search: 'a.*' } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await getAllUsers(req, res, jest.fn());

    const filter = User.find.mock.calls[0][0];
    expect(filter.$or).toHaveLength(4);
    expect(filter.$or[0].name).toEqual({ $regex: 'a\\.\\*', $options: 'i' });
    expect(User.countDocuments).toHaveBeenCalledWith(filter);
    expect(queryChain.skip).toHaveBeenCalledWith(100);
    expect(queryChain.limit).toHaveBeenCalledWith(100);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json.mock.calls[0][0]).toMatchObject({
      count: 1,
      total: 301,
      totalPages: 4,
      currentPage: 2,
    });
  });

  test('uses a bounded default page when pagination parameters are invalid', async () => {
    const req = { query: { page: '-2', limit: '0' } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await getAllUsers(req, res, jest.fn());

    expect(queryChain.skip).toHaveBeenCalledWith(0);
    expect(queryChain.limit).toHaveBeenCalledWith(25);
    expect(res.json.mock.calls[0][0].currentPage).toBe(1);
  });
});
