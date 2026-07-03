import nodemailer, { Transporter } from 'nodemailer';

export class EmailService {
  private static transporter: Transporter;

  static getTransporter(): Transporter {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_PORT === '465',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD
        }
      });
    }
    return this.transporter;
  }

  static async sendVerificationEmail(email: string, token: string): Promise<void> {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
    
    await this.getTransporter().sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: 'Verify your email address',
      html: `
        <h2>Email Verification</h2>
        <p>Please click the link below to verify your email address:</p>
        <a href="${verificationUrl}">Verify Email</a>
        <p>Or copy this link: ${verificationUrl}</p>
        <p>This link expires in 24 hours.</p>
      `
    });
  }

  static async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
    
    await this.getTransporter().sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: 'Reset your password',
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested a password reset. Click the link below to set a new password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>Or copy this link: ${resetUrl}</p>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    });
  }

  static async send2FACode(email: string, code: string): Promise<void> {
    await this.getTransporter().sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: '2FA Code',
      html: `
        <h2>Two-Factor Authentication</h2>
        <p>Your 2FA code is:</p>
        <h1>${code}</h1>
        <p>This code expires in 5 minutes.</p>
      `
    });
  }

  static async sendWelcomeEmail(email: string, firstName: string): Promise<void> {
    await this.getTransporter().sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject: 'Welcome to our platform!',
      html: `
        <h2>Welcome, ${firstName}!</h2>
        <p>Thank you for signing up. Your account has been created successfully.</p>
        <p>You can now log in to your account.</p>
      `
    });
  }
}
