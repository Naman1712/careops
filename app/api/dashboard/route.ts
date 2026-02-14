/**
 * Dashboard API
 * GET /api/dashboard — Get aggregated dashboard stats
 */

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const now = new Date();
  const today = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Booking stats
  const todaysBookings = db.bookings.filter(b => b.date === today);
  const pendingBookings = db.bookings.filter(b => b.status === 'pending');
  const confirmedBookings = db.bookings.filter(b => b.status === 'confirmed');
  const completedBookings = db.bookings.filter(b => b.status === 'completed');
  const noShowBookings = db.bookings.filter(b => b.status === 'no-show');
  const totalRevenue = db.bookings
    .filter(b => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + (b.price || 0), 0);

  // Contact stats
  const newLeads = db.contacts.filter(c => c.status === 'new').length;

  // Message stats
  const unreadMessages = db.messages.filter(m => m.direction === 'inbound' && m.status === 'unread').length;
  const recentMessages = [...db.messages]
    .filter(m => m.direction === 'inbound')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // Form stats
  const pendingForms = db.formSubmissions.filter(s => s.status === 'pending').length;
  const overdueForms = db.formSubmissions.filter(s => s.status === 'overdue').length;

  // Inventory stats
  const lowStockItems = db.inventory.filter(
    i => i.quantity <= i.threshold
  ).length;
  const criticalItems = db.inventory.filter(
    i => i.quantity <= i.threshold * 0.4
  ).length;

  // Build alerts
  const alerts: Array<{
    id: string;
    type: 'critical' | 'warning' | 'info';
    title: string;
    message: string;
    actionLink: string;
    actionLabel: string;
  }> = [];

  if (criticalItems > 0) {
    const critItems = db.inventory.filter(i => i.quantity <= i.threshold * 0.4);
    alerts.push({
      id: 'a_inv',
      type: 'critical',
      title: 'Critical Inventory',
      message: `${critItems.map(i => i.name).join(', ')} ${criticalItems === 1 ? 'is' : 'are'} critically low.`,
      actionLink: '/inventory',
      actionLabel: 'Restock',
    });
  } else if (lowStockItems > 0) {
    alerts.push({
      id: 'a_inv',
      type: 'warning',
      title: 'Low Inventory',
      message: `${lowStockItems} item(s) below reorder threshold.`,
      actionLink: '/inventory',
      actionLabel: 'Restock',
    });
  }

  if (pendingBookings.length > 0) {
    alerts.push({
      id: 'a_book',
      type: 'warning',
      title: 'Unconfirmed Bookings',
      message: `${pendingBookings.length} booking(s) pending confirmation.`,
      actionLink: '/bookings',
      actionLabel: 'Review',
    });
  }

  if (overdueForms > 0) {
    alerts.push({
      id: 'a_form',
      type: 'warning',
      title: 'Overdue Forms',
      message: `${overdueForms} form(s) are overdue. Follow up with clients.`,
      actionLink: '/forms',
      actionLabel: 'Follow Up',
    });
  }

  if (unreadMessages > 0) {
    alerts.push({
      id: 'a_msg',
      type: 'info',
      title: 'Unanswered Messages',
      message: `${unreadMessages} unanswered message(s) in inbox.`,
      actionLink: '/inbox',
      actionLabel: 'Reply',
    });
  }

  // Today's schedule
  const schedule = (todaysBookings.length > 0 ? todaysBookings : db.bookings.slice(0, 4)).map(b => ({
    id: b.id,
    time: b.time,
    client: b.client,
    service: b.service,
    status: b.status,
    location: b.location,
  }));

  return NextResponse.json({
    stats: {
      todayBookings: todaysBookings.length || db.bookings.length,
      upcomingBookings: confirmedBookings.length + pendingBookings.length,
      completedBookings: completedBookings.length,
      noShowBookings: noShowBookings.length,
      newLeads,
      pendingForms,
      overdueForms,
      revenue: totalRevenue,
      unreadMessages,
      lowStockItems,
    },
    alerts,
    schedule,
    recentMessages: recentMessages.map(m => ({
      id: m.id,
      from: m.contactName,
      preview: m.content.substring(0, 100),
      time: m.createdAt,
      source: m.channel === 'sms' ? 'SMS' : m.channel === 'email' ? 'Email' : 'Form',
    })),
  });
}
