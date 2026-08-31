import { IEmailProvider } from '../interfaces/IEmailProvider';
export class ResendProvider implements IEmailProvider {
  async sendEmail(to: string, subject: string, body: string) { return true; }
}
