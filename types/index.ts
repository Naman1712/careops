export type ChannelType = 'email' | 'sms';
export type Direction = 'inbound' | 'outbound';

// Represents a single message in the UI
export interface ThreadItem {
    id: string;
    type: ChannelType;
    direction: Direction;
    content: string;
    createdAt: string; // ISO string
    status: 'sent' | 'delivered' | 'read' | 'failed';
    senderMetadata?: {
        name: string;
        email?: string;
        phone?: string;
    };
}

// Represents the "State" of a conversation for Automation purposes
export interface ConversationState {
    contactId: string;
    isAutomationPaused: boolean;
    lastStaffReplyAt: string | null;
}

export interface Booking {
    id: string;
    start_time: string;
    end_time: string;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
    contact: {
        name: string;
        email: string;
    };
    service: {
        name: string;
        duration: number;
    };
}
