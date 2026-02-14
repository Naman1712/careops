/**
 * Webhooks API
 * POST /api/webhooks — Receive external webhook events
 * 
 * Supports:
 * - Incoming messages from email/SMS providers
 * - Payment status updates
 * - Calendar sync events
 * - Custom integrations
 */

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { automationEngine } from '@/lib/automation-engine';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, payload, source } = body;

    // Log webhook receipt
    db.integrationLogs.push({
      id: `wh_${Date.now()}`,
      service: 'webhook',
      action: 'receive',
      status: 'success',
      message: `Webhook received: ${type} from ${source || 'unknown'}`,
      timestamp: new Date().toISOString(),
      metadata: { type, source, payload },
    });

    // Process based on webhook type
    switch (type) {
      case 'incoming_message': {
        const { contactEmail, contactName, content, channel } = payload;
        const contact = db.contacts.find(c => c.email === contactEmail);

        db.messages.push({
          id: `msg_wh_${Date.now()}`,
          contactId: contact?.id || `unknown_${contactEmail}`,
          contactName: contactName || 'Unknown',
          contactEmail: contactEmail || '',
          direction: 'inbound',
          channel: channel || 'email',
          content: content || '',
          status: 'unread',
          createdAt: new Date().toISOString(),
        });

        return NextResponse.json({ processed: true, action: 'message_created' });
      }

      case 'payment_update': {
        const { bookingId, status } = payload;
        const booking = db.bookings.find(b => b.id === bookingId);
        if (booking) {
          booking.paymentStatus = status;
        }
        return NextResponse.json({ processed: true, action: 'payment_updated' });
      }

      case 'calendar_sync': {
        // Handle calendar sync events (Google Calendar, etc.)
        return NextResponse.json({ processed: true, action: 'calendar_synced' });
      }

      case 'custom': {
        // Handle custom webhook events
        await automationEngine.processEvent({
          trigger: payload.trigger || 'workspace_activated',
          data: payload.data || {},
        });
        return NextResponse.json({ processed: true, action: 'custom_event_processed' });
      }

      default:
        return NextResponse.json({ processed: false, error: `Unknown webhook type: ${type}` }, { status: 400 });
    }
  } catch (error) {
    console.error('Webhook error:', error);

    db.integrationLogs.push({
      id: `wh_err_${Date.now()}`,
      service: 'webhook',
      action: 'receive',
      status: 'failed',
      message: `Webhook processing failed: ${error instanceof Error ? error.message : 'unknown'}`,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}

/**
 * GET /api/webhooks — Get webhook integration info and logs
 */
export async function GET() {
  const webhookLogs = db.integrationLogs
    .filter(l => l.service === 'webhook')
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return NextResponse.json({
    endpoint: '/api/webhooks',
    supportedTypes: ['incoming_message', 'payment_update', 'calendar_sync', 'custom'],
    logs: webhookLogs,
    totalReceived: webhookLogs.length,
  });
}
