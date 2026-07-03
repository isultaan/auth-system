import 'dotenv/config';

// Setup test environment
beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_secret';
  process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
});

afterAll(() => {
  jest.clearAllMocks();
});
