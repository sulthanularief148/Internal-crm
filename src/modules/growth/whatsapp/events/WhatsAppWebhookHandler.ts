import crypto from 'crypto';

export class WhatsAppWebhookHandler {
  private verifyToken: string;
  private appSecret: string;

  constructor() {
    this.verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN || 'webfarm_growth_token';
    this.appSecret = process.env.META_APP_SECRET || '';
  }

  /**
   * Verifies the Webhook subscription request from Meta
   */
  public verifySubscription(mode: string, token: string, challenge: string): string | null {
    if (mode === 'subscribe' && token === this.verifyToken) {
      return challenge;
    }
    return null;
  }

  /**
   * Validates the payload signature using the App Secret
   */
  public validateSignature(payload: string, signature: string): boolean {
    if (!this.appSecret) {
      console.warn('validateSignature bypassed: No APP_SECRET configured.');
      return true; // Bypass if not strictly configured for local testing
    }

    const expectedSignature = 'sha256=' + crypto.createHmac('sha256', this.appSecret).update(payload).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  }

  /**
   * Processes the incoming webhook payload from Meta
   */
  public async processEvent(payload: any) {
    if (payload.object !== 'whatsapp_business_account') {
      return;
    }

    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        if (change.value && change.value.messages) {
          await this.handleIncomingMessage(change.value.messages[0], change.value.contacts?.[0]);
        }
        if (change.value && change.value.statuses) {
          await this.handleStatusUpdate(change.value.statuses[0]);
        }
      }
    }
  }

  private async handleIncomingMessage(message: any, contact: any) {
    // Here we would hook into the AI responder engine or database
  }

  private async handleStatusUpdate(status: any) {
    // Here we would update the Campaign/Sequence analytics database
  }
}
