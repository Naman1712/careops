'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Send, Phone, Video, MoreVertical, AlertOctagon } from 'lucide-react';
import { format } from 'date-fns';
import { ThreadItem } from '@/types';

interface ThreadViewProps {
    contactId?: string; // Made optional to fix lint error if not used, or just keeping it in interface but unused
    contactName: string;
    messages: ThreadItem[];
    onSendMessage: (content: string) => void;
    isAutomationPaused: boolean;
}

export function ThreadView({ contactName, messages, onSendMessage, isAutomationPaused }: ThreadViewProps) {
    const [replyContent, setReplyContent] = useState('');

    const handleSend = () => {
        if (!replyContent.trim()) return;
        onSendMessage(replyContent);
        setReplyContent('');
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-3">
                    <Avatar>
                        <AvatarFallback>{contactName.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h2 className="text-lg font-semibold">{contactName}</h2>
                        {isAutomationPaused && (
                            <span className="text-xs text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                <AlertOctagon className="h-3 w-3" />
                                Automation Paused
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon"><Phone className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Video className="h-4 w-4" /></Button>
                    <Separator orientation="vertical" className="h-6" />
                    <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                </div>
            </div>

            {/* Message List */}
            <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[70%] rounded-lg p-3 text-sm ${msg.direction === 'outbound'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'
                                    }`}
                            >
                                <p>{msg.content}</p>
                                <div className={`text-[10px] mt-1 opacity-70 ${msg.direction === 'outbound' ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                                    {format(new Date(msg.createdAt), 'h:mm a')} • {msg.type}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t bg-background">
                {!isAutomationPaused && (
                    <div className="mb-2 text-xs text-muted-foreground bg-muted p-2 rounded flex items-center gap-2">
                        <AlertOctagon className="h-3 w-3" />
                        Replying will automatically <strong>pause automation</strong> for this contact.
                    </div>
                )}
                <div className="flex gap-2">
                    <Textarea
                        placeholder="Type your message..."
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="min-h-[80px]"
                    />
                    <Button size="icon" className="h-[80px] w-[80px]" onClick={handleSend}>
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Send</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
