import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { Role, RoleType } from '../entities/Role';
import { TwoFactorAuth } from '../entities/TwoFactorAuth';
import { TokenService, TokenPayload } from './tokenService';
import { EmailService } from './emailService';
import speakeasy from 'speakeasy';

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    roles: string[];
  };
}

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private roleRepository = AppDataSource.getRepository(Role);
  private twoFactorRepository = AppDataSource.getRepository(TwoFactorAuth);

  async register(dto: RegisterDto): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: { email: dto.email }
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const emailToken = uuidv4();

    const userRole = await this.roleRepository.findOne({
      where: { name: RoleType.USER }
    });

    const user = this.userRepository.create({
      email: dto.email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      emailVerificationToken: emailToken,
      roles: userRole ? [userRole] : []
    });

    const savedUser = await this.userRepository.save(user);

    try {
      await EmailService.sendVerificationEmail(dto.email, emailToken);
    } catch (error) {
      console.error('Error sending verification email:', error);
    }

    return savedUser;
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.userRepository.findOne({
      where: { email: dto.email },
      relations: ['roles']
    });

    if (!user || !user.password) {
      throw new Error('Invalid email or password');
    }

    const passwordValid = await bcrypt.compare(dto.password, user.password);
    if (!passwordValid) {
      throw new Error('Invalid email or password');
    }

    if (!user.emailVerified) {
      throw new Error('Please verify your email before logging in');
    }

    if (!user.isActive) {
      throw new Error('Your account has been deactivated');
    }

    const tokenPayload: TokenPayload = {
      id: user.id,
      email: user.email,
      roles: user.roles.map(r => r.name)
    };

    const accessToken = TokenService.generateAccessToken(tokenPayload);
    const refreshToken = TokenService.generateRefreshToken(tokenPayload);

    await TokenService.saveRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles.map(r => r.name)
      }
    };
  }

  async verifyEmail(token: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { emailVerificationToken: token }
    });

    if (!user) {
      throw new Error('Invalid or expired verification token');
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;

    return this.userRepository.save(user);
  }

  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new Error('User not found');
    }

    const resetToken = uuidv4();
    const resetExpires = new Date();
    resetExpires.setHours(resetExpires.getHours() + 1);

    user.passwordResetToken = resetToken;
    user.passwordResetExpires = resetExpires;

    await this.userRepository.save(user);
    await EmailService.sendPasswordResetEmail(email, resetToken);
  }

  async resetPassword(token: string, newPassword: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { passwordResetToken: token }
    });

    if (!user || !user.passwordResetExpires) {
      throw new Error('Invalid or expired reset token');
    }

    if (new Date() > user.passwordResetExpires) {
      throw new Error('Password reset token has expired');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    return this.userRepository.save(user);
  }

  async setup2FA(userId: string): Promise<{ secret: string; qrCode: string }> {
    const secret = speakeasy.generateSecret({
      name: `Auth System (${userId})`,
      issuer: 'Auth System'
    });

    const twoFA = this.twoFactorRepository.create({
      userId,
      secret: secret.base32,
      isEnabled: false
    });

    await this.twoFactorRepository.save(twoFA);

    return {
      secret: secret.base32,
      qrCode: secret.otpauth_url || ''
    };
  }

  async enable2FA(userId: string, token: string): Promise<string[]> {
    const twoFA = await this.twoFactorRepository.findOne({
      where: { userId }
    });

    if (!twoFA) {
      throw new Error('2FA not initialized');
    }

    const verified = speakeasy.totp.verify({
      secret: twoFA.secret,
      encoding: 'base32',
      token,
      window: parseInt(process.env.TOTP_WINDOW || '2')
    });

    if (!verified) {
      throw new Error('Invalid OTP token');
    }

    const backupCodes = Array.from({ length: 10 }, () => 
      Math.random().toString(36).substring(2, 8).toUpperCase()
    );

    twoFA.isEnabled = true;
    twoFA.enabledAt = new Date();
    twoFA.backupCodes = backupCodes;

    await this.twoFactorRepository.save(twoFA);

    return backupCodes;
  }

  async verify2FA(userId: string, token: string): Promise<boolean> {
    const twoFA = await this.twoFactorRepository.findOne({
      where: { userId }
    });

    if (!twoFA || !twoFA.isEnabled) {
      throw new Error('2FA not enabled');
    }

    const verified = speakeasy.totp.verify({
      secret: twoFA.secret,
      encoding: 'base32',
      token,
      window: parseInt(process.env.TOTP_WINDOW || '2')
    });

    return verified;
  }

  async loginWithOAuth(profile: any): Promise<AuthResponse> {
    let user = await this.userRepository.findOne({
      where: [
        { googleId: profile.id },
        { email: profile.email }
      ],
      relations: ['roles']
    });

    if (!user) {
      const userRole = await this.roleRepository.findOne({
        where: { name: RoleType.USER }
      });

      user = this.userRepository.create({
        email: profile.email,
        firstName: profile.name?.givenName || profile.displayName || 'User',
        lastName: profile.name?.familyName || '',
        profilePicture: profile.photos?.[0]?.value,
        googleId: profile.provider === 'google' ? profile.id : undefined,
        githubId: profile.provider === 'github' ? profile.id : undefined,
        emailVerified: true,
        roles: userRole ? [userRole] : []
      });

      user = await this.userRepository.save(user);
    }

    const tokenPayload: TokenPayload = {
      id: user.id,
      email: user.email,
      roles: user.roles.map(r => r.name)
    };

    const accessToken = TokenService.generateAccessToken(tokenPayload);
    const refreshToken = TokenService.generateRefreshToken(tokenPayload);

    await TokenService.saveRefreshToken(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles.map(r => r.name)
      }
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
    const payload = TokenService.verifyRefreshToken(refreshToken);
    if (!payload) {
      throw new Error('Invalid refresh token');
    }

    const storedToken = await TokenService.getRefreshToken(refreshToken);
    if (!storedToken || storedToken.isExpired() || storedToken.isRevoked()) {
      throw new Error('Refresh token is invalid or expired');
    }

    const accessToken = TokenService.generateAccessToken({
      id: payload.id,
      email: payload.email,
      roles: payload.roles
    });

    return { accessToken };
  }

  async logout(refreshToken: string): Promise<void> {
    await TokenService.revokeRefreshToken(refreshToken);
  }
}
