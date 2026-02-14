/**
 * Forms API
 * GET  /api/forms — List all form templates and submissions
 * POST /api/forms — Create a new form template
 * PATCH /api/forms — Send reminder for pending form
 */

import { NextResponse } from 'next/server';
import { db, type FormTemplate } from '@/lib/db';
import { automationEngine } from '@/lib/automation-engine';

export async function GET() {
  const forms = db.forms;
  const submissions = db.formSubmissions;

  // Calculate real stats
  forms.forEach(f => {
    const subs = submissions.filter(s => s.formId === f.id);
    f.pending = subs.filter(s => s.status === 'pending').length;
    f.overdue = subs.filter(s => s.status === 'overdue').length;
  });

  const totalPending = submissions.filter(s => s.status === 'pending').length;
  const totalOverdue = submissions.filter(s => s.status === 'overdue').length;
  const totalCompleted = submissions.filter(s => s.status === 'completed').length;

  return NextResponse.json({
    forms,
    submissions,
    stats: { totalPending, totalOverdue, totalCompleted },
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, type, linkedTo } = body;

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const form: FormTemplate = {
      id: `f_${Date.now()}`,
      title,
      type: type || 'Intake',
      linkedTo: linkedTo || 'All Bookings',
      submissions: 0,
      pending: 0,
      overdue: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    db.forms.unshift(form);

    // Log automation event
    await automationEngine.processEvent({
      trigger: 'form_created',
      data: { title, linkedTo: form.linkedTo },
    });

    return NextResponse.json({ form }, { status: 201 });
  } catch (error) {
    console.error('Error creating form:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { formId, action, submissionId } = body;

    if (action === 'remind') {
      const form = db.forms.find(f => f.id === formId);
      if (!form) {
        return NextResponse.json({ error: 'Form not found' }, { status: 404 });
      }

      // Get pending submissions for this form
      const pendingSubs = db.formSubmissions.filter(s => s.formId === formId && s.status === 'pending');
      const events = [];

      for (const sub of pendingSubs) {
        const contact = db.contacts.find(c => c.id === sub.contactId);
        await automationEngine.processEvent({
          trigger: 'form_pending',
          data: {
            formTitle: form.title,
            contactName: sub.contactName,
            contactEmail: sub.contactEmail,
            contactPhone: contact?.phone,
          },
        });
        events.push(`Reminder sent to ${sub.contactName}`);
      }

      return NextResponse.json({ success: true, remindersSent: events.length, events });
    }

    if (action === 'complete' && submissionId) {
      const sub = db.formSubmissions.find(s => s.id === submissionId);
      if (sub) {
        sub.status = 'completed';
        sub.submittedAt = new Date().toISOString();
        const form = db.forms.find(f => f.id === sub.formId);
        if (form) form.submissions += 1;
      }
      return NextResponse.json({ success: true, submission: sub });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error updating form:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
