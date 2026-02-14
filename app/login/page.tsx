'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Shield, UserCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
    const { login } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    const handleLogin = () => {
        if (!name || !email) return;
        login(name, email);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && name && email) handleLogin();
    };

    const quickLogin = (role: 'owner' | 'staff') => {
        if (role === 'owner') {
            login('Naman (Owner)', 'naman@gmail.com');
        } else {
            login('Jane (Staff)', 'jane@luxesalon.com');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                        CareOps
                    </h1>
                    <p className="text-slate-400 mt-2">Unified Operations Platform</p>
                </div>

                <Card className="bg-slate-800/50 backdrop-blur border-slate-700">
                    <CardHeader className="text-center">
                        <CardTitle className="text-white text-xl">Welcome Back</CardTitle>
                        <CardDescription className="text-slate-400">
                            Sign in to access your workspace
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="login-name" className="text-slate-300">Full Name</Label>
                            <Input
                                id="login-name"
                                placeholder="Enter your name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="login-email" className="text-slate-300">Email</Label>
                            <Input
                                id="login-email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                            />
                        </div>
                        <Button
                            className="w-full mt-2 bg-blue-600 hover:bg-blue-700"
                            onClick={handleLogin}
                            disabled={!name || !email}
                        >
                            Sign In <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>

                        {/* Quick Login Buttons for Demo */}
                        <div className="pt-4 border-t border-slate-700">
                            <p className="text-xs text-center text-slate-500 mb-3">Quick demo access</p>
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-blue-700 text-blue-400 hover:bg-blue-900/30 hover:text-blue-300"
                                    onClick={() => quickLogin('owner')}
                                >
                                    <Shield className="mr-1 h-3 w-3" /> Owner Login
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-emerald-700 text-emerald-400 hover:bg-emerald-900/30 hover:text-emerald-300"
                                    onClick={() => quickLogin('staff')}
                                >
                                    <UserCircle className="mr-1 h-3 w-3" /> Staff Login
                                </Button>
                            </div>
                        </div>

                        {/* Role Info */}
                        <div className="space-y-2 pt-2">
                            <div className="flex items-start gap-2 text-xs text-slate-500">
                                <Badge className="bg-blue-900/50 text-blue-400 border-0 text-[10px] shrink-0">Owner</Badge>
                                <span>Full access: Dashboard, Settings, Automation rules, Integrations, Staff management</span>
                            </div>
                            <div className="flex items-start gap-2 text-xs text-slate-500">
                                <Badge className="bg-emerald-900/50 text-emerald-400 border-0 text-[10px] shrink-0">Staff</Badge>
                                <span>Operational access: Inbox, Bookings, Forms, Inventory, Contacts</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Public Pages Links */}
                <div className="mt-6 text-center space-y-2">
                    <p className="text-xs text-slate-500">Customer-facing pages (no login required):</p>
                    <div className="flex justify-center gap-3">
                        <Link href="/contact" className="text-sm text-blue-400 hover:text-blue-300 underline">Contact Form</Link>
                        <span className="text-slate-600">·</span>
                        <Link href="/book" className="text-sm text-blue-400 hover:text-blue-300 underline">Booking Page</Link>
                        <span className="text-slate-600">·</span>
                        <Link href="/onboarding" className="text-sm text-blue-400 hover:text-blue-300 underline">Onboarding</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
