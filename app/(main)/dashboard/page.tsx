'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Header } from '@/components/dashboard/Header';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { AlertsBanner } from '@/components/dashboard/AlertsBanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, FileText, DollarSign, MessageSquare, ArrowRight, Clock } from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
    todayBookings: number;
    upcomingBookings: number;
    completedBookings: number;
    noShowBookings: number;
    newLeads: number;
    pendingForms: number;
    overdueForms: number;
    revenue: number;
    unreadMessages: number;
    lowStockItems: number;
}

interface Alert {
    id: string;
    type: 'critical' | 'warning' | 'info';
    title: string;
    message: string;
    actionLink: string;
    actionLabel: string;
}

interface ScheduleItem {
    id: string;
    time: string;
    client: string;
    service: string;
    status: string;
    location: string;
}

interface RecentMessage {
    id: string;
    from: string;
    preview: string;
    time: string;
    source: string;
}

export default function DashboardPage() {
    const { isOwner, isLoggedIn } = useAuth();
    const [stats, setStats] = useState<DashboardStats>({
        todayBookings: 0, upcomingBookings: 0, completedBookings: 0, noShowBookings: 0,
        newLeads: 0, pendingForms: 0, overdueForms: 0, revenue: 0, unreadMessages: 0, lowStockItems: 0,
    });
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [recentMessages, setRecentMessages] = useState<RecentMessage[]>([]);

    const formatRelativeTime = (isoString: string) => {
        const diff = Date.now() - new Date(isoString).getTime();
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return `${Math.floor(diff / 86400000)}d ago`;
    };

    const loadDashboard = useCallback(async () => {
        try {
            const res = await fetch('/api/dashboard');
            if (res.ok) {
                const data = await res.json();
                setStats(data.stats);
                setAlerts(data.alerts);
                setSchedule(data.schedule);
                setRecentMessages(data.recentMessages.map((m: RecentMessage) => ({
                    ...m,
                    time: formatRelativeTime(m.time),
                })));
                return;
            }
        } catch {
            // Fallback to local display
        }
    }, []);

    useEffect(() => {
        loadDashboard();
        // Auto-refresh every 30 seconds
        const interval = setInterval(loadDashboard, 30000);
        return () => clearInterval(interval);
    }, [loadDashboard]);

    return (
        <div className="flex flex-col gap-6">
            <Header title="Dashboard" />
            <div className="px-6 pb-6 space-y-6">
                {!isLoggedIn && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
                        <p className="text-amber-800 font-medium">Please sign in from the sidebar to access all features.</p>
                    </div>
                )}

                {/* 1. Key Alerts */}
                {isLoggedIn && <AlertsBanner alerts={alerts} />}

                {/* 2. Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatsCard
                        title="Today's Bookings"
                        value={stats.todayBookings}
                        icon={Calendar}
                        description={`${stats.upcomingBookings} upcoming · ${stats.completedBookings} done · ${stats.noShowBookings} no-show`}
                    />
                    <StatsCard
                        title="New Leads"
                        value={stats.newLeads}
                        icon={Users}
                        trend={stats.unreadMessages > 0 ? `${stats.unreadMessages} unanswered` : 'All caught up'}
                        trendDirection={stats.unreadMessages > 0 ? 'down' : 'up'}
                    />
                    <StatsCard
                        title="Pending Forms"
                        value={stats.pendingForms}
                        icon={FileText}
                        trend={stats.overdueForms > 0 ? `${stats.overdueForms} overdue` : 'None overdue'}
                        trendDirection={stats.overdueForms > 0 ? 'down' : 'up'}
                    />
                    {isOwner && (
                        <StatsCard
                            title="Revenue (Est.)"
                            value={`$${stats.revenue}`}
                            icon={DollarSign}
                            trend={stats.revenue > 0 ? 'From paid bookings' : 'No payments yet'}
                            trendDirection={stats.revenue > 0 ? 'up' : 'neutral'}
                        />
                    )}
                </div>

                {/* 3. Operational View */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Schedule */}
                    <Card className="col-span-1 lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-blue-500" />
                                Today&apos;s Schedule
                            </CardTitle>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/bookings">View All Bookings <ArrowRight className="ml-1 h-3 w-3" /></Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {schedule.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg bg-card/50 hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="flex flex-col items-center justify-center w-16 h-12 bg-primary/10 rounded text-primary font-bold text-sm">
                                                {item.time.split(' ')[0]}
                                                <span className="text-[10px] font-normal text-muted-foreground">{item.time.split(' ')[1]}</span>
                                            </div>
                                            <div>
                                                <p className="font-semibold">{item.client}</p>
                                                <p className="text-sm text-muted-foreground">{item.service} · {item.location}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className={`text-xs capitalize
                                                ${item.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                                                    item.status === 'in-progress' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                                        item.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                                                            item.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                                                item.status === 'no-show' ? 'bg-red-100 text-red-700 border-red-200' :
                                                                    'bg-secondary text-secondary-foreground'}`}
                                            >
                                                {item.status}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                                {schedule.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">No bookings for today.</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Inbox Preview */}
                    <Card className="col-span-1">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <MessageSquare className="h-5 w-5 text-indigo-500" />
                                Recent Messages
                            </CardTitle>
                            {stats.unreadMessages > 0 && (
                                <Badge variant="destructive" className="text-xs">{stats.unreadMessages} new</Badge>
                            )}
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentMessages.map((msg) => (
                                    <Link href="/inbox" key={msg.id} className="block group">
                                        <div className="flex items-start gap-3 p-2 rounded-md group-hover:bg-muted/50 transition-colors">
                                            <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                                                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-0.5">
                                                    <p className="text-sm font-medium truncate">{msg.from}</p>
                                                    <span className="text-[10px] text-muted-foreground shrink-0 ml-2">{msg.time}</span>
                                                </div>
                                                <p className="text-xs text-muted-foreground line-clamp-2">{msg.preview}</p>
                                                <Badge variant="outline" className="text-[9px] mt-1 capitalize">{msg.source}</Badge>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                                {recentMessages.length === 0 && (
                                    <div className="text-center py-4 text-sm text-muted-foreground">No messages yet.</div>
                                )}
                            </div>
                            <Button variant="outline" className="w-full mt-4" asChild>
                                <Link href="/inbox">Open Inbox <ArrowRight className="ml-1 h-3 w-3" /></Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
