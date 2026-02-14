/**
 * Contacts API
 * GET  /api/contacts — List all contacts
 * POST /api/contacts — Create a new contact (triggers automation)
 */

import { NextResponse } from 'next/server';
import { db, type Contact } from '@/lib/db';
import { automationEngine } from '@/lib/automation-engine';

export async function GET() {
  const contacts = [...db.contacts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json({ contacts, total: contacts.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, message, source } = body;

    if (!name || (!email && !phone)) {
      return NextResponse.json({ error: 'Name and at least email or phone required' }, { status: 400 });
    }

    // Check for duplicate
    const existing = db.contacts.find(c => c.email === email && email);
    if (existing) {
      // Update existing contact
      existing.lastContact = new Date().toISOString();
      existing.status = 'active';

      // Still create the message
      if (message) {
        db.messages.push({
          id: `msg_${Date.now()}`,
          contactId: existing.id,
          contactName: name,
          contactEmail: email || '',
          direction: 'inbound',
          channel: 'email',
          content: message || `New inquiry from ${name}`,
          status: 'unread',
          createdAt: new Date().toISOString(),
        });
      }

      return NextResponse.json({ contact: existing, isNew: false });
    }

    // Create new contact
    const contact: Contact = {
      id: `c_${Date.now()}`,
      name,
      email: email || '',
      phone: phone || '',
      status: 'new',
      lastContact: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      source: source || 'contact_form',
    };

    db.contacts.unshift(contact);

    // Create inbound message
    if (message) {
      db.messages.push({
        id: `msg_${Date.now()}`,
        contactId: contact.id,
        contactName: name,
        contactEmail: email || '',
        direction: 'inbound',
        channel: 'email',
        content: message,
        status: 'unread',
        createdAt: new Date().toISOString(),
      });
    }

    // Trigger automation: New contact → welcome message
    await automationEngine.processEvent({
      trigger: 'new_contact',
      data: { contactId: contact.id, name, email, phone },
    });

    return NextResponse.json({ contact, isNew: true }, { status: 201 });
  } catch (error) {
    console.error('Error creating contact:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
