'use client';

import { useState } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth-context';
import { MessageCircle, Send, CheckCircle } from 'lucide-react';

export default function ContactUsPage() {
    const { user } = useAuth();
    const [form, setForm] = useState({ subject: '', message: '' });
    const [sent, setSent] = useState(false);

    const handleSubmit = () => {
        if (!form.subject || !form.message) return;

        // Persist message for the owner
        const sharedMessages = JSON.parse(localStorage.getItem('careops_shared_messages') || '[]');
        const newMessage = {
            id: `msg_${Date.now()}`,
            contactName: user?.name || 'Guest',
            contactEmail: user?.email || 'guest@example.com',
            subject: form.subject,
            content: form.message,
            createdAt: new Date().toISOString(),
            status: 'unread'
        };

        localStorage.setItem('careops_shared_messages', JSON.stringify([...sharedMessages, newMessage]));

        setSent(true);
        setTimeout(() => {
            setSent(false);
            setForm({ subject: '', message: '' });
        }, 3000);
    };

    return (
        <div className="flex flex-col gap-6">
            <Header title="Contact Owner" />
            <div className="px-6 pb-6 max-w-2xl">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MessageCircle className="h-5 w-5" />
                            Send a Message to the Business Owner
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                            Have a question? Need help? Reach out directly and we&apos;ll get back to you soon.
                        </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {sent ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="h-14 w-14 rounded-full bg-green-100 flex items-center justify-center mb-4">
                                    <CheckCircle className="h-7 w-7 text-green-600" />
                                </div>
                                <h3 className="text-lg font-semibold">Message Sent!</h3>
                                <p className="text-sm text-muted-foreground mt-1">The business owner will get back to you shortly.</p>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Your Name</Label>
                                        <Input value={user?.name || ''} disabled className="bg-muted" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Your Email</Label>
                                        <Input value={user?.email || ''} disabled className="bg-muted" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="subject">Subject *</Label>
                                    <Input
                                        id="subject"
                                        placeholder="e.g. Question about services"
                                        value={form.subject}
                                        onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">Message *</Label>
                                    <Textarea
                                        id="message"
                                        placeholder="Write your message here..."
                                        rows={6}
                                        value={form.message}
                                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                                    />
                                </div>
                                <Button
                                    className="w-full"
                                    onClick={handleSubmit}
                                    disabled={!form.subject || !form.message}
                                >
                                    <Send className="mr-2 h-4 w-4" /> Send Message
                                </Button>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
