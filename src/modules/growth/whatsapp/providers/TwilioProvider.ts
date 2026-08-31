import { IWhatsAppProvider } from '../interfaces/IWhatsAppProvider';

export class TwilioProvider implements IWhatsAppProvider {
  private accountSid: string;
  private authToken: string;
  private fromNumber: string;

  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID || '';
    this.authToken = process.env.TWILIO_AUTH_TOKEN || '';
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || '';
  }

  async sendMessage(to: string, body: string): Promise<boolean> {
    if (!this.accountSid || !this.authToken) {
      console.warn('Twilio credentials missing. Running in mock mode.');
      return true;
    }

    try {
      const url = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;
      const auth = Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64');
      
      const params = new URLSearchParams();
      params.append('To', `whatsapp:${to}`);
      params.append('From', `whatsapp:${this.fromNumber}`);
      params.append('Body', body);

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
      });

      if (!res.ok) {
        const errorData = await res.text();
        console.error('Twilio Error:', errorData);
        return false;
      }
      return true;
    } catch (error) {
      console.error('Twilio Exception:', error);
      return false;
    }
  }
}
