'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CreditCard, Lock, CheckCircle2 } from 'lucide-react';
import { Booking } from '@/lib/mock-data';

interface PaymentModalProps {
    booking: Booking | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onPaymentSuccess: (bookingId: string) => void;
}

export function PaymentModal({ booking, open, onOpenChange, onPaymentSuccess }: PaymentModalProps) {
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvc, setCvc] = useState('');
    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);

    const formatCardNumber = (value: string) => {
        const digits = value.replace(/\D/g, '').slice(0, 16);
        return digits.replace(/(.{4})/g, '$1 ').trim();
    };

    const formatExpiry = (value: string) => {
        const digits = value.replace(/\D/g, '').slice(0, 4);
        if (digits.length > 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
        return digits;
    };

    const handlePay = async () => {
        setProcessing(true);
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 1500));
        setProcessing(false);
        setSuccess(true);

        // After showing success briefly, close and notify parent
        setTimeout(() => {
            if (booking) onPaymentSuccess(booking.id);
            setSuccess(false);
            setCardNumber('');
            setExpiry('');
            setCvc('');
            onOpenChange(false);
        }, 1500);
    };

    const isValid = cardNumber.replace(/\s/g, '').length === 16 && expiry.length === 5 && cvc.length >= 3;

    if (!booking) return null;

    return (
        <Dialog open={open} onOpenChange={(val) => {
            if (!processing && !success) {
                onOpenChange(val);
                if (!val) {
                    setCardNumber('');
                    setExpiry('');
                    setCvc('');
                }
            }
        }}>
            <DialogContent className="sm:max-w-[440px]">
                {success ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4">
                        <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center">
                            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-emerald-700">Payment Successful!</h3>
                        <p className="text-muted-foreground text-sm">Your booking has been paid for.</p>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <CreditCard className="h-5 w-5" /> Payment
                            </DialogTitle>
                            <DialogDescription>
                                Complete your payment for <strong>{booking.service}</strong>.
                            </DialogDescription>
                        </DialogHeader>

                        {/* Booking Summary */}
                        <div className="bg-muted/50 rounded-lg p-4 space-y-1">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Service</span>
                                <span className="font-medium">{booking.service}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Date</span>
                                <span>{booking.date} at {booking.time}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Location</span>
                                <span>{booking.location}</span>
                            </div>
                            <hr className="my-2" />
                            <div className="flex justify-between font-semibold text-lg">
                                <span>Total</span>
                                <span className="text-emerald-600">${booking.price ?? 0}</span>
                            </div>
                        </div>

                        {/* Card Form */}
                        <div className="grid gap-4 py-2">
                            <div className="grid gap-2">
                                <Label htmlFor="card-number">Card Number</Label>
                                <Input
                                    id="card-number"
                                    placeholder="1234 5678 9012 3456"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                    maxLength={19}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="expiry">Expiry</Label>
                                    <Input
                                        id="expiry"
                                        placeholder="MM/YY"
                                        value={expiry}
                                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                                        maxLength={5}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="cvc">CVC</Label>
                                    <Input
                                        id="cvc"
                                        placeholder="123"
                                        value={cvc}
                                        onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                        maxLength={4}
                                    />
                                </div>
                            </div>
                        </div>

                        <DialogFooter className="flex-col sm:flex-row gap-2">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mr-auto">
                                <Lock className="h-3 w-3" /> Secure mock payment
                            </div>
                            <Button
                                onClick={handlePay}
                                disabled={!isValid || processing}
                                className="bg-emerald-600 hover:bg-emerald-700"
                            >
                                {processing ? 'Processing...' : `Pay $${booking.price ?? 0}`}
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
