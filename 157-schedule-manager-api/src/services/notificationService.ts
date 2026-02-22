import { Invite } from '../models/types';

export class NotificationService {
  static async sendInvite(invite: Invite): Promise<void> {
    // In a real application, this would use nodemailer or an external service.
    // Here we mock it by logging to the console.
    console.log(`[Mock Email] To: ${invite.email}, Subject: Event Invitation`);
    console.log(`Body: You have been invited to event ID ${invite.event_id}. Status: ${invite.status}`);
    return Promise.resolve();
  }

  static async sendUpdate(invite: Invite, updateType: string): Promise<void> {
    console.log(`[Mock Email] To: ${invite.email}, Subject: Event Update - ${updateType}`);
    console.log(`Body: The event ID ${invite.event_id} has been updated.`);
    return Promise.resolve();
  }
}
