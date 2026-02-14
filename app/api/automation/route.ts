/**
 * Automation API
 * GET  /api/automation — Get rules and event log
 * POST /api/automation — Trigger an automation event manually
 * PATCH /api/automation — Toggle a rule on/off
 */

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { automationEngine, type AutomationTrigger } from '@/lib/automation-engine';

export async function GET() {
  const events = automationEngine.getEvents();
  const rules = automationEngine.getRules();

  return NextResponse.json({
    rules,
    events,
    totalEvents: events.length,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { trigger, data } = body;

    if (!trigger) {
      return NextResponse.json({ error: 'Trigger is required' }, { status: 400 });
    }

    const events = await automationEngine.processEvent({
      trigger: trigger as AutomationTrigger,
      data: data || {},
    });

    return NextResponse.json({ events, count: events.length }, { status: 201 });
  } catch (error) {
    console.error('Error processing automation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { ruleId, enabled } = body;

    const rule = db.automationRules.find(r => r.id === ruleId);
    if (!rule) {
      return NextResponse.json({ error: 'Rule not found' }, { status: 404 });
    }

    rule.enabled = enabled;

    return NextResponse.json({ rule });
  } catch (error) {
    console.error('Error updating rule:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
