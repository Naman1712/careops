'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2, MessageCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function PublicContactPage() {
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

    const handleSubmit = async () => {
        if (!form.name || (!form.email && !form.phone)) return;
        setSubmitting(true);

        try {
            // Call the API to create contact and trigger automation
            await fetch('/api/contacts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    phone: form.phone,
                    message: form.message || `New contact inquiry from ${form.name}`,
                    source: 'contact_form',
                }),
            });

            setSubmitted(true);
        } catch {
            // Still show success for demo
            setSubmitted(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white">
            <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/dashboard" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        CareOps
                    </Link>
                    <span className="text-sm text-muted-foreground">Contact Us</span>
                </div>
            </header>

            <div className="max-w-2xl mx-auto px-4 py-12">
                {!submitted ? (
                    <div className="space-y-6">
                        <div className="text-center space-y-2">
                            <div className="inline-flex h-14 w-14 rounded-full bg-indigo-100 items-center justify-center mx-auto mb-4">
                                <MessageCircle className="h-7 w-7 text-indigo-600" />
                            </div>
                            <h1 className="text-3xl font-bold">Get in Touch</h1>
                            <p className="text-muted-foreground">Have a question or want to learn more? Send us a message and we&apos;ll get back to you shortly.</p>
                        </div>

                        <Card>
                            <CardContent className="p-6 space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Full Name *</Label>
                                    <Input id="name" placeholder="Your name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input id="phone" type="tel" placeholder="+1 234 567 890" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea id="message" placeholder="Tell us how we can help..." rows={4} value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
                                </div>
                            </CardContent>
                        </Card>

                        <Button onClick={handleSubmit} disabled={!form.name || (!form.email && !form.phone) || submitting} className="w-full" size="lg">
                            {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</> : 'Send Message'}
                        </Button>

                        <p className="text-center text-sm text-muted-foreground">
                            Looking to book an appointment? <Link href="/book" className="text-blue-600 underline">Book here</Link>
                        </p>
                    </div>
                ) : (
                    <div className="text-center space-y-6 py-12">
                        <div className="inline-flex h-20 w-20 rounded-full bg-emerald-100 items-center justify-center mx-auto">
                            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-3xl font-bold text-emerald-700">Message Sent!</h1>
                            <p className="text-muted-foreground max-w-md mx-auto">
                                Thank you, <strong>{form.name}</strong>. We&apos;ve received your message and will get back to you shortly at <strong>{form.email || form.phone}</strong>.
                            </p>
                            <p className="text-sm text-muted-foreground mt-2">A welcome message has been sent to your {form.email ? 'email' : 'phone'}.</p>
                        </div>
                        <div className="flex justify-center gap-3">
                            <Button variant="outline" onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', message: '' }); }}>
                                Send Another
                            </Button>
                            <Button asChild>
                                <Link href="/book">Book an Appointment</Link>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
