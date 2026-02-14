/**
 * CareOps Server-Side Data Store
 * 
 * In-memory database for the prototype. In production, this would be PostgreSQL via Supabase.
 * This module acts as a singleton store that persists across API requests.
 */

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'new' | 'active' | 'archived';
  lastContact: string;
  createdAt: string;
  source: 'contact_form' | 'booking' | 'manual';
}

export interface BookingRecord {
  id: string;
  client: string;
  clientEmail?: string;
  clientPhone?: string;
  service: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'no-show' | 'cancelled';
  location: string;
  createdBy?: string;
  price: number;
  paymentStatus: 'paid' | 'unpaid';
  createdAt: string;
}

export interface Message {
  id: string;
  contactId: string;
  contactName: string;
  contactEmail: string;
  direction: 'inbound' | 'outbound';
  channel: 'email' | 'sms' | 'system';
  content: string;
  subject?: string;
  status: 'sent' | 'delivered' | 'read' | 'failed' | 'unread';
  createdAt: string;
  automationGenerated?: boolean;
}

export interface FormTemplate {
  id: string;
  title: string;
  type: string;
  linkedTo: string;
  submissions: number;
  pending: number;
  overdue: number;
  status: 'active' | 'draft';
  createdAt: string;
}

export interface FormSubmission {
  id: string;
  formId: string;
  formTitle: string;
  contactId: string;
  contactName: string;
  contactEmail: string;
  bookingId?: string;
  status: 'pending' | 'completed' | 'overdue';
  submittedAt?: string;
  sentAt: string;
  dueAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  threshold: number;
  status: 'critical' | 'low' | 'ok';
  lastUpdated: string;
}

export interface AutomationEvent {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface AutomationRule {
  id: string;
  trigger: string;
  action: string;
  enabled: boolean;
}

export interface IntegrationLog {
  id: string;
  service: 'email' | 'sms' | 'webhook';
  action: string;
  status: 'success' | 'failed';
  recipient?: string;
  message: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface WorkspaceConfig {
  businessName: string;
  contactEmail: string;
  address: string;
  timezone: string;
  integrations: { email: boolean; sms: boolean };
  isActive: boolean;
  activatedAt?: string;
}

// ── Singleton Store ──────────────────────────────────────
class DataStore {
  contacts: Contact[] = [
    { id: 'c1', name: 'Alice Smith', email: 'alice@example.com', phone: '+1 234 567 890', status: 'active', lastContact: new Date(Date.now() - 7200000).toISOString(), createdAt: new Date(Date.now() - 86400000 * 5).toISOString(), source: 'contact_form' },
    { id: 'c2', name: 'Bob Jones', email: 'bob@example.com', phone: '+1 234 567 891', status: 'active', lastContact: new Date(Date.now() - 86400000).toISOString(), createdAt: new Date(Date.now() - 86400000 * 10).toISOString(), source: 'booking' },
    { id: 'c3', name: 'Charlie Brown', email: 'charlie@example.com', phone: '+1 234 567 892', status: 'new', lastContact: new Date(Date.now() - 86400000 * 3).toISOString(), createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), source: 'contact_form' },
    { id: 'c4', name: 'Diana Prince', email: 'diana@example.com', phone: '+1 234 567 893', status: 'active', lastContact: new Date(Date.now() - 18000000).toISOString(), createdAt: new Date(Date.now() - 86400000 * 7).toISOString(), source: 'booking' },
    { id: 'c5', name: 'John Doe', email: 'john@example.com', phone: '+1 234 567 894', status: 'new', lastContact: new Date().toISOString(), createdAt: new Date().toISOString(), source: 'contact_form' },
    { id: 'c6', name: 'Eva Green', email: 'eva@example.com', phone: '+1 234 567 895', status: 'archived', lastContact: new Date(Date.now() - 86400000 * 14).toISOString(), createdAt: new Date(Date.now() - 86400000 * 30).toISOString(), source: 'manual' },
  ];

  bookings: BookingRecord[] = [
    { id: 'b1', client: 'Alice Smith', clientEmail: 'alice@example.com', service: 'Haircut & Style', date: 'Feb 14, 2026', time: '09:00 AM', status: 'confirmed', location: 'Main Studio', price: 50, paymentStatus: 'paid', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'b2', client: 'Bob Jones', clientEmail: 'bob@example.com', service: 'Beard Trim', date: 'Feb 14, 2026', time: '10:30 AM', status: 'confirmed', location: 'Main Studio', price: 20, paymentStatus: 'paid', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 'b3', client: 'Charlie Brown', clientEmail: 'charlie@example.com', service: 'Hair Coloring', date: 'Feb 14, 2026', time: '01:00 PM', status: 'pending', location: 'Main Studio', price: 80, paymentStatus: 'unpaid', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 'b4', client: 'Diana Prince', clientEmail: 'diana@example.com', service: 'Manicure', date: 'Feb 14, 2026', time: '03:30 PM', status: 'pending', location: 'Room 2', price: 30, paymentStatus: 'unpaid', createdAt: new Date(Date.now() - 43200000).toISOString() },
    { id: 'b5', client: 'John Doe', clientEmail: 'john@example.com', service: 'Full Grooming', date: 'Feb 15, 2026', time: '10:00 AM', status: 'pending', location: 'Main Studio', price: 60, paymentStatus: 'unpaid', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 'b6', client: 'Eva Green', clientEmail: 'eva@example.com', service: 'Hair Treatment', date: 'Feb 15, 2026', time: '02:00 PM', status: 'confirmed', location: 'Room 2', price: 40, paymentStatus: 'unpaid', createdAt: new Date(Date.now() - 7200000).toISOString() },
  ];

  messages: Message[] = [
    { id: 'msg1', contactId: 'c5', contactName: 'John Doe', contactEmail: 'john@example.com', direction: 'inbound', channel: 'email', content: 'Hi, I would like to book an appointment for a haircut. Do you have availability this week?', status: 'unread', createdAt: new Date(Date.now() - 300000).toISOString() },
    { id: 'msg2', contactId: 'c1', contactName: 'Alice Smith', contactEmail: 'alice@example.com', direction: 'inbound', channel: 'sms', content: 'Is it possible to reschedule my appointment to next Monday?', status: 'unread', createdAt: new Date(Date.now() - 600000).toISOString() },
    { id: 'msg3', contactId: 'c2', contactName: 'Bob Jones', contactEmail: 'bob@example.com', direction: 'inbound', channel: 'email', content: 'Thanks for the great service!', status: 'read', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 'msg_sys1', contactId: 'c5', contactName: 'John Doe', contactEmail: 'john@example.com', direction: 'outbound', channel: 'system', content: 'Welcome! Thanks for reaching out to us. We\'ll get back to you shortly.', status: 'delivered', createdAt: new Date(Date.now() - 290000).toISOString(), automationGenerated: true },
    { id: 'msg4', contactId: 'c4', contactName: 'Diana Prince', contactEmail: 'diana@example.com', direction: 'outbound', channel: 'email', content: 'Your booking for Manicure on Feb 14 at 3:30 PM has been confirmed. Please complete the intake forms sent to your email.', status: 'delivered', createdAt: new Date(Date.now() - 43200000).toISOString(), automationGenerated: true },
    { id: 'msg5', contactId: 'c3', contactName: 'Charlie Brown', contactEmail: 'charlie@example.com', direction: 'inbound', channel: 'sms', content: 'Do you have availability for next Tuesday?', status: 'unread', createdAt: new Date(Date.now() - 7200000).toISOString() },
  ];

  forms: FormTemplate[] = [
    { id: 'f1', title: 'Client Intake Form', type: 'Intake', linkedTo: 'All Bookings', submissions: 24, pending: 3, overdue: 1, status: 'active', createdAt: new Date(Date.now() - 86400000 * 30).toISOString() },
    { id: 'f2', title: 'Service Agreement', type: 'Agreement', linkedTo: 'All Bookings', submissions: 18, pending: 1, overdue: 0, status: 'active', createdAt: new Date(Date.now() - 86400000 * 30).toISOString() },
    { id: 'f3', title: 'Health & Safety Questionnaire', type: 'Health', linkedTo: 'Hair Coloring', submissions: 22, pending: 5, overdue: 2, status: 'active', createdAt: new Date(Date.now() - 86400000 * 20).toISOString() },
    { id: 'f4', title: 'Feedback Survey', type: 'Survey', linkedTo: 'All Bookings', submissions: 15, pending: 0, overdue: 0, status: 'active', createdAt: new Date(Date.now() - 86400000 * 15).toISOString() },
    { id: 'f5', title: 'Consultation Notes', type: 'Internal', linkedTo: 'Full Grooming', submissions: 10, pending: 2, overdue: 0, status: 'draft', createdAt: new Date(Date.now() - 86400000 * 10).toISOString() },
  ];

  formSubmissions: FormSubmission[] = [
    { id: 'fs1', formId: 'f1', formTitle: 'Client Intake Form', contactId: 'c4', contactName: 'Diana Prince', contactEmail: 'diana@example.com', bookingId: 'b4', status: 'overdue', sentAt: new Date(Date.now() - 86400000 * 3).toISOString(), dueAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 'fs2', formId: 'f1', formTitle: 'Client Intake Form', contactId: 'c5', contactName: 'John Doe', contactEmail: 'john@example.com', bookingId: 'b5', status: 'pending', sentAt: new Date(Date.now() - 3600000).toISOString(), dueAt: new Date(Date.now() + 86400000).toISOString() },
    { id: 'fs3', formId: 'f2', formTitle: 'Service Agreement', contactId: 'c5', contactName: 'John Doe', contactEmail: 'john@example.com', bookingId: 'b5', status: 'pending', sentAt: new Date(Date.now() - 3600000).toISOString(), dueAt: new Date(Date.now() + 86400000).toISOString() },
    { id: 'fs4', formId: 'f3', formTitle: 'Health & Safety Questionnaire', contactId: 'c3', contactName: 'Charlie Brown', contactEmail: 'charlie@example.com', bookingId: 'b3', status: 'pending', sentAt: new Date(Date.now() - 86400000).toISOString(), dueAt: new Date(Date.now() + 43200000).toISOString() },
  ];

  inventory: InventoryItem[] = [
    { id: 'inv1', name: 'Professional Shampoo (500ml)', sku: 'SHP-500', quantity: 2, threshold: 5, status: 'critical', lastUpdated: new Date().toISOString() },
    { id: 'inv2', name: 'Conditioner (500ml)', sku: 'CND-500', quantity: 4, threshold: 5, status: 'low', lastUpdated: new Date().toISOString() },
    { id: 'inv3', name: 'Hair Color - Black', sku: 'HC-BLK', quantity: 15, threshold: 5, status: 'ok', lastUpdated: new Date().toISOString() },
    { id: 'inv4', name: 'Hair Color - Brown', sku: 'HC-BRN', quantity: 12, threshold: 5, status: 'ok', lastUpdated: new Date().toISOString() },
    { id: 'inv5', name: 'Styling Gel (250ml)', sku: 'GEL-250', quantity: 8, threshold: 3, status: 'ok', lastUpdated: new Date().toISOString() },
    { id: 'inv6', name: 'Disposable Gloves (Box)', sku: 'GLV-BOX', quantity: 3, threshold: 5, status: 'low', lastUpdated: new Date().toISOString() },
    { id: 'inv7', name: 'Nail Polish - Red', sku: 'NP-RED', quantity: 20, threshold: 5, status: 'ok', lastUpdated: new Date().toISOString() },
  ];

  automationEvents: AutomationEvent[] = [];

  automationRules: AutomationRule[] = [
    { id: 'r1', trigger: 'new_contact', action: 'Send welcome message via Email/SMS', enabled: true },
    { id: 'r2', trigger: 'booking_created', action: 'Send confirmation to customer', enabled: true },
    { id: 'r3', trigger: 'before_booking', action: 'Send reminder to customer (1h before)', enabled: true },
    { id: 'r4', trigger: 'form_pending', action: 'Send form reminder after 24h', enabled: true },
    { id: 'r5', trigger: 'inventory_low', action: 'Alert owner + dashboard notification', enabled: true },
    { id: 'r6', trigger: 'staff_reply', action: 'Pause automation for conversation', enabled: true },
  ];

  integrationLogs: IntegrationLog[] = [];

  workspace: WorkspaceConfig = {
    businessName: 'Luxe Salon & Spa',
    contactEmail: 'hello@luxesalon.com',
    address: '123 Main Street, Suite 100',
    timezone: 'Asia/Kolkata (IST)',
    integrations: { email: true, sms: true },
    isActive: true,
    activatedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  };

  conversationAutomationPaused: Record<string, boolean> = {};
}

// Singleton instance
const globalForDb = globalThis as unknown as { dataStore: DataStore };

if (!globalForDb.dataStore) {
  globalForDb.dataStore = new DataStore();
}

export const db = globalForDb.dataStore;
