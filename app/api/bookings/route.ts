/**
 * Bookings API
 * GET  /api/bookings — List all bookings
 * POST /api/bookings — Create a new booking (triggers automation)
 * PATCH /api/bookings — Update booking status
 */

import { NextResponse } from 'next/server';
import { db, type BookingRecord, type Contact } from '@/lib/db';
import { automationEngine } from '@/lib/automation-engine';

export async function GET() {
  const bookings = [...db.bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json({ bookings, total: bookings.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { client, clientEmail, clientPhone, service, date, time, location, price } = body;

    if (!client || !service || !date || !time) {
      return NextResponse.json({ error: 'Client, service, date, and time are required' }, { status: 400 });
    }

    const booking: BookingRecord = {
      id: `b_${Date.now()}`,
      client,
      clientEmail: clientEmail || '',
      clientPhone: clientPhone || '',
      service,
      date,
      time,
      status: 'pending',
      location: location || 'Main Studio',
      price: price || 0,
      paymentStatus: 'unpaid',
      createdAt: new Date().toISOString(),
    };

    db.bookings.unshift(booking);

    // Auto-create contact if not exists
    let contact = db.contacts.find(c => c.email === clientEmail && clientEmail);
    if (!contact && clientEmail) {
      const newContact: Contact = {
        id: `c_${Date.now()}`,
        name: client,
        email: clientEmail,
        phone: clientPhone || '',
        status: 'new',
        lastContact: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        source: 'booking',
      };
      db.contacts.unshift(newContact);
      contact = newContact;
    }

    // Trigger automation: Booking created → confirmation + forms + reminder
    await automationEngine.processEvent({
      trigger: 'booking_created',
      data: {
        bookingId: booking.id,
        contactId: contact?.id,
        clientName: client,
        clientEmail: clientEmail,
        clientPhone: clientPhone,
        service,
        date,
        time,
        location: location || 'Main Studio',
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { bookingId, status, paymentStatus } = body;

    const booking = db.bookings.find(b => b.id === bookingId);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (status) {
      booking.status = status;
      // Trigger automation for status change
      await automationEngine.processEvent({
        trigger: 'booking_status_changed',
        data: {
          bookingId: booking.id,
          clientName: booking.client,
          service: booking.service,
          newStatus: status,
          previousStatus: booking.status,
        },
      });
    }

    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
