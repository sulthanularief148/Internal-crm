import { IEmailProvider } from '../interfaces/IEmailProvider';
import nodemailer from 'nodemailer';

export class SmtpProvider implements IEmailProvider {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    if (process.env.SMTP_HOST) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    }
  }

  async sendEmail(to: string, subject: string, body: string): Promise<boolean> {
    if (!this.transporter) {
      console.warn('SMTP credentials missing. Running in mock mode.');
      return true;
    }

    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_FROM || '"GrowthOS" <noreply@growthos.com>',
        to,
        subject,
        html: body.replace(/\n/g, '<br/>'),
      });
      return true;
    } catch (error) {
      console.error('SMTP Exception:', error);
      return false;
    }
  }
}
