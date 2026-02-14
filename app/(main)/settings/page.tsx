'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building, Mail, Globe, Save, Users, Plus, Phone, Trash2, Check, Activity, Webhook, Shield, ExternalLink } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

interface StaffMember {
    id: string;
    email: string;
    name: string;
    permissions: string[];
    status: string;
}

interface IntegrationLog {
    id: string;
    service: string;
    action: string;
    status: string;
    recipient?: string;
    message: string;
    timestamp: string;
}

export default function SettingsPage() {
    const { isOwner } = useAuth();
    const [saved, setSaved] = useState(false);
    const [workspace, setWorkspace] = useState({
        businessName: 'Luxe Salon & Spa',
        contactEmail: 'hello@luxesalon.com',
        address: '123 Main Street, Suite 100',
        timezone: 'Asia/Kolkata (IST)',
    });
    const [integrations, setIntegrations] = useState({ email: true, sms: true });
    const [staff, setStaff] = useState<StaffMember[]>([
        { id: 's1', email: 'jane@luxesalon.com', name: 'Jane (Staff)', permissions: ['inbox', 'bookings', 'forms'], status: 'active' },
    ]);
    const [newStaffEmail, setNewStaffEmail] = useState('');
    const [integrationLogs, setIntegrationLogs] = useState<IntegrationLog[]>([]);

    const loadIntegrations = useCallback(async () => {
        try {
            const res = await fetch('/api/integrations');
            if (res.ok) {
                const data = await res.json();
                setIntegrationLogs(data.logs);
            }
        } catch {
            // Handle silently
        }
    }, []);

    useEffect(() => {
        const stored = localStorage.getItem('careops_workspace');
        if (stored) {
            try {
                const config = JSON.parse(stored);
                if (config.workspace) {
                    setWorkspace(w => ({
                        ...w,
                        businessName: config.workspace.businessName || w.businessName,
                        contactEmail: config.workspace.contactEmail || w.contactEmail,
                        address: config.workspace.address || w.address,
                        timezone: config.workspace.timezone || w.timezone,
                    }));
                }
                if (config.integrations) setIntegrations(config.integrations);
                if (config.staff && config.staff.length > 0) {
                    setStaff(config.staff.map((s: { email: string; permissions: string[] }, i: number) => ({
                        id: `s_${i}`,
                        email: s.email,
                        name: s.email.split('@')[0],
                        permissions: s.permissions,
                        status: 'invited',
                    })));
                }
            } catch { /* ignore */ }
        }
        loadIntegrations();
    }, [loadIntegrations]);

    const handleSave = () => {
        const config = {
            workspace,
            integrations,
            staff: staff.map(s => ({ email: s.email, permissions: s.permissions })),
            activatedAt: new Date().toISOString(),
            isActive: true,
        };
        localStorage.setItem('careops_workspace', JSON.stringify(config));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const addStaff = () => {
        if (!newStaffEmail) return;
        setStaff(prev => [...prev, {
            id: `s_${Date.now()}`,
            email: newStaffEmail,
            name: newStaffEmail.split('@')[0],
            permissions: ['inbox', 'bookings'],
            status: 'invited',
        }]);
        setNewStaffEmail('');
    };

    const removeStaff = (id: string) => {
        setStaff(prev => prev.filter(s => s.id !== id));
    };

    const togglePermission = (staffId: string, perm: string) => {
        setStaff(prev => prev.map(s => {
            if (s.id !== staffId) return s;
            return {
                ...s,
                permissions: s.permissions.includes(perm)
                    ? s.permissions.filter(p => p !== perm)
                    : [...s.permissions, perm],
            };
        }));
    };

    if (!isOwner) {
        return (
            <div className="flex flex-col gap-6">
                <Header title="Settings" />
                <div className="px-6 pb-6">
                    <Card><CardContent className="p-8 text-center text-muted-foreground">
                        <Shield className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p className="font-medium">Access Restricted</p>
                        <p className="text-sm mt-1">Only business owners can modify workspace settings.</p>
                    </CardContent></Card>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            <Header title="Settings" />
            <div className="px-6 pb-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Workspace Settings</h2>
                        <p className="text-sm text-muted-foreground">Configure your CareOps workspace</p>
                    </div>
                    <Button onClick={handleSave} className={saved ? 'bg-emerald-600 hover:bg-emerald-700' : ''}>
                        {saved ? <><Check className="mr-2 h-4 w-4" />Saved!</> : <><Save className="mr-2 h-4 w-4" />Save All Changes</>}
                    </Button>
                </div>

                <Tabs defaultValue="business">
                    <TabsList>
                        <TabsTrigger value="business"><Building className="mr-1 h-3 w-3" /> Business</TabsTrigger>
                        <TabsTrigger value="integrations"><Globe className="mr-1 h-3 w-3" /> Integrations</TabsTrigger>
                        <TabsTrigger value="staff"><Users className="mr-1 h-3 w-3" /> Staff</TabsTrigger>
                        <TabsTrigger value="logs"><Activity className="mr-1 h-3 w-3" /> Activity Log</TabsTrigger>
                    </TabsList>

                    {/* Business Info */}
                    <TabsContent value="business" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Building className="h-5 w-5" /> Business Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Business Name</Label>
                                        <Input id="name" value={workspace.businessName} onChange={e => setWorkspace(w => ({ ...w, businessName: e.target.value }))} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Contact Email</Label>
                                        <Input id="email" value={workspace.contactEmail} onChange={e => setWorkspace(w => ({ ...w, contactEmail: e.target.value }))} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="address">Address</Label>
                                        <Input id="address" value={workspace.address} onChange={e => setWorkspace(w => ({ ...w, address: e.target.value }))} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="timezone">Timezone</Label>
                                        <Input id="timezone" value={workspace.timezone} onChange={e => setWorkspace(w => ({ ...w, timezone: e.target.value }))} />
                                    </div>
                                </div>
                                <div className="pt-4 border-t">
                                    <p className="text-sm text-muted-foreground">Public Pages:</p>
                                    <div className="flex gap-3 mt-2">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href="/contact"><ExternalLink className="mr-1 h-3 w-3" /> Contact Form</Link>
                                        </Button>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href="/book"><ExternalLink className="mr-1 h-3 w-3" /> Booking Page</Link>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Integrations */}
                    <TabsContent value="integrations" className="mt-4 space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> Connected Services</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setIntegrations(i => ({ ...i, email: !i.email }))}>
                                    <div className="flex items-center gap-3">
                                        <Mail className={`h-5 w-5 ${integrations.email ? 'text-blue-500' : 'text-muted-foreground'}`} />
                                        <div>
                                            <p className="font-medium">Email (SendGrid)</p>
                                            <p className="text-xs text-muted-foreground">Send confirmations, reminders, and form links via email</p>
                                        </div>
                                    </div>
                                    <Badge variant={integrations.email ? 'default' : 'outline'} className={integrations.email ? 'bg-green-100 text-green-700 border-0' : ''}>
                                        {integrations.email ? 'Connected' : 'Disconnected'}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setIntegrations(i => ({ ...i, sms: !i.sms }))}>
                                    <div className="flex items-center gap-3">
                                        <Phone className={`h-5 w-5 ${integrations.sms ? 'text-purple-500' : 'text-muted-foreground'}`} />
                                        <div>
                                            <p className="font-medium">SMS (Twilio)</p>
                                            <p className="text-xs text-muted-foreground">Booking reminders, confirmations, and quick updates</p>
                                        </div>
                                    </div>
                                    <Badge variant={integrations.sms ? 'default' : 'outline'} className={integrations.sms ? 'bg-green-100 text-green-700 border-0' : ''}>
                                        {integrations.sms ? 'Connected' : 'Disconnected'}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between p-4 border rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <Webhook className="h-5 w-5 text-orange-500" />
                                        <div>
                                            <p className="font-medium">Webhooks</p>
                                            <p className="text-xs text-muted-foreground">Receive events from external services at <code className="bg-muted px-1 rounded text-[10px]">/api/webhooks</code></p>
                                        </div>
                                    </div>
                                    <Badge className="bg-green-100 text-green-700 border-0">Active</Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Staff */}
                    <TabsContent value="staff" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Staff Management</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {staff.map(member => (
                                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                                                {member.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{member.email}</p>
                                                <div className="flex gap-1 mt-1">
                                                    {['inbox', 'bookings', 'forms', 'inventory'].map(p => (
                                                        <Badge key={p} variant={member.permissions.includes(p) ? 'default' : 'outline'}
                                                            className="text-[10px] cursor-pointer capitalize"
                                                            onClick={() => togglePermission(member.id, p)}
                                                        >{p}</Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="text-[10px] capitalize">{member.status}</Badge>
                                            <Button variant="ghost" size="sm" onClick={() => removeStaff(member.id)} className="text-red-500 hover:text-red-700">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                <div className="flex gap-2">
                                    <Input placeholder="staff@example.com" value={newStaffEmail} onChange={e => setNewStaffEmail(e.target.value)} className="flex-1" />
                                    <Button variant="outline" onClick={addStaff} disabled={!newStaffEmail}>
                                        <Plus className="mr-1 h-4 w-4" />Invite
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Activity Log */}
                    <TabsContent value="logs" className="mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" /> Integration Activity Log</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {integrationLogs.length === 0 && (
                                    <div className="text-center py-8 text-sm text-muted-foreground">
                                        No integration activity yet. Events will appear here as the system sends emails, SMS, and processes webhooks.
                                    </div>
                                )}
                                {integrationLogs.slice(0, 20).map(log => (
                                    <div key={log.id} className="flex items-center justify-between p-2 border rounded text-sm">
                                        <div className="flex items-center gap-2">
                                            {log.service === 'email' ? <Mail className="h-3 w-3 text-blue-500" /> :
                                                log.service === 'sms' ? <Phone className="h-3 w-3 text-purple-500" /> :
                                                    <Webhook className="h-3 w-3 text-orange-500" />}
                                            <span className="text-xs">{log.message}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}</span>
                                            <Badge variant={log.status === 'success' ? 'outline' : 'destructive'} className="text-[10px]">{log.status}</Badge>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
