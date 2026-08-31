import { IWhatsAppProvider } from '../interfaces/IWhatsAppProvider';
export class WhatsAppDeliveryEngine {
  constructor(private provider: IWhatsAppProvider) {}
  async execute(to: string, body: string) { return this.provider.sendMessage(to, body); }
}
