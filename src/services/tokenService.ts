import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { RefreshToken } from '../entities/RefreshToken';

export interface TokenPayload {
  id: string;
  email: string;
  roles: string[];
}

export class TokenService {
  private static readonly ACCESS_TOKEN_SECRET = process.env.JWT_SECRET || 'secret';
  private static readonly REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret';
  private static readonly ACCESS_TOKEN_EXPIRY = process.env.JWT_EXPIRATION || '15m';
  private static readonly REFRESH_TOKEN_EXPIRY = process.env.JWT_REFRESH_EXPIRATION || '7d';

  static generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload as any, this.ACCESS_TOKEN_SECRET as any, {
      expiresIn: this.ACCESS_TOKEN_EXPIRY as any
    } as any);
  }

  static generateRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload as any, this.REFRESH_TOKEN_SECRET as any, {
      expiresIn: this.REFRESH_TOKEN_EXPIRY as any
    } as any);
  }

  static verifyAccessToken(token: string): TokenPayload | null {
    try {
      return jwt.verify(token, this.ACCESS_TOKEN_SECRET) as TokenPayload;
    } catch {
      return null;
    }
  }

  static verifyRefreshToken(token: string): TokenPayload | null {
    try {
      return jwt.verify(token, this.REFRESH_TOKEN_SECRET) as TokenPayload;
    } catch {
      return null;
    }
  }

  static async saveRefreshToken(userId: string, token: string): Promise<RefreshToken> {
    const refreshTokenRepository = AppDataSource.getRepository(RefreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const refreshToken = refreshTokenRepository.create({
      userId,
      token,
      expiresAt
    });

    return refreshTokenRepository.save(refreshToken);
  }

  static async revokeRefreshToken(token: string): Promise<void> {
    const refreshTokenRepository = AppDataSource.getRepository(RefreshToken);
    await refreshTokenRepository.update(
      { token },
      { revokedAt: new Date() }
    );
  }

  static async getRefreshToken(token: string): Promise<RefreshToken | null> {
    const refreshTokenRepository = AppDataSource.getRepository(RefreshToken);
    return refreshTokenRepository.findOne({
      where: { token },
      relations: ['user']
    });
  }
}
