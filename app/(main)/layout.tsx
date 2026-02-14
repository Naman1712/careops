'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { useAuth } from '@/lib/auth-context';

const OWNER_ONLY_ROUTES = ['/settings'];

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { isOwner } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted) return;

        if (!isOwner && OWNER_ONLY_ROUTES.some(r => pathname === r || pathname?.startsWith(`${r}/`))) {
            router.replace('/dashboard');
        }
    }, [isOwner, pathname, router, mounted]);

    // Only render the sidebar and children after mount to avoid hydration mismatch
    // But don't return a blocking loading screen if we can avoid it.
    // Instead, we can return the structure but maybe with a visible loading indicator inside if needed.
    // Let's just remove the blocking loading div for now.

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
                <main className="flex-1 overflow-y-auto bg-muted/10">
                    {children}
                </main>
            </div>
        </div>
    );
}
