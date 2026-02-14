import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Mail, MessageCircle } from 'lucide-react';

interface ThreadSummary {
    id: string;
    contactName: string;
    lastMessagePreview: string;
    lastMessageTime: string; // ISO
    channel: 'email' | 'sms';
    unreadCount: number;
}

interface ThreadListProps {
    threads: ThreadSummary[];
    selectedThreadId?: string;
    onSelectThread: (id: string) => void;
}

export function ThreadList({ threads, selectedThreadId, onSelectThread }: ThreadListProps) {
    return (
        <ScrollArea className="h-[calc(100vh-120px)]">
            <div className="flex flex-col gap-2 p-4 pt-0">
                {threads.map((thread) => (
                    <button
                        key={thread.id}
                        className={cn(
                            "flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent",
                            selectedThreadId === thread.id && "bg-accent"
                        )}
                        onClick={() => onSelectThread(thread.id)}
                    >
                        <div className="flex w-full flex-col gap-1">
                            <div className="flex items-center">
                                <div className="flex items-center gap-2">
                                    <div className="font-semibold">{thread.contactName}</div>
                                    {thread.unreadCount > 0 && (
                                        <span className="flex h-2 w-2 rounded-full bg-blue-600" />
                                    )}
                                </div>
                                <div className={cn(
                                    "ml-auto text-xs",
                                    selectedThreadId === thread.id ? "text-foreground" : "text-muted-foreground"
                                )}>
                                    {formatDistanceToNow(new Date(thread.lastMessageTime), { addSuffix: true })}
                                </div>
                            </div>
                            <div className="text-xs text-muted-foreground line-clamp-2">
                                {thread.lastMessagePreview}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <div className={cn(
                                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                                    thread.channel === 'email' ? "border-transparent bg-secondary text-secondary-foreground" : "border-transparent bg-primary/10 text-primary"
                                )}>
                                    {thread.channel === 'email' ? <Mail className="mr-1 h-3 w-3" /> : <MessageCircle className="mr-1 h-3 w-3" />}
                                    {thread.channel === 'email' ? 'Email' : 'SMS'}
                                </div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </ScrollArea>
    );
}
