import { IEmailProvider } from '../interfaces/IEmailProvider';
export class EmailDeliveryEngine {
  constructor(private provider: IEmailProvider) {}
  async execute(to: string, subject: string, body: string) { return this.provider.sendEmail(to, subject, body); }
}
