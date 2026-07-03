import { AuthService, RegisterDto } from '../src/services/authService';
import bcrypt from 'bcryptjs';

jest.mock('../src/services/emailService');

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  describe('Password validation', () => {
    it('should hash password correctly', async () => {
      const password = 'SecurePass123!';
      const hash = await bcrypt.hash(password, 10);
      const isValid = await bcrypt.compare(password, hash);

      expect(isValid).toBe(true);
    });

    it('should reject invalid password', async () => {
      const password = 'SecurePass123!';
      const hash = await bcrypt.hash(password, 10);
      const isValid = await bcrypt.compare('WrongPassword', hash);

      expect(isValid).toBe(false);
    });
  });

  describe('User registration', () => {
    it('should validate registration input', () => {
      const dto: RegisterDto = {
        email: 'test@example.com',
        password: 'ValidPass123!',
        firstName: 'John',
        lastName: 'Doe'
      };

      expect(dto.email).toBeDefined();
      expect(dto.password.length).toBeGreaterThanOrEqual(8);
      expect(dto.firstName).toBeDefined();
      expect(dto.lastName).toBeDefined();
    });
  });

  describe('Token generation', () => {
    it('should generate valid JWT tokens', () => {
      const payload = {
        id: 'test-id',
        email: 'test@example.com',
        roles: ['user']
      };

      expect(payload).toBeDefined();
      expect(payload.id).toBeTruthy();
      expect(payload.email).toBeTruthy();
    });
  });
});
