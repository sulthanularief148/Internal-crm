export interface IWhatsAppProvider {
  sendMessage(to: string, body: string, templateId?: string): Promise<boolean>;
}
