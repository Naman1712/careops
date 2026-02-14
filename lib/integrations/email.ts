/**
 * CareOps Email Integration Service
 * 
 * Abstracted email provider (SendGrid / Resend / etc.)
 * In production, this would connect to a real email API.
 * For the prototype, it logs all emails and simulates delivery.
 */

import { db } from '@/lib/db';

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
  from?: string;
  replyTo?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

class EmailService {
  private provider: string = 'SendGrid';
  private isConnected: boolean = true;

  /**
   * Send an email to a recipient
   * In production: calls SendGrid/Resend API
   * In prototype: simulates delivery and logs
   */
  async send(payload: EmailPayload): Promise<EmailResult> {
    const messageId = `email_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      if (!this.isConnected) {
        throw new Error('Email service not connected');
      }

      // Simulate network delay (50-200ms)
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 150));

      // Log the integration event
      db.integrationLogs.push({
        id: messageId,
        service: 'email',
        action: 'send',
        status: 'success',
        recipient: payload.to,
        message: `Email sent: "${payload.subject}" to ${payload.to}`,
        timestamp: new Date().toISOString(),
        metadata: {
          subject: payload.subject,
          bodyPreview: payload.body.substring(0, 100),
          provider: this.provider,
        },
      });

      console.log(`[EMAIL] ✓ Sent to ${payload.to}: "${payload.subject}"`);

      return { success: true, messageId };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      // Log failure
      db.integrationLogs.push({
        id: messageId,
        service: 'email',
        action: 'send',
        status: 'failed',
        recipient: payload.to,
        message: `Email failed: ${errorMsg}`,
        timestamp: new Date().toISOString(),
        metadata: { error: errorMsg, provider: this.provider },
      });

      console.error(`[EMAIL] ✗ Failed to send to ${payload.to}: ${errorMsg}`);

      return { success: false, error: errorMsg };
    }
  }

  /**
   * Send a booking confirmation email
   */
  async sendBookingConfirmation(email: string, clientName: string, service: string, date: string, time: string, location: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: `Booking Confirmed - ${service} on ${date}`,
      body: `Hi ${clientName},\n\nYour appointment has been confirmed!\n\nService: ${service}\nDate: ${date}\nTime: ${time}\nLocation: ${location}\n\nWe look forward to seeing you!\n\n— Luxe Salon & Spa`,
    });
  }

  /**
   * Send a welcome message to new contact
   */
  async sendWelcomeMessage(email: string, name: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: `Welcome to Luxe Salon & Spa!`,
      body: `Hi ${name},\n\nThanks for reaching out! We've received your message and will get back to you shortly.\n\nIn the meantime, feel free to book an appointment directly.\n\n— Luxe Salon & Spa`,
    });
  }

  /**
   * Send booking reminder
   */
  async sendBookingReminder(email: string, clientName: string, service: string, date: string, time: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: `Reminder: ${service} appointment in 1 hour`,
      body: `Hi ${clientName},\n\nThis is a friendly reminder about your upcoming appointment:\n\nService: ${service}\nDate: ${date}\nTime: ${time}\n\nPlease arrive 5 minutes early.\n\n— Luxe Salon & Spa`,
    });
  }

  /**
   * Send form reminder
   */
  async sendFormReminder(email: string, clientName: string, formTitle: string): Promise<EmailResult> {
    return this.send({
      to: email,
      subject: `Action Required: Please complete "${formTitle}"`,
      body: `Hi ${clientName},\n\nWe noticed you haven't completed the "${formTitle}" yet. Please complete it at your earliest convenience to ensure your appointment goes smoothly.\n\n— Luxe Salon & Spa`,
    });
  }

  /**
   * Send inventory alert to owner
   */
  async sendInventoryAlert(ownerEmail: string, itemName: string, currentQty: number, threshold: number): Promise<EmailResult> {
    return this.send({
      to: ownerEmail,
      subject: `⚠️ Low Stock Alert: ${itemName}`,
      body: `Low stock alert!\n\nItem: ${itemName}\nCurrent Quantity: ${currentQty}\nThreshold: ${threshold}\n\nPlease restock as soon as possible.\n\n— CareOps System`,
    });
  }

  getStatus() {
    return {
      provider: this.provider,
      connected: this.isConnected,
      totalSent: db.integrationLogs.filter(l => l.service === 'email' && l.status === 'success').length,
      totalFailed: db.integrationLogs.filter(l => l.service === 'email' && l.status === 'failed').length,
    };
  }
}

// Singleton
const globalForEmail = globalThis as unknown as { emailService: EmailService };
if (!globalForEmail.emailService) {
  globalForEmail.emailService = new EmailService();
}
export const emailService = globalForEmail.emailService;
