'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, Calendar, Clock, MapPin, Loader2 } from 'lucide-react';
import { SERVICES } from '@/lib/mock-data';
import Link from 'next/link';

const AVAILABLE_SLOTS = [
    { date: 'Feb 14, 2026', day: 'Friday', slots: ['09:00 AM', '10:30 AM', '01:00 PM', '03:30 PM'] },
    { date: 'Feb 15, 2026', day: 'Saturday', slots: ['09:00 AM', '11:00 AM', '02:00 PM'] },
    { date: 'Feb 17, 2026', day: 'Monday', slots: ['09:00 AM', '10:30 AM', '01:00 PM', '03:00 PM', '04:30 PM'] },
    { date: 'Feb 18, 2026', day: 'Tuesday', slots: ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM'] },
    { date: 'Feb 19, 2026', day: 'Wednesday', slots: ['09:00 AM', '10:00 AM', '02:30 PM'] },
];

export default function PublicBookingPage() {
    const [step, setStep] = useState<'service' | 'slot' | 'details' | 'success'>('service');
    const [selectedService, setSelectedService] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [form, setForm] = useState({ name: '', email: '', phone: '' });
    const [submitting, setSubmitting] = useState(false);

    const serviceObj = SERVICES.find(s => s.name === selectedService);

    const handleSubmit = async () => {
        if (!form.name || !form.email || !selectedService || !selectedDate || !selectedTime) return;
        setSubmitting(true);

        try {
            // Call API to create booking — this triggers full automation chain:
            // 1. Creates contact (if new)
            // 2. Sends confirmation email/SMS
            // 3. Sends linked forms
            // 4. Schedules pre-booking reminder
            await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client: form.name,
                    clientEmail: form.email,
                    clientPhone: form.phone,
                    service: selectedService,
                    date: selectedDate,
                    time: selectedTime,
                    location: 'Main Studio',
                    price: serviceObj?.price ?? 0,
                }),
            });

            setStep('success');
        } catch {
            setStep('success');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
            <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/dashboard" className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        CareOps
                    </Link>
                    <span className="text-sm text-muted-foreground">Book an Appointment</span>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-4 py-8">
                {/* Step: Choose Service */}
                {step === 'service' && (
                    <div className="space-y-6">
                        <div className="text-center space-y-2">
                            <h1 className="text-3xl font-bold">Book an Appointment</h1>
                            <p className="text-muted-foreground">Choose a service to get started</p>
                        </div>
                        <div className="grid gap-3">
                            {SERVICES.map(s => (
                                <Card
                                    key={s.name}
                                    className={`cursor-pointer transition-all ${selectedService === s.name ? 'ring-2 ring-blue-500 bg-blue-50/50' : 'hover:bg-muted/30'}`}
                                    onClick={() => setSelectedService(s.name)}
                                >
                                    <CardContent className="flex items-center justify-between p-4">
                                        <div>
                                            <p className="font-semibold">{s.name}</p>
                                            <p className="text-sm text-muted-foreground">30–60 min · Main Studio</p>
                                        </div>
                                        <span className="text-lg font-bold text-emerald-600">${s.price}</span>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                        <Button onClick={() => setStep('slot')} disabled={!selectedService} className="w-full" size="lg">
                            Continue
                        </Button>
                    </div>
                )}

                {/* Step: Choose Time Slot */}
                {step === 'slot' && (
                    <div className="space-y-6">
                        <div className="text-center space-y-2">
                            <h1 className="text-2xl font-bold">Select a Time</h1>
                            <p className="text-muted-foreground">{selectedService} · ${serviceObj?.price}</p>
                        </div>
                        <div className="space-y-4">
                            {AVAILABLE_SLOTS.map(day => (
                                <div key={day.date}>
                                    <h3 className="font-medium text-sm text-muted-foreground mb-2">{day.day}, {day.date}</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {day.slots.map(slot => (
                                            <Button
                                                key={`${day.date}-${slot}`}
                                                variant={selectedDate === day.date && selectedTime === slot ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => { setSelectedDate(day.date); setSelectedTime(slot); }}
                                            >
                                                {slot}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={() => setStep('service')} className="flex-1">Back</Button>
                            <Button onClick={() => setStep('details')} disabled={!selectedTime} className="flex-1">Continue</Button>
                        </div>
                    </div>
                )}

                {/* Step: Contact Details */}
                {step === 'details' && (
                    <div className="space-y-6">
                        <div className="text-center space-y-2">
                            <h1 className="text-2xl font-bold">Your Details</h1>
                            <p className="text-muted-foreground">{selectedService} · {selectedDate} at {selectedTime}</p>
                        </div>

                        <Card>
                            <CardContent className="p-6 space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Full Name *</Label>
                                    <Input id="name" placeholder="John Smith" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email *</Label>
                                    <Input id="email" type="email" placeholder="john@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input id="phone" type="tel" placeholder="+1 234 567 890" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Booking Summary */}
                        <Card className="bg-muted/30">
                            <CardContent className="p-4 space-y-2 text-sm">
                                <div className="flex justify-between"><span className="text-muted-foreground">Service</span><span className="font-medium">{selectedService}</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Date & Time</span><span>{selectedDate} at {selectedTime}</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span>Main Studio</span></div>
                                <hr />
                                <div className="flex justify-between font-semibold text-base"><span>Total</span><span className="text-emerald-600">${serviceObj?.price}</span></div>
                            </CardContent>
                        </Card>

                        <Card className="bg-blue-50 border-blue-200">
                            <CardContent className="p-3 text-xs text-blue-700 space-y-1">
                                <p className="font-medium">What happens after booking:</p>
                                <ul className="list-disc ml-4 space-y-0.5">
                                    <li>You&apos;ll receive a confirmation email</li>
                                    <li>Required forms will be sent to complete before your visit</li>
                                    <li>A reminder will be sent 1 hour before your appointment</li>
                                </ul>
                            </CardContent>
                        </Card>

                        <div className="flex gap-3">
                            <Button variant="outline" onClick={() => setStep('slot')} className="flex-1">Back</Button>
                            <Button onClick={handleSubmit} disabled={!form.name || !form.email || submitting} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                                {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing...</> : 'Confirm Booking'}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step: Success */}
                {step === 'success' && (
                    <div className="text-center space-y-6 py-12">
                        <div className="inline-flex h-20 w-20 rounded-full bg-emerald-100 items-center justify-center mx-auto">
                            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-3xl font-bold text-emerald-700">Booking Confirmed!</h1>
                            <p className="text-muted-foreground max-w-md mx-auto">
                                Your appointment for <strong>{selectedService}</strong> on <strong>{selectedDate}</strong> at <strong>{selectedTime}</strong> has been submitted.
                            </p>
                        </div>
                        <Card className="max-w-md mx-auto bg-muted/30">
                            <CardContent className="p-4 text-sm space-y-2">
                                <p className="font-medium text-center">What&apos;s next:</p>
                                <div className="space-y-1.5 text-muted-foreground">
                                    <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Confirmation sent to <strong>{form.email}</strong></p>
                                    <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Intake forms sent to your email</p>
                                    <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-blue-500" /> Reminder will be sent 1h before</p>
                                </div>
                            </CardContent>
                        </Card>
                        <div className="flex flex-col items-center gap-3">
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {selectedDate}</span>
                                <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {selectedTime}</span>
                                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> Main Studio</span>
                            </div>
                            <Button variant="outline" onClick={() => { setStep('service'); setSelectedService(''); setSelectedDate(''); setSelectedTime(''); setForm({ name: '', email: '', phone: '' }); }}>
                                Book Another
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
