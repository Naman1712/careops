'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Zap, UserPlus, CalendarCheck, Clock, FileText, Package, MessageSquare, Check, Bell,
    Activity, Mail, Phone, Webhook
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface AutomationEvent {
    id: string;
    type: string;
    message: string;
    timestamp: string;
}

interface AutomationRule {
    id: string;
    trigger: string;
    action: string;
    enabled: boolean;
}

const RULE_ICONS: Record<string, typeof UserPlus> = {
    new_contact: UserPlus,
    booking_created: CalendarCheck,
    before_booking: Clock,
    form_pending: FileText,
    inventory_low: Package,
    staff_reply: MessageSquare,
};

const RULE_DESCRIPTIONS: Record<string, string> = {
    new_contact: 'When a new contact submits the public form or is created',
    booking_created: 'When a booking is created via public page or staff',
    before_booking: 'Automatically sent 1 hour before the appointment',
    form_pending: 'When a linked form has not been completed within 24 hours',
    inventory_low: 'When item quantity drops below the configured threshold',
    staff_reply: 'Manual reply pauses automated messages for that contact',
};

export default function AutomationPage() {
    const { isOwner } = useAuth();
    const [events, setEvents] = useState<AutomationEvent[]>([]);
    const [rules, setRules] = useState<AutomationRule[]>([]);
    const [integrationStats, setIntegrationStats] = useState<{
        email: { provider: string; connected: boolean; totalSent: number; totalFailed: number };
        sms: { provider: string; connected: boolean; totalSent: number; totalFailed: number };
        webhook: { endpoint: string; connected: boolean; totalReceived: number };
    } | null>(null);

    const loadData = useCallback(async () => {
        try {
            const [automationRes, integrationsRes] = await Promise.all([
                fetch('/api/automation'),
                fetch('/api/integrations'),
            ]);

            if (automationRes.ok) {
                const data = await automationRes.json();
                setRules(data.rules);
                setEvents(data.events);
            }

            if (integrationsRes.ok) {
                const data = await integrationsRes.json();
                setIntegrationStats(data.integrations);
            }
        } catch {
            // Handle error
        }
    }, []);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 15000);
        return () => clearInterval(interval);
    }, [loadData]);

    const toggleRule = async (id: string, enabled: boolean) => {
        await fetch('/api/automation', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ruleId: id, enabled: !enabled }),
        });
        loadData();
    };

    const getEventIcon = (type: string) => {
        if (type.includes('welcome')) return UserPlus;
        if (type.includes('booking') || type.includes('confirmation')) return CalendarCheck;
        if (type.includes('reminder')) return Clock;
        if (type.includes('form')) return FileText;
        if (type.includes('inventory') || type.includes('stock')) return Package;
        if (type.includes('workspace')) return Zap;
        if (type.includes('automation') || type.includes('paused')) return MessageSquare;
        return Bell;
    };

    const formatTime = (ts: string) => {
        const d = new Date(ts);
        const diff = Date.now() - d.getTime();
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="flex flex-col gap-6">
            <Header title="Automation" />
            <div className="px-6 pb-6 space-y-6">

                <Tabs defaultValue="rules">
                    <TabsList>
                        <TabsTrigger value="rules" className="gap-1"><Zap className="h-3 w-3" /> Rules ({rules.length})</TabsTrigger>
                        <TabsTrigger value="events" className="gap-1"><Activity className="h-3 w-3" /> Event Log ({events.length})</TabsTrigger>
                        <TabsTrigger value="integrations" className="gap-1"><Webhook className="h-3 w-3" /> Integrations</TabsTrigger>
                    </TabsList>

                    {/* Rules Tab */}
                    <TabsContent value="rules" className="space-y-4 mt-4">
                        <div>
                            <h2 className="text-lg font-semibold flex items-center gap-2">
                                <Zap className="h-5 w-5 text-amber-500" /> Automation Rules
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Event-based rules that trigger automatically. {isOwner ? 'Toggle to enable or disable.' : 'Only owners can modify rules.'}
                            </p>
                        </div>
                        <div className="grid gap-3">
                            {rules.map(rule => {
                                const Icon = RULE_ICONS[rule.trigger] || Bell;
                                return (
                                    <Card key={rule.id} className={`transition-all ${!rule.enabled ? 'opacity-50' : ''}`}>
                                        <CardContent className="flex items-center justify-between p-4">
                                            <div className="flex items-center gap-4">
                                                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${rule.enabled ? 'bg-blue-100 text-blue-600' : 'bg-muted text-muted-foreground'}`}>
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm capitalize">{rule.trigger.replace(/_/g, ' ')}</p>
                                                    <p className="text-xs text-muted-foreground">→ {rule.action}</p>
                                                    <p className="text-[10px] text-muted-foreground mt-0.5 italic">{RULE_DESCRIPTIONS[rule.trigger] || ''}</p>
                                                </div>
                                            </div>
                                            {isOwner ? (
                                                <Button
                                                    variant={rule.enabled ? 'default' : 'outline'}
                                                    size="sm"
                                                    onClick={() => toggleRule(rule.id, rule.enabled)}
                                                    className={rule.enabled ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                                                >
                                                    {rule.enabled ? <><Check className="h-3 w-3 mr-1" />Active</> : 'Disabled'}
                                                </Button>
                                            ) : (
                                                <Badge variant={rule.enabled ? 'default' : 'outline'} className={rule.enabled ? 'bg-emerald-100 text-emerald-700 border-0' : ''}>
                                                    {rule.enabled ? 'Active' : 'Disabled'}
                                                </Badge>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </TabsContent>

                    {/* Events Tab */}
                    <TabsContent value="events" className="space-y-4 mt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold flex items-center gap-2">
                                    <Bell className="h-5 w-5 text-blue-500" /> Event Log
                                </h2>
                                <p className="text-sm text-muted-foreground">Real-time log of automation events executed by the system.</p>
                            </div>
                            <Badge variant="outline">{events.length} event{events.length !== 1 ? 's' : ''}</Badge>
                        </div>
                        {events.length > 0 ? (
                            <div className="grid gap-2">
                                {events.map(evt => {
                                    const Icon = getEventIcon(evt.type);
                                    return (
                                        <Card key={evt.id} className="hover:bg-muted/30 transition-colors">
                                            <CardContent className="flex items-center gap-4 p-3">
                                                <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                                    <Icon className="h-4 w-4 text-blue-600" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm">{evt.message}</p>
                                                    <p className="text-xs text-muted-foreground">{formatTime(evt.timestamp)}</p>
                                                </div>
                                                <Badge variant="outline" className="text-[10px] shrink-0 capitalize">{evt.type.replace(/_/g, ' ')}</Badge>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        ) : (
                            <Card><CardContent className="p-8 text-center text-muted-foreground">
                                <Activity className="h-12 w-12 mx-auto mb-3 opacity-20" />
                                <p className="font-medium">No automation events yet</p>
                                <p className="text-sm mt-1">Events will appear here as customers book appointments, submit contact forms, or submit forms.</p>
                            </CardContent></Card>
                        )}
                    </TabsContent>

                    {/* Integrations Tab */}
                    <TabsContent value="integrations" className="space-y-4 mt-4">
                        <div>
                            <h2 className="text-lg font-semibold flex items-center gap-2">
                                <Webhook className="h-5 w-5 text-purple-500" /> Integration Status
                            </h2>
                            <p className="text-sm text-muted-foreground">Connected services and their activity.</p>
                        </div>
                        <div className="grid gap-3">
                            <Card>
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                            <Mail className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium">Email (SendGrid)</p>
                                            <p className="text-xs text-muted-foreground">
                                                {integrationStats?.email.totalSent || 0} sent · {integrationStats?.email.totalFailed || 0} failed
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className="bg-green-100 text-green-700 border-0">Connected</Badge>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                                            <Phone className="h-5 w-5 text-purple-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium">SMS (Twilio)</p>
                                            <p className="text-xs text-muted-foreground">
                                                {integrationStats?.sms.totalSent || 0} sent · {integrationStats?.sms.totalFailed || 0} failed
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className="bg-green-100 text-green-700 border-0">Connected</Badge>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                                            <Webhook className="h-5 w-5 text-orange-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium">Webhooks</p>
                                            <p className="text-xs text-muted-foreground">
                                                Endpoint: <code className="text-[10px] bg-muted px-1 rounded">/api/webhooks</code> ·
                                                {integrationStats?.webhook.totalReceived || 0} received
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className="bg-green-100 text-green-700 border-0">Active</Badge>
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="bg-muted/30">
                            <CardHeader>
                                <CardTitle className="text-sm">Integration Architecture</CardTitle>
                            </CardHeader>
                            <CardContent className="text-xs text-muted-foreground space-y-2">
                                <p>All integrations are <strong>abstracted</strong> — switching providers requires no changes to core business logic.</p>
                                <p>Integrations <strong>fail gracefully</strong> — if email/SMS fails, the event is logged but core flows continue.</p>
                                <p>Webhooks allow <strong>external systems</strong> to push events into CareOps (e.g., payment gateways, calendar syncs).</p>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
