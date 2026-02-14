'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Plus, CheckCircle, Clock, Send, Link2, AlertCircle, User } from 'lucide-react';
import { SERVICES } from '@/lib/mock-data';
import { formatDistanceToNow } from 'date-fns';

interface FormTemplate {
    id: string;
    title: string;
    type: string;
    linkedTo: string;
    submissions: number;
    pending: number;
    overdue: number;
    status: 'active' | 'draft';
}

interface FormSubmission {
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

export default function FormsPage() {
    const [forms, setForms] = useState<FormTemplate[]>([]);
    const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
    const [open, setOpen] = useState(false);
    const [newForm, setNewForm] = useState({ title: '', type: 'Intake', linkedTo: 'All Bookings' });
    const [stats, setStats] = useState({ totalPending: 0, totalOverdue: 0, totalCompleted: 0 });

    const loadForms = useCallback(async () => {
        try {
            const res = await fetch('/api/forms');
            if (res.ok) {
                const data = await res.json();
                setForms(data.forms);
                setSubmissions(data.submissions);
                setStats(data.stats);
            }
        } catch {
            // Handle error
        }
    }, []);

    useEffect(() => {
        loadForms();
    }, [loadForms]);

    const handleCreate = async () => {
        if (!newForm.title) return;

        await fetch('/api/forms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newForm),
        });

        setNewForm({ title: '', type: 'Intake', linkedTo: 'All Bookings' });
        setOpen(false);
        loadForms();
    };

    const sendReminder = async (formId: string) => {
        await fetch('/api/forms', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ formId, action: 'remind' }),
        });
        loadForms();
    };

    const markComplete = async (submissionId: string) => {
        await fetch('/api/forms', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ submissionId, action: 'complete' }),
        });
        loadForms();
    };

    return (
        <div className="flex flex-col gap-6">
            <Header title="Forms" />
            <div className="px-6 pb-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">Form Management</h2>
                        <p className="text-sm text-muted-foreground">
                            Forms auto-sent after bookings · {stats.totalPending} pending · {stats.totalOverdue} overdue · {stats.totalCompleted} completed
                        </p>
                    </div>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button><Plus className="mr-2 h-4 w-4" /> Create Form</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[480px]">
                            <DialogHeader>
                                <DialogTitle>Create Form Template</DialogTitle>
                                <DialogDescription>Forms are automatically sent to customers after booking.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label>Form Title *</Label>
                                    <Input placeholder="e.g. Consultation Intake" value={newForm.title} onChange={e => setNewForm(f => ({ ...f, title: e.target.value }))} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Form Type</Label>
                                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={newForm.type} onChange={e => setNewForm(f => ({ ...f, type: e.target.value }))}>
                                        <option value="Intake">Intake</option>
                                        <option value="Agreement">Agreement</option>
                                        <option value="Health">Health</option>
                                        <option value="Survey">Survey</option>
                                        <option value="Internal">Internal</option>
                                    </select>
                                </div>
                                <div className="grid gap-2">
                                    <Label>Linked to Booking Type</Label>
                                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        value={newForm.linkedTo} onChange={e => setNewForm(f => ({ ...f, linkedTo: e.target.value }))}>
                                        <option value="All Bookings">All Bookings</option>
                                        {SERVICES.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                                <Button onClick={handleCreate} disabled={!newForm.title}>Create</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                <Tabs defaultValue="templates">
                    <TabsList>
                        <TabsTrigger value="templates">Templates ({forms.length})</TabsTrigger>
                        <TabsTrigger value="submissions">
                            Submissions ({submissions.length})
                            {stats.totalOverdue > 0 && <Badge variant="destructive" className="ml-1 text-[10px] px-1">{stats.totalOverdue}</Badge>}
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="templates" className="space-y-4 mt-4">
                        {forms.map((form) => (
                            <Card key={form.id} className="hover:bg-muted/30 transition-colors">
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                                            <FileText className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">{form.title}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-xs text-muted-foreground">Type: {form.type}</span>
                                                <span className="text-xs text-muted-foreground">·</span>
                                                <span className="flex items-center gap-1 text-xs text-blue-600"><Link2 className="h-3 w-3" />{form.linkedTo}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-3 text-sm">
                                            <span className="flex items-center gap-1 text-green-600"><CheckCircle className="h-4 w-4" />{form.submissions}</span>
                                            {form.pending > 0 && (
                                                <span className="flex items-center gap-1 text-yellow-600"><Clock className="h-4 w-4" />{form.pending}</span>
                                            )}
                                            {form.overdue > 0 && (
                                                <span className="flex items-center gap-1 text-red-600 font-medium"><AlertCircle className="h-4 w-4" />{form.overdue}</span>
                                            )}
                                        </div>
                                        {form.pending > 0 && (
                                            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => sendReminder(form.id)}>
                                                <Send className="h-3 w-3 mr-1" /> Remind
                                            </Button>
                                        )}
                                        <Badge variant={form.status === 'active' ? 'outline' : 'secondary'} className="capitalize">
                                            {form.status}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>

                    <TabsContent value="submissions" className="space-y-4 mt-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Form Submissions</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {submissions.length === 0 && (
                                    <div className="text-center py-8 text-sm text-muted-foreground">No form submissions yet.</div>
                                )}
                                {submissions.map((sub) => (
                                    <div key={sub.id} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <User className="h-4 w-4 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">{sub.contactName}</p>
                                                <p className="text-xs text-muted-foreground">{sub.formTitle} · Sent {formatDistanceToNow(new Date(sub.sentAt), { addSuffix: true })}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {sub.status === 'pending' && (
                                                <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => markComplete(sub.id)}>
                                                    Mark Complete
                                                </Button>
                                            )}
                                            <Badge
                                                variant={sub.status === 'completed' ? 'outline' : sub.status === 'overdue' ? 'destructive' : 'secondary'}
                                                className="capitalize text-[10px]"
                                            >
                                                {sub.status}
                                            </Badge>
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
