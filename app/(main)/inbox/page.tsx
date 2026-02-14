'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Send, Mail, MessageCircle, AlertOctagon, MoreVertical, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { formatDistanceToNow, format } from 'date-fns';
import { cn } from '@/lib/utils';

interface Message {
    id: string;
    contactId: string;
    contactName: string;
    contactEmail: string;
    direction: 'inbound' | 'outbound';
    channel: 'email' | 'sms' | 'system';
    content: string;
    status: string;
    createdAt: string;
    automationGenerated?: boolean;
}

interface Thread {
    id: string;
    contactId: string;
    contactName: string;
    contactEmail: string;
    lastMessagePreview: string;
    lastMessageTime: string;
    channel: 'email' | 'sms' | 'system';
    unreadCount: number;
    isAutomationPaused: boolean;
    messages: Message[];
}

export default function InboxPage() {
    const [threads, setThreads] = useState<Thread[]>([]);
    const [selectedThreadId, setSelectedThreadId] = useState<string | undefined>();
    const [replyContent, setReplyContent] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [sending, setSending] = useState(false);

    const loadThreads = useCallback(async () => {
        try {
            const res = await fetch('/api/messages');
            if (res.ok) {
                const data = await res.json();
                setThreads(data.threads);
                // Auto-select first thread if none selected
                if (!selectedThreadId && data.threads.length > 0) {
                    setSelectedThreadId(data.threads[0].id);
                }
            }
        } catch {
            // Silently handle errors
        }
    }, [selectedThreadId]);

    useEffect(() => {
        loadThreads();
        const interval = setInterval(loadThreads, 10000);
        return () => clearInterval(interval);
    }, [loadThreads]);

    const currentThread = threads.find(t => t.id === selectedThreadId);

    const handleSendMessage = async () => {
        if (!replyContent.trim() || !currentThread || sending) return;
        setSending(true);

        try {
            const res = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contactId: currentThread.contactId,
                    contactName: currentThread.contactName,
                    contactEmail: currentThread.contactEmail,
                    content: replyContent,
                    channel: currentThread.channel === 'system' ? 'email' : currentThread.channel,
                }),
            });

            if (res.ok) {
                setReplyContent('');
                await loadThreads();
            }
        } catch {
            // Handle error
        } finally {
            setSending(false);
        }
    };

    const filteredThreads = threads.filter(t =>
        !searchQuery ||
        t.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.lastMessagePreview.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalUnread = threads.reduce((s, t) => s + t.unreadCount, 0);

    return (
        <div className="flex flex-col h-full">
            <Header title="Unified Inbox" />
            <div className="flex flex-1 overflow-hidden">
                {/* Thread List */}
                <div className="w-[380px] border-r bg-background flex flex-col">
                    <div className="px-4 py-3 border-b space-y-2">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold tracking-tight">Messages</h2>
                            {totalUnread > 0 && (
                                <Badge variant="destructive" className="text-xs">{totalUnread} unread</Badge>
                            )}
                        </div>
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search conversations..."
                                className="pl-8 h-9"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                    <ScrollArea className="flex-1">
                        <div className="flex flex-col gap-1 p-2">
                            {filteredThreads.map((thread) => (
                                <button
                                    key={thread.id}
                                    className={cn(
                                        "flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent w-full",
                                        selectedThreadId === thread.id && "bg-accent border-primary/20"
                                    )}
                                    onClick={() => setSelectedThreadId(thread.id)}
                                >
                                    <div className="flex w-full flex-col gap-1">
                                        <div className="flex items-center">
                                            <div className="flex items-center gap-2">
                                                <div className="font-semibold">{thread.contactName}</div>
                                                {thread.unreadCount > 0 && (
                                                    <span className="flex h-2 w-2 rounded-full bg-blue-600" />
                                                )}
                                            </div>
                                            <div className="ml-auto text-xs text-muted-foreground">
                                                {formatDistanceToNow(new Date(thread.lastMessageTime), { addSuffix: true })}
                                            </div>
                                        </div>
                                        <div className="text-xs text-muted-foreground line-clamp-2">
                                            {thread.lastMessagePreview}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-[10px] capitalize">
                                                {thread.channel === 'email' ? <><Mail className="mr-1 h-3 w-3" />Email</> :
                                                    thread.channel === 'sms' ? <><MessageCircle className="mr-1 h-3 w-3" />SMS</> :
                                                        <><Mail className="mr-1 h-3 w-3" />System</>
                                                }
                                            </Badge>
                                            {thread.isAutomationPaused && (
                                                <Badge variant="outline" className="text-[10px] text-orange-600 border-orange-200">
                                                    <AlertOctagon className="mr-1 h-3 w-3" />Paused
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))}
                            {filteredThreads.length === 0 && (
                                <div className="text-center py-8 text-sm text-muted-foreground">
                                    {searchQuery ? 'No conversations match your search.' : 'No conversations yet.'}
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Message View */}
                <div className="flex-1 bg-background/50 flex flex-col">
                    {currentThread ? (
                        <>
                            {/* Thread Header */}
                            <div className="flex items-center justify-between p-4 border-b">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarFallback>{currentThread.contactName.substring(0, 2).toUpperCase()}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h2 className="text-lg font-semibold">{currentThread.contactName}</h2>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-muted-foreground">{currentThread.contactEmail}</span>
                                            {currentThread.isAutomationPaused && (
                                                <Badge variant="outline" className="text-[10px] text-orange-600 border-orange-200">
                                                    <AlertOctagon className="mr-1 h-3 w-3" />Automation Paused
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <a href={`/bookings?action=new`}>Share Booking Link</a>
                                    </Button>
                                    <Separator orientation="vertical" className="h-6" />
                                    <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                                </div>
                            </div>

                            {/* Messages */}
                            <ScrollArea className="flex-1 p-4">
                                <div className="space-y-4 max-w-3xl mx-auto">
                                    {currentThread.messages.map((msg) => (
                                        <div
                                            key={msg.id}
                                            className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={cn(
                                                    "max-w-[70%] rounded-lg p-3 text-sm",
                                                    msg.direction === 'outbound'
                                                        ? msg.automationGenerated
                                                            ? 'bg-blue-100 text-blue-900 border border-blue-200'
                                                            : 'bg-primary text-primary-foreground'
                                                        : 'bg-muted'
                                                )}
                                            >
                                                {msg.automationGenerated && (
                                                    <div className="text-[10px] font-medium text-blue-600 mb-1 flex items-center gap-1">
                                                        <AlertOctagon className="h-3 w-3" /> Auto-sent
                                                    </div>
                                                )}
                                                <p>{msg.content}</p>
                                                <div className={`text-[10px] mt-1 opacity-70 flex items-center gap-1 ${msg.direction === 'outbound' && !msg.automationGenerated ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                                                    {format(new Date(msg.createdAt), 'h:mm a')} ·
                                                    {msg.channel === 'email' ? <Mail className="h-3 w-3" /> : <MessageCircle className="h-3 w-3" />}
                                                    {msg.channel}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>

                            {/* Reply Input */}
                            <div className="p-4 border-t bg-background">
                                {!currentThread.isAutomationPaused && (
                                    <div className="mb-2 text-xs text-muted-foreground bg-muted p-2 rounded flex items-center gap-2">
                                        <AlertOctagon className="h-3 w-3 shrink-0" />
                                        Replying will automatically <strong>pause automation</strong> for this contact.
                                    </div>
                                )}
                                <div className="flex gap-2">
                                    <Textarea
                                        placeholder="Type your message..."
                                        value={replyContent}
                                        onChange={(e) => setReplyContent(e.target.value)}
                                        className="min-h-[80px]"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                                handleSendMessage();
                                            }
                                        }}
                                    />
                                    <Button
                                        size="icon"
                                        className="h-[80px] w-[80px]"
                                        onClick={handleSendMessage}
                                        disabled={!replyContent.trim() || sending}
                                    >
                                        <Send className="h-4 w-4" />
                                        <span className="sr-only">Send</span>
                                    </Button>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-1">Press Ctrl+Enter to send</p>
                            </div>
                        </>
                    ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                            <div className="text-center">
                                <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-20" />
                                <p className="text-lg font-medium">Select a conversation</p>
                                <p className="text-sm">Choose a thread from the left to start messaging</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
