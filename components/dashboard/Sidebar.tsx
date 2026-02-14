'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Inbox, Calendar, Package, FileText, Settings, Users, LogOut, LogIn, Shield, UserCircle, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth-context';

interface NavItem {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    ownerOnly?: boolean;
}

const navItems: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/inbox', label: 'Inbox', icon: Inbox },
    { href: '/bookings', label: 'Bookings', icon: Calendar },
    { href: '/contacts', label: 'Contacts', icon: Users },
    { href: '/forms', label: 'Forms', icon: FileText },
    { href: '/inventory', label: 'Inventory', icon: Package },
    { href: '/automation', label: 'Automation', icon: Zap },
    { href: '/settings', label: 'Settings', icon: Settings, ownerOnly: true },
];

export function Sidebar() {
    const pathname = usePathname();
    const { user, login, logout, isOwner, isLoggedIn } = useAuth();
    const [loginOpen, setLoginOpen] = useState(false);
    const [loginName, setLoginName] = useState('');
    const [loginEmail, setLoginEmail] = useState('');

    const filteredNav = navItems.filter(item => {
        if (!isLoggedIn) return !item.ownerOnly; // guests see non-owner items
        if (item.ownerOnly && !isOwner) return false;
        return true;
    });

    const handleLogin = () => {
        if (!loginName || !loginEmail) return;
        login(loginName, loginEmail);
        setLoginOpen(false);
        setLoginName('');
        setLoginEmail('');
    };

    const initials = user.name !== 'Guest'
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : '👤';

    return (
        <div className="flex h-full w-64 flex-col border-r bg-card">
            <div className="flex h-14 items-center border-b px-4">
                <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                    <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">CareOps</span>
                </Link>
            </div>

            {/* Role Badge */}
            {isLoggedIn && (
                <div className="px-3 pt-3 pb-1">
                    <div className={cn(
                        "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium",
                        isOwner ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"
                    )}>
                        {isOwner ? <Shield className="h-3 w-3" /> : <UserCircle className="h-3 w-3" />}
                        {isOwner ? 'Owner Access' : 'Staff'}
                    </div>
                </div>
            )}

            <div className="flex-1 overflow-auto py-3">
                <nav className="grid gap-1 px-2">
                    {filteredNav.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                        return (
                            <Button
                                key={item.href}
                                variant={isActive ? 'secondary' : 'ghost'}
                                className={cn(
                                    'justify-start gap-3',
                                    isActive && 'bg-secondary text-secondary-foreground font-medium'
                                )}
                                asChild
                            >
                                <Link href={item.href}>
                                    <Icon className="h-4 w-4" />
                                    {item.label}
                                </Link>
                            </Button>
                        );
                    })}
                </nav>
            </div>

            <div className="border-t p-4 space-y-3">
                {isLoggedIn ? (
                    <>
                        <div className="flex items-center gap-3 rounded-lg border bg-muted/50 p-3">
                            <div className={cn(
                                "h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs",
                                isOwner ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                            )}>
                                {initials}
                            </div>
                            <div className="text-sm flex-1 min-w-0">
                                <p className="font-medium truncate">{user.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground hover:text-red-600" onClick={logout}>
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </Button>
                    </>
                ) : (
                    <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                                <LogIn className="h-4 w-4" />
                                Sign In
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[400px]">
                            <DialogHeader>
                                <DialogTitle>Sign In</DialogTitle>
                                <DialogDescription>Sign in to access admin features and manage your workspace.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="sidebar-name">Full Name</Label>
                                    <Input id="sidebar-name" placeholder="Enter your name" value={loginName} onChange={e => setLoginName(e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="sidebar-email">Email</Label>
                                    <Input id="sidebar-email" type="email" placeholder="Enter your email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setLoginOpen(false)}>Cancel</Button>
                                <Button onClick={handleLogin} disabled={!loginName || !loginEmail}>Sign In</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </div>
        </div>
    );
}
