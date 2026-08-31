import { IWhatsAppProvider } from '../interfaces/IWhatsAppProvider';

export class MetaProvider implements IWhatsAppProvider {
  private apiUrl: string;
  private accessToken: string;
  private phoneNumberId: string;

  constructor() {
    this.apiUrl = process.env.META_WHATSAPP_API_URL || 'https://graph.facebook.com/v17.0';
    this.accessToken = process.env.META_WHATSAPP_ACCESS_TOKEN || '';
    this.phoneNumberId = process.env.META_WHATSAPP_PHONE_NUMBER_ID || '';
  }

  async sendMessage(to: string, body: string): Promise<boolean> {
    if (!this.accessToken || !this.phoneNumberId) {
      console.warn('MetaProvider: Missing configuration credentials.');
      return false;
    }

    try {
      const response = await fetch(`${this.apiUrl}/${this.phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: to,
          type: 'text',
          text: {
            preview_url: false,
            body: body
          }
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        console.error('MetaProvider API Error:', data);
        return false;
      }

      return true;
    } catch (error) {
      console.error('MetaProvider Exception:', error);
      return false;
    }
  }

  async sendTemplateMessage(to: string, templateName: string, languageCode: string = 'en_US', components: any[] = []): Promise<boolean> {
    if (!this.accessToken || !this.phoneNumberId) {
      return false;
    }

    try {
      const response = await fetch(`${this.apiUrl}/${this.phoneNumberId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to,
          type: 'template',
          template: {
            name: templateName,
            language: {
              code: languageCode
            },
            components: components
          }
        })
      });

      const data = await response.json();
      return response.ok;
    } catch (error) {
      console.error('MetaProvider Template Error:', error);
      return false;
    }
  }
}
