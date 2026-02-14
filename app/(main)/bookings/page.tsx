'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar, Clock, MapPin, Plus, DollarSign, Filter } from 'lucide-react';
import { SERVICES } from '@/lib/mock-data';
import { useAuth } from '@/lib/auth-context';
import { PaymentModal } from '@/components/dashboard/PaymentModal';

interface BookingRecord {
    id: string;
    client: string;
    clientEmail?: string;
    service: string;
    date: string;
    time: string;
    status: string;
    location: string;
    price: number;
    paymentStatus: 'paid' | 'unpaid';
}

function getStatusColor(status: string) {
    switch (status) {
        case 'completed': return 'bg-green-100 text-green-700';
        case 'in-progress': return 'bg-blue-100 text-blue-700';
        case 'confirmed': return 'bg-emerald-100 text-emerald-700';
        case 'pending': return 'bg-yellow-100 text-yellow-700';
        case 'no-show': return 'bg-red-100 text-red-700';
        case 'cancelled': return 'bg-red-100 text-red-700';
        default: return 'bg-secondary text-secondary-foreground';
    }
}

function BookingsPageContent() {
    const { user } = useAuth();
    const searchParams = useSearchParams();
    const [bookings, setBookings] = useState<BookingRecord[]>([]);
    const [filteredBookings, setFilteredBookings] = useState<BookingRecord[]>([]);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ client: '', clientEmail: '', service: '', date: '', time: '', location: '' });
    const [payingBooking, setPayingBooking] = useState<BookingRecord | null>(null);
    const [paymentOpen, setPaymentOpen] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const selectedServicePrice = SERVICES.find(s => s.name === form.service)?.price ?? 0;

    const loadBookings = useCallback(async () => {
        try {
            const res = await fetch('/api/bookings');
            if (res.ok) {
                const data = await res.json();
                setBookings(data.bookings);
            }
        } catch {
            // Silently handle
        }
    }, []);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    useEffect(() => {
        setForm(prev => ({ ...prev, client: user.name !== 'Guest' ? user.name : '' }));
    }, [user.name, open]);

    useEffect(() => {
        if (searchParams.get('action') === 'new') {
            setOpen(true);
        }
    }, [searchParams]);

    useEffect(() => {
        if (statusFilter === 'all') {
            setFilteredBookings(bookings);
        } else {
            setFilteredBookings(bookings.filter(b => b.status === statusFilter));
        }
    }, [bookings, statusFilter]);

    const handleConfirm = async (bookingId: string) => {
        await fetch('/api/bookings', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId, status: 'confirmed' }),
        });
        loadBookings();
    };

    const handleStatusChange = async (bookingId: string, newStatus: string) => {
        await fetch('/api/bookings', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId, status: newStatus }),
        });
        loadBookings();
    };

    const handlePaymentSuccess = async (bookingId: string) => {
        await fetch('/api/bookings', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId, paymentStatus: 'paid' }),
        });
        setPayingBooking(null);
        loadBookings();
    };

    const handleSubmit = async () => {
        if (!form.client || !form.service || !form.date || !form.time) return;

        const dateObj = new Date(form.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        const [hours, minutes] = form.time.split(':');
        const h = parseInt(hours);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        const formattedTime = `${String(h12).padStart(2, '0')}:${minutes} ${ampm}`;

        await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client: form.client,
                clientEmail: form.clientEmail || user.email,
                service: form.service,
                date: formattedDate,
                time: formattedTime,
                location: form.location || 'Main Studio',
                price: selectedServicePrice,
            }),
        });

        setForm({ client: '', clientEmail: '', service: '', date: '', time: '', location: '' });
        setOpen(false);
        loadBookings();
    };

    const statusCounts = {
        all: bookings.length,
        pending: bookings.filter(b => b.status === 'pending').length,
        confirmed: bookings.filter(b => b.status === 'confirmed').length,
        completed: bookings.filter(b => b.status === 'completed').length,
        'no-show': bookings.filter(b => b.status === 'no-show').length,
    };

    return (
        <>
            <div className="flex flex-col gap-6">
                <Header title="Bookings" />
                <div className="px-6 pb-6 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-semibold">All Bookings</h2>
                            <p className="text-sm text-muted-foreground">Manage and track all appointments</p>
                        </div>

                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" /> New Booking
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[480px]">
                                <DialogHeader>
                                    <DialogTitle>Create New Booking</DialogTitle>
                                    <DialogDescription>Fill in the details to schedule a new appointment.</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="client">Client Name *</Label>
                                        <Input id="client" placeholder="e.g. John Smith" value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="clientEmail">Client Email</Label>
                                        <Input id="clientEmail" type="email" placeholder="e.g. john@example.com" value={form.clientEmail} onChange={e => setForm(f => ({ ...f, clientEmail: e.target.value }))} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="service">Service *</Label>
                                        <select id="service" value={form.service} onChange={e => setForm(f => ({ ...f, service: e.target.value }))}
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                            <option value="">Select a service...</option>
                                            {SERVICES.map(s => (
                                                <option key={s.name} value={s.name}>{s.name} — ${s.price}</option>
                                            ))}
                                        </select>
                                        {form.service && <p className="text-sm text-emerald-600 font-medium">Price: ${selectedServicePrice}</p>}
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="date">Date *</Label>
                                            <Input id="date" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="time">Time *</Label>
                                            <Input id="time" type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="location">Location</Label>
                                        <Input id="location" placeholder="e.g. Main Studio" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                                    <Button onClick={handleSubmit} disabled={!form.client || !form.service || !form.date || !form.time}>Create Booking</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Status Filter */}
                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        {(Object.entries(statusCounts) as [string, number][]).map(([key, count]) => (
                            <Button
                                key={key}
                                variant={statusFilter === key ? 'default' : 'outline'}
                                size="sm"
                                className="h-7 text-xs capitalize"
                                onClick={() => setStatusFilter(key)}
                            >
                                {key} ({count})
                            </Button>
                        ))}
                    </div>

                    <div className="grid gap-4">
                        {filteredBookings.map((booking) => (
                            <Card key={booking.id} className="hover:bg-muted/30 transition-colors">
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-4">
                                        <div className="flex flex-col items-center justify-center w-14 h-14 bg-primary/10 rounded-lg text-primary">
                                            <Calendar className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">{booking.client}</p>
                                            <p className="text-sm text-muted-foreground">{booking.service}{booking.price ? ` — $${booking.price}` : ''}</p>
                                            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{booking.date} at {booking.time}</span>
                                                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{booking.location}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 flex-wrap justify-end">
                                        {booking.status === 'pending' && (
                                            <Button size="sm" onClick={() => handleConfirm(booking.id)} className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700">
                                                Confirm
                                            </Button>
                                        )}
                                        {(booking.status === 'confirmed' || booking.status === 'in-progress') && (
                                            <>
                                                <Button size="sm" variant="outline" onClick={() => handleStatusChange(booking.id, 'completed')} className="h-7 text-xs border-green-300 text-green-700 hover:bg-green-50">
                                                    Completed
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => handleStatusChange(booking.id, 'no-show')} className="h-7 text-xs border-red-300 text-red-700 hover:bg-red-50">
                                                    No-Show
                                                </Button>
                                            </>
                                        )}
                                        {booking.paymentStatus === 'unpaid' && booking.price > 0 && (
                                            <Button size="sm" variant="outline" onClick={() => { setPayingBooking(booking as unknown as BookingRecord); setPaymentOpen(true); }}
                                                className="h-7 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                                                <DollarSign className="h-3 w-3 mr-1" /> Pay ${booking.price}
                                            </Button>
                                        )}
                                        {booking.paymentStatus === 'paid' && (
                                            <Badge className="bg-emerald-100 text-emerald-700 border-0">Paid</Badge>
                                        )}
                                        <Badge className={`${getStatusColor(booking.status)} capitalize border-0`}>
                                            {booking.status}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                        {filteredBookings.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                <p>No bookings found.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <PaymentModal
                booking={payingBooking as never}
                open={paymentOpen}
                onOpenChange={setPaymentOpen}
                onPaymentSuccess={handlePaymentSuccess}
            />
        </>
    );
}

export default function BookingsPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading bookings...</div>}>
            <BookingsPageContent />
        </Suspense>
    );
}
