
export interface Booking {
    id: string;
    client: string;
    service: string;
    date: string;
    time: string;
    status: string;
    location: string;
    createdBy?: string;
    price?: number;
    paymentStatus?: 'paid' | 'unpaid';
}

export const SERVICES = [
    { name: 'Haircut & Style', price: 50 },
    { name: 'Beard Trim', price: 20 },
    { name: 'Hair Coloring', price: 80 },
    { name: 'Manicure', price: 30 },
    { name: 'Full Grooming', price: 60 },
    { name: 'Hair Treatment', price: 40 },
];

export const INITIAL_BOOKINGS: Booking[] = [
    { id: '1', client: 'Alice Smith', service: 'Haircut & Style', date: 'Feb 11, 2026', time: '09:00 AM', status: 'completed', location: 'Main Studio', price: 50, paymentStatus: 'paid' },
    { id: '2', client: 'Bob Jones', service: 'Beard Trim', date: 'Feb 11, 2026', time: '10:30 AM', status: 'in-progress', location: 'Main Studio', price: 20, paymentStatus: 'paid' },
    { id: '3', client: 'Charlie Brown', service: 'Hair Coloring', date: 'Feb 11, 2026', time: '01:00 PM', status: 'confirmed', location: 'Main Studio', price: 80, paymentStatus: 'paid' },
    { id: '4', client: 'Diana Prince', service: 'Manicure', date: 'Feb 11, 2026', time: '03:30 PM', status: 'confirmed', location: 'Room 2', price: 30, paymentStatus: 'unpaid' },
    { id: '5', client: 'John Doe', service: 'Full Grooming', date: 'Feb 12, 2026', time: '10:00 AM', status: 'pending', location: 'Main Studio', price: 60, paymentStatus: 'unpaid' },
    { id: '6', client: 'Eva Green', service: 'Hair Treatment', date: 'Feb 12, 2026', time: '02:00 PM', status: 'confirmed', location: 'Room 2', price: 40, paymentStatus: 'unpaid' },
];

export const MOCK_STATS = {
    todayBookings: 8,
    newLeads: 12,
    pendingForms: 5,
    revenue: 1250,
};
