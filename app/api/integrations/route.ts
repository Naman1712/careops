/**
 * Integrations API
 * GET /api/integrations — Get integration status and logs
 */

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { emailService } from '@/lib/integrations/email';
import { smsService } from '@/lib/integrations/sms';

export async function GET() {
  const emailStatus = emailService.getStatus();
  const smsStatus = smsService.getStatus();

  const recentLogs = [...db.integrationLogs]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 50);

  return NextResponse.json({
    integrations: {
      email: {
        ...emailStatus,
        enabled: db.workspace.integrations.email,
      },
      sms: {
        ...smsStatus,
        enabled: db.workspace.integrations.sms,
      },
      webhook: {
        endpoint: '/api/webhooks',
        connected: true,
        totalReceived: db.integrationLogs.filter(l => l.service === 'webhook').length,
      },
    },
    logs: recentLogs,
    totalLogs: db.integrationLogs.length,
  });
}
