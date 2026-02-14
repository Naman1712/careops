/**
 * Messages API (Unified Inbox)
 * GET  /api/messages — List all messages (grouped by contact)
 * POST /api/messages — Send a message (triggers automation pause)
 */

import { NextResponse } from 'next/server';
import { db, type Message } from '@/lib/db';
import { automationEngine } from '@/lib/automation-engine';

interface Thread {
  id: string;
  contactId: string;
  contactName: string;
  contactEmail: string;
  lastMessagePreview: string;
  lastMessageTime: string;
  channel: 'email' | 'sms' | 'system';
  unreadCount: number;
  isAutomationPaused: boolean;
  messages: Message[];
}

export async function GET() {
  // Group messages by contact
  const contactMap = new Map<string, Message[]>();

  for (const msg of db.messages) {
    const key = msg.contactId || msg.contactEmail;
    if (!contactMap.has(key)) {
      contactMap.set(key, []);
    }
    contactMap.get(key)!.push(msg);
  }

  const threads: Thread[] = [];

  for (const [contactId, messages] of Array.from(contactMap.entries())) {
    const sorted = messages.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const lastMsg = sorted[sorted.length - 1];
    const unread = sorted.filter(m => m.direction === 'inbound' && (m.status === 'unread' || m.status === 'sent')).length;

    threads.push({
      id: contactId,
      contactId,
      contactName: lastMsg.contactName,
      contactEmail: lastMsg.contactEmail,
      lastMessagePreview: lastMsg.content.substring(0, 100),
      lastMessageTime: lastMsg.createdAt,
      channel: lastMsg.channel,
      unreadCount: unread,
      isAutomationPaused: !!db.conversationAutomationPaused[contactId],
      messages: sorted,
    });
  }

  // Sort threads by last message time
  threads.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime());

  return NextResponse.json({ threads, totalUnread: threads.reduce((s, t) => s + t.unreadCount, 0) });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { contactId, contactName, contactEmail, content, channel } = body;

    if (!contactId || !content) {
      return NextResponse.json({ error: 'contactId and content are required' }, { status: 400 });
    }

    const message: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      contactId,
      contactName: contactName || 'Unknown',
      contactEmail: contactEmail || '',
      direction: 'outbound',
      channel: channel || 'email',
      content,
      status: 'sent',
      createdAt: new Date().toISOString(),
    };

    db.messages.push(message);

    // Mark all inbound messages from this contact as read
    db.messages
      .filter(m => m.contactId === contactId && m.direction === 'inbound')
      .forEach(m => { m.status = 'read'; });

    // Trigger automation: Staff reply → pause automation
    await automationEngine.processEvent({
      trigger: 'staff_reply',
      data: { contactId, contactName: contactName || 'customer' },
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
