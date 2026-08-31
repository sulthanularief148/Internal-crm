export class ContactDiscoveryEngine {
  public normalize(rawContacts: any): any[] {
    if (!rawContacts || !Array.isArray(rawContacts)) return [];
    return rawContacts.map(contact => ({
      firstName: contact.firstName || '',
      lastName: contact.lastName || '',
      jobTitle: contact.jobTitle || null,
      department: contact.department || null,
      email: contact.email || null,
      phone: contact.phone || null,
      linkedinUrl: contact.linkedinUrl || null,
      isDecisionMaker: contact.isDecisionMaker || false
    }));
  }
}
