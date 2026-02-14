/**
 * CareOps SMS Integration Service
 * 
 * Abstracted SMS provider (Twilio / etc.)
 * In production, this would connect to the Twilio API.
 * For the prototype, it logs all SMS and simulates delivery.
 */

import { db } from '@/lib/db';

export interface SmsPayload {
  to: string;
  body: string;
  from?: string;
}

export interface SmsResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

class SmsService {
  private provider: string = 'Twilio';
  private isConnected: boolean = true;

  /**
   * Send an SMS to a recipient
   * In production: calls Twilio API
   * In prototype: simulates delivery and logs
   */
  async send(payload: SmsPayload): Promise<SmsResult> {
    const messageId = `sms_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      if (!this.isConnected) {
        throw new Error('SMS service not connected');
      }

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));

      // Log the integration event
      db.integrationLogs.push({
        id: messageId,
        service: 'sms',
        action: 'send',
        status: 'success',
        recipient: payload.to,
        message: `SMS sent to ${payload.to}: "${payload.body.substring(0, 50)}..."`,
        timestamp: new Date().toISOString(),
        metadata: {
          bodyPreview: payload.body.substring(0, 100),
          provider: this.provider,
        },
      });

      console.log(`[SMS] ✓ Sent to ${payload.to}: "${payload.body.substring(0, 50)}..."`);

      return { success: true, messageId };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      db.integrationLogs.push({
        id: messageId,
        service: 'sms',
        action: 'send',
        status: 'failed',
        recipient: payload.to,
        message: `SMS failed: ${errorMsg}`,
        timestamp: new Date().toISOString(),
        metadata: { error: errorMsg, provider: this.provider },
      });

      console.error(`[SMS] ✗ Failed to send to ${payload.to}: ${errorMsg}`);

      return { success: false, error: errorMsg };
    }
  }

  /**
   * Send a booking confirmation SMS
   */
  async sendBookingConfirmation(phone: string, clientName: string, service: string, date: string, time: string): Promise<SmsResult> {
    return this.send({
      to: phone,
      body: `Hi ${clientName}! Your ${service} appointment is confirmed for ${date} at ${time}. See you there! — Luxe Salon & Spa`,
    });
  }

  /**
   * Send a welcome SMS
   */
  async sendWelcomeMessage(phone: string, name: string): Promise<SmsResult> {
    return this.send({
      to: phone,
      body: `Hi ${name}! Thanks for contacting Luxe Salon & Spa. We'll get back to you shortly. To book directly, visit our booking page.`,
    });
  }

  /**
   * Send booking reminder
   */
  async sendBookingReminder(phone: string, clientName: string, service: string, time: string): Promise<SmsResult> {
    return this.send({
      to: phone,
      body: `Reminder: ${clientName}, your ${service} appointment is in 1 hour (${time}). Please arrive 5 min early. — Luxe Salon & Spa`,
    });
  }

  /**
   * Send form reminder
   */
  async sendFormReminder(phone: string, clientName: string, formTitle: string): Promise<SmsResult> {
    return this.send({
      to: phone,
      body: `Hi ${clientName}, please complete your "${formTitle}" form before your appointment. — Luxe Salon & Spa`,
    });
  }

  getStatus() {
    return {
      provider: this.provider,
      connected: this.isConnected,
      totalSent: db.integrationLogs.filter(l => l.service === 'sms' && l.status === 'success').length,
      totalFailed: db.integrationLogs.filter(l => l.service === 'sms' && l.status === 'failed').length,
    };
  }
}

// Singleton
const globalForSms = globalThis as unknown as { smsService: SmsService };
if (!globalForSms.smsService) {
  globalForSms.smsService = new SmsService();
}
export const smsService = globalForSms.smsService;
