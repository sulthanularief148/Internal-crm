export interface WhatsAppTemplate {
  name: string;
  language: string;
  category: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
  components: any[];
}

export class TemplateManager {
  private templates: Map<string, WhatsAppTemplate> = new Map();

  constructor() {
    this.initializeDefaultTemplates();
  }

  private initializeDefaultTemplates() {
    this.registerTemplate({
      name: 'lead_follow_up_v1',
      language: 'en_US',
      category: 'MARKETING',
      components: [
        {
          type: 'HEADER',
          format: 'TEXT',
          text: 'Exclusive Audit Complete'
        },
        {
          type: 'BODY',
          text: 'Hi {{1}}, your Website Intelligence audit for {{2}} is ready. The report uncovered key growth opportunities.'
        }
      ]
    });

    this.registerTemplate({
      name: 'meeting_reminder',
      language: 'en_US',
      category: 'UTILITY',
      components: [
        {
          type: 'BODY',
          text: 'Hi {{1}}, a quick reminder for our strategy call regarding {{2}} today at {{3}}.'
        }
      ]
    });
  }

  public registerTemplate(template: WhatsAppTemplate) {
    this.templates.set(template.name, template);
  }

  public getTemplate(name: string): WhatsAppTemplate | undefined {
    return this.templates.get(name);
  }

  public formatTemplateVariables(templateName: string, variables: Record<string, string>): any[] {
    const template = this.getTemplate(templateName);
    if (!template) throw new Error(`Template ${templateName} not found`);

    const bodyComponent = template.components.find(c => c.type === 'BODY');
    if (!bodyComponent) return [];

    const matches = bodyComponent.text.match(/\{\{(\d+)\}\}/g) || [];
    const indices = matches.map((m: string) => parseInt(m.replace(/[{}]/g, '')));
    
    const parameters = indices.map((index: number) => {
      const value = variables[index.toString()] || 'Unknown';
      return {
        type: 'text',
        text: value
      };
    });

    return [
      {
        type: 'body',
        parameters: parameters
      }
    ];
  }
}
