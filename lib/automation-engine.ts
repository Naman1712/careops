/**
 * CareOps Automation Engine
 * 
 * Event-based automation system. All rules are predictable and transparent.
 * No hidden logic, no magic conditions.
 * 
 * Required Rules:
 * 1. New contact → welcome message
 * 2. Booking created → confirmation
 * 3. Before booking → reminder
 * 4. Pending form → reminder
 * 5. Inventory below threshold → alert
 * 6. Staff reply → automation stops
 */

import { db, type AutomationEvent, type Message } from '@/lib/db';
import { emailService } from '@/lib/integrations/email';
import { smsService } from '@/lib/integrations/sms';

export type AutomationTrigger =
  | 'new_contact'
  | 'booking_created'
  | 'booking_status_changed'
  | 'before_booking'
  | 'form_pending'
  | 'inventory_low'
  | 'staff_reply'
  | 'form_created'
  | 'workspace_activated';

interface TriggerPayload {
  trigger: AutomationTrigger;
  data: Record<string, unknown>;
}

class AutomationEngine {

  /**
   * Process an automation trigger
   * This is the main entry point for all automation events
   */
  async processEvent(payload: TriggerPayload): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const rule = db.automationRules.find(r => r.trigger === payload.trigger);

    // If rule exists and is disabled, skip
    if (rule && !rule.enabled) {
      console.log(`[AUTOMATION] Rule "${payload.trigger}" is disabled, skipping.`);
      return events;
    }

    switch (payload.trigger) {
      case 'new_contact':
        events.push(...await this.handleNewContact(payload.data));
        break;
      case 'booking_created':
        events.push(...await this.handleBookingCreated(payload.data));
        break;
      case 'booking_status_changed':
        events.push(...await this.handleBookingStatusChanged(payload.data));
        break;
      case 'before_booking':
        events.push(...await this.handleBeforeBooking(payload.data));
        break;
      case 'form_pending':
        events.push(...await this.handleFormPending(payload.data));
        break;
      case 'inventory_low':
        events.push(...await this.handleInventoryLow(payload.data));
        break;
      case 'staff_reply':
        events.push(...await this.handleStaffReply(payload.data));
        break;
      case 'form_created':
        events.push(this.createEvent('form_created', `Form "${payload.data.title}" created and linked to ${payload.data.linkedTo}`));
        break;
      case 'workspace_activated':
        events.push(this.createEvent('workspace_activated', `Workspace "${payload.data.businessName}" activated successfully`));
        break;
    }

    // Store all events
    db.automationEvents.push(...events);

    return events;
  }

  /**
   * Rule 1: New Contact → Welcome Message
   */
  private async handleNewContact(data: Record<string, unknown>): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const name = data.name as string;
    const email = data.email as string;
    const phone = data.phone as string;
    const contactId = data.contactId as string;

    // Check if automation is paused for this contact
    if (contactId && db.conversationAutomationPaused[contactId]) {
      events.push(this.createEvent('automation_skipped', `Welcome message skipped for ${name} — automation is paused`));
      return events;
    }

    // Send welcome via email
    if (email && db.workspace.integrations.email) {
      const result = await emailService.sendWelcomeMessage(email, name);
      if (result.success) {
        events.push(this.createEvent('welcome_message', `Welcome email sent to ${email} (${name})`));
        // Create outbound message in inbox
        this.createSystemMessage(contactId || `c_${Date.now()}`, name, email, 'email',
          `Welcome! Thanks for reaching out to ${db.workspace.businessName}. We've received your message and will get back to you shortly.`);
      }
    }

    // Send welcome via SMS
    if (phone && db.workspace.integrations.sms) {
      const result = await smsService.sendWelcomeMessage(phone, name);
      if (result.success) {
        events.push(this.createEvent('welcome_sms', `Welcome SMS sent to ${phone} (${name})`));
      }
    }

    return events;
  }

  /**
   * Rule 2: Booking Created → Confirmation
   */
  private async handleBookingCreated(data: Record<string, unknown>): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const name = data.clientName as string;
    const email = data.clientEmail as string;
    const phone = data.clientPhone as string;
    const service = data.service as string;
    const date = data.date as string;
    const time = data.time as string;
    const location = data.location as string || 'Main Studio';
    const contactId = data.contactId as string;

    // Send confirmation email
    if (email && db.workspace.integrations.email) {
      const result = await emailService.sendBookingConfirmation(email, name, service, date, time, location);
      if (result.success) {
        events.push(this.createEvent('booking_confirmation', `Confirmation email sent to ${email} for ${service} on ${date} at ${time}`));
        this.createSystemMessage(contactId || `c_${Date.now()}`, name, email, 'email',
          `Your ${service} appointment is confirmed for ${date} at ${time} at ${location}. We look forward to seeing you!`);
      }
    }

    // Send confirmation SMS
    if (phone && db.workspace.integrations.sms) {
      const result = await smsService.sendBookingConfirmation(phone, name, service, date, time);
      if (result.success) {
        events.push(this.createEvent('booking_confirmation_sms', `Confirmation SMS sent to ${phone} for ${service}`));
      }
    }

    // Auto-send linked forms
    const linkedForms = db.forms.filter(f => f.status === 'active' && (f.linkedTo === 'All Bookings' || f.linkedTo === service));
    for (const form of linkedForms) {
      if (email && db.workspace.integrations.email) {
        await emailService.send({
          to: email,
          subject: `Please complete: ${form.title}`,
          body: `Hi ${name},\n\nPlease complete the "${form.title}" form before your ${service} appointment on ${date}.\n\n— ${db.workspace.businessName}`,
        });
      }
      // Create form submission record
      db.formSubmissions.push({
        id: `fs_${Date.now()}_${form.id}`,
        formId: form.id,
        formTitle: form.title,
        contactId: contactId || `c_${Date.now()}`,
        contactName: name,
        contactEmail: email || '',
        bookingId: data.bookingId as string,
        status: 'pending',
        sentAt: new Date().toISOString(),
        dueAt: new Date(Date.now() + 86400000).toISOString(), // 24h deadline
      });
      form.pending += 1;
      events.push(this.createEvent('form_sent', `${form.title} sent to ${email || phone} for ${service} booking`));
    }

    // Schedule reminder (log event — in production would use a job queue)
    events.push(this.createEvent('booking_reminder_scheduled', `Pre-booking reminder scheduled for ${name} — ${date} at ${time}`));

    return events;
  }

  /**
   * Booking status change handler
   */
  private async handleBookingStatusChanged(data: Record<string, unknown>): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const clientName = data.clientName as string;
    const newStatus = data.newStatus as string;
    const service = data.service as string;

    events.push(this.createEvent(`booking_${newStatus}`, `Booking for ${clientName} (${service}) marked as ${newStatus}`));

    return events;
  }

  /**
   * Rule 3: Before Booking → Reminder
   */
  private async handleBeforeBooking(data: Record<string, unknown>): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const name = data.clientName as string;
    const email = data.clientEmail as string;
    const phone = data.clientPhone as string;
    const service = data.service as string;
    const date = data.date as string;
    const time = data.time as string;

    if (email && db.workspace.integrations.email) {
      const result = await emailService.sendBookingReminder(email, name, service, date, time);
      if (result.success) {
        events.push(this.createEvent('booking_reminder', `Booking reminder sent to ${email} for ${service} on ${date}`));
      }
    }

    if (phone && db.workspace.integrations.sms) {
      const result = await smsService.sendBookingReminder(phone, name, service, time);
      if (result.success) {
        events.push(this.createEvent('booking_reminder_sms', `Booking reminder SMS sent to ${phone}`));
      }
    }

    return events;
  }

  /**
   * Rule 4: Pending Form → Reminder
   */
  private async handleFormPending(data: Record<string, unknown>): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const formTitle = data.formTitle as string;
    const email = data.contactEmail as string;
    const phone = data.contactPhone as string;
    const name = data.contactName as string;

    if (email && db.workspace.integrations.email) {
      const result = await emailService.sendFormReminder(email, name, formTitle);
      if (result.success) {
        events.push(this.createEvent('form_reminder', `Form reminder sent to ${email} for "${formTitle}"`));
      }
    }

    if (phone && db.workspace.integrations.sms) {
      const result = await smsService.sendFormReminder(phone, name, formTitle);
      if (result.success) {
        events.push(this.createEvent('form_reminder_sms', `Form reminder SMS sent to ${phone}`));
      }
    }

    return events;
  }

  /**
   * Rule 5: Inventory Below Threshold → Alert
   */
  private async handleInventoryLow(data: Record<string, unknown>): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const itemName = data.itemName as string;
    const currentQty = data.currentQty as number;
    const threshold = data.threshold as number;

    // Send alert to owner
    if (db.workspace.integrations.email) {
      await emailService.sendInventoryAlert(db.workspace.contactEmail, itemName, currentQty, threshold);
    }

    events.push(this.createEvent('inventory_alert', `Low stock alert: ${itemName} has ${currentQty} units (threshold: ${threshold})`));

    return events;
  }

  /**
   * Rule 6: Staff Reply → Pause Automation
   */
  private async handleStaffReply(data: Record<string, unknown>): Promise<AutomationEvent[]> {
    const events: AutomationEvent[] = [];
    const contactId = data.contactId as string;
    const contactName = data.contactName as string;

    // Pause automation for this contact's conversation
    db.conversationAutomationPaused[contactId] = true;

    events.push(this.createEvent('automation_paused', `Automation paused for conversation with ${contactName} — staff replied manually`));

    return events;
  }

  /**
   * Helper: Create an automation event
   */
  private createEvent(type: string, message: string): AutomationEvent {
    return {
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      message,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Helper: Create a system message in the inbox
   */
  private createSystemMessage(contactId: string, contactName: string, contactEmail: string, channel: 'email' | 'sms', content: string) {
    const msg: Message = {
      id: `msg_auto_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      contactId,
      contactName,
      contactEmail,
      direction: 'outbound',
      channel,
      content,
      status: 'delivered',
      createdAt: new Date().toISOString(),
      automationGenerated: true,
    };
    db.messages.push(msg);
  }

  /**
   * Get all automation events (sorted by newest first)
   */
  getEvents(): AutomationEvent[] {
    return [...db.automationEvents].sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  /**
   * Get automation rules with their current state
   */
  getRules() {
    return db.automationRules;
  }
}

// Singleton
const globalForEngine = globalThis as unknown as { automationEngine: AutomationEngine };
if (!globalForEngine.automationEngine) {
  globalForEngine.automationEngine = new AutomationEngine();
}
export const automationEngine = globalForEngine.automationEngine;
