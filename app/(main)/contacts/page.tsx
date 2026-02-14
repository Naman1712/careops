'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Mail, Phone, User, Search, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface Contact {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: string;
    lastContact: string;
    createdAt: string;
    source: string;
}

export default function ContactsPage() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', phone: '' });
    const [searchQuery, setSearchQuery] = useState('');

    const loadContacts = useCallback(async () => {
        try {
            const res = await fetch('/api/contacts');
            if (res.ok) {
                const data = await res.json();
                setContacts(data.contacts);
            }
        } catch {
            // Handle errors silently
        }
    }, []);

    useEffect(() => {
        loadContacts();
    }, [loadContacts]);

    const handleSubmit = async () => {
        if (!form.name || (!form.email && !form.phone)) return;

        await fetch('/api/contacts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: form.name,
                email: form.email,
                phone: form.phone,
                source: 'manual',
            }),
        });

        setForm({ name: '', email: '', phone: '' });
        setOpen(false);
        loadContacts();
    };

    const filteredContacts = contacts.filter(c =>
        !searchQuery ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery)
    );

    const statusCounts = {
        total: contacts.length,
        new: contacts.filter(c => c.status === 'new').length,
        active: contacts.filter(c => c.status === 'active').length,
        archived: contacts.filter(c => c.status === 'archived').length,
    };

    return (
        <div className="flex flex-col gap-6">
            <Header title="Contacts" />
            <div className="px-6 pb-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">All Contacts</h2>
                        <p className="text-sm text-muted-foreground">
                            {statusCounts.total} contacts · {statusCounts.new} new · {statusCounts.active} active
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search contacts..." className="pl-8 w-[250px]" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                        </div>
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button><Plus className="mr-2 h-4 w-4" /> Add Contact</Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[480px]">
                                <DialogHeader>
                                    <DialogTitle>Add New Contact</DialogTitle>
                                    <DialogDescription>Enter the contact details. At least an email or phone is required.</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Full Name *</Label>
                                        <Input id="name" placeholder="e.g. Jane Smith" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" placeholder="e.g. jane@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input id="phone" type="tel" placeholder="e.g. +1 234 567 890" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                                    <Button onClick={handleSubmit} disabled={!form.name || (!form.email && !form.phone)}>Add Contact</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <div className="grid gap-3">
                    {filteredContacts.map((contact) => (
                        <Card key={contact.id} className="hover:bg-muted/30 transition-colors">
                            <CardContent className="flex items-center justify-between p-4">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                        <User className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-semibold">{contact.name}</p>
                                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                                            {contact.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{contact.email}</span>}
                                            {contact.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{contact.phone}</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <span className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(new Date(contact.lastContact), { addSuffix: true })}
                                        </span>
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <Badge variant="outline" className="text-[10px] capitalize">{contact.source?.replace('_', ' ') || 'manual'}</Badge>
                                        </div>
                                    </div>
                                    <Badge
                                        variant={contact.status === 'new' ? 'default' : contact.status === 'archived' ? 'secondary' : 'outline'}
                                        className="capitalize"
                                    >
                                        {contact.status}
                                    </Badge>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href="/inbox"><ExternalLink className="h-3 w-3" /></Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    {filteredContacts.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground">
                            {searchQuery ? 'No contacts match your search.' : 'No contacts yet.'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
