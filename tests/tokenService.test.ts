import { TokenService } from '../src/services/tokenService';

describe('TokenService', () => {
  const testPayload = {
    id: 'test-user-id',
    email: 'test@example.com',
    roles: ['user']
  };

  describe('Token generation and verification', () => {
    it('should generate access token', () => {
      const token = TokenService.generateAccessToken(testPayload);
      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
    });

    it('should generate refresh token', () => {
      const token = TokenService.generateRefreshToken(testPayload);
      expect(token).toBeTruthy();
      expect(typeof token).toBe('string');
    });

    it('should verify valid access token', () => {
      const token = TokenService.generateAccessToken(testPayload);
      const verified = TokenService.verifyAccessToken(token);

      expect(verified).not.toBeNull();
      expect(verified?.id).toBe(testPayload.id);
      expect(verified?.email).toBe(testPayload.email);
    });

    it('should return null for invalid access token', () => {
      const verified = TokenService.verifyAccessToken('invalid-token');
      expect(verified).toBeNull();
    });

    it('should verify valid refresh token', () => {
      const token = TokenService.generateRefreshToken(testPayload);
      const verified = TokenService.verifyRefreshToken(token);

      expect(verified).not.toBeNull();
      expect(verified?.id).toBe(testPayload.id);
    });

    it('should not verify access token with refresh secret', () => {
      const token = TokenService.generateAccessToken(testPayload);
      const verified = TokenService.verifyRefreshToken(token);

      expect(verified).toBeNull();
    });
  });
});
