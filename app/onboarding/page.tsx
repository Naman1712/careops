'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Building, Mail, Phone, Calendar, FileText, Package,
    Users, Rocket, Check, ChevronRight, ChevronLeft, Globe
} from 'lucide-react';

const STEPS = [
    { id: 1, title: 'Create Workspace', icon: Building },
    { id: 2, title: 'Email & SMS', icon: Mail },
    { id: 3, title: 'Contact Form', icon: Phone },
    { id: 4, title: 'Bookings', icon: Calendar },
    { id: 5, title: 'Forms', icon: FileText },
    { id: 6, title: 'Inventory', icon: Package },
    { id: 7, title: 'Add Staff', icon: Users },
    { id: 8, title: 'Activate', icon: Rocket },
];

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [workspace, setWorkspace] = useState({
        businessName: '', address: '', timezone: 'Asia/Kolkata (IST)', contactEmail: '',
    });
    const [integrations, setIntegrations] = useState({ email: false, sms: false });
    const [contactForm, setContactForm] = useState({ fields: ['name', 'email', 'message'], welcomeMsg: 'Thanks for reaching out! We\'ll get back to you shortly.' });
    const [bookingTypes, setBookingTypes] = useState([
        { name: 'Haircut & Style', duration: '45 min', price: 50 },
        { name: 'Beard Trim', duration: '20 min', price: 25 },
    ]);
    const [newBookingType, setNewBookingType] = useState({ name: '', duration: '', price: '' });
    const [forms, setForms] = useState([
        { name: 'Client Intake Form', linkedTo: 'All Bookings' },
        { name: 'Service Agreement', linkedTo: 'All Bookings' },
    ]);
    const [newForm, setNewForm] = useState({ name: '', linkedTo: 'All Bookings' });
    const [inventory, setInventory] = useState([
        { name: 'Professional Shampoo', qty: 15, threshold: 5 },
    ]);
    const [newItem, setNewItem] = useState({ name: '', qty: '', threshold: '' });
    const [staffInvites, setStaffInvites] = useState<{ email: string; permissions: string[] }[]>([]);
    const [newStaff, setNewStaff] = useState({ email: '', permissions: ['inbox', 'bookings'] });

    const canProceed = () => {
        switch (step) {
            case 1: return workspace.businessName && workspace.contactEmail;
            case 2: return integrations.email || integrations.sms;
            case 3: return contactForm.fields.length > 0;
            case 4: return bookingTypes.length > 0;
            default: return true;
        }
    };

    const handleActivate = () => {
        // Save all workspace data to localStorage
        const config = {
            workspace,
            integrations,
            contactForm,
            bookingTypes,
            forms,
            inventory,
            staff: staffInvites,
            activatedAt: new Date().toISOString(),
            isActive: true,
        };
        localStorage.setItem('careops_workspace', JSON.stringify(config));

        // Log automation event
        const events = JSON.parse(localStorage.getItem('careops_automation_events') || '[]');
        events.push({
            id: `evt_${Date.now()}`,
            type: 'workspace_activated',
            message: `Workspace "${workspace.businessName}" activated successfully`,
            timestamp: new Date().toISOString(),
        });
        localStorage.setItem('careops_automation_events', JSON.stringify(events));

        router.push('/dashboard');
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Top bar */}
            <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">CareOps Setup</span>
                    <Badge variant="outline" className="text-xs">Step {step} of 8</Badge>
                </div>
            </header>

            {/* Step indicator */}
            <div className="max-w-4xl mx-auto px-4 pt-6 pb-2">
                <div className="flex items-center gap-1 overflow-x-auto pb-2">
                    {STEPS.map(s => {
                        const Icon = s.icon;
                        const isActive = s.id === step;
                        const isDone = s.id < step;
                        return (
                            <button
                                key={s.id}
                                onClick={() => s.id <= step && setStep(s.id)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${isActive ? 'bg-blue-600 text-white' : isDone ? 'bg-blue-100 text-blue-700 cursor-pointer' : 'bg-muted text-muted-foreground'}`}
                            >
                                {isDone ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                                <span className="hidden sm:inline">{s.title}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-6">

                {/* STEP 1: Create Workspace */}
                {step === 1 && (
                    <div className="space-y-6">
                        <div><h1 className="text-2xl font-bold">Create Your Workspace</h1><p className="text-muted-foreground">Set up your business profile to get started.</p></div>
                        <Card>
                            <CardContent className="p-6 space-y-4">
                                <div className="grid gap-2"><Label>Business Name *</Label><Input placeholder="Luxe Salon & Spa" value={workspace.businessName} onChange={e => setWorkspace(w => ({ ...w, businessName: e.target.value }))} /></div>
                                <div className="grid gap-2"><Label>Address</Label><Input placeholder="123 Main Street, Suite 100" value={workspace.address} onChange={e => setWorkspace(w => ({ ...w, address: e.target.value }))} /></div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2"><Label>Timezone</Label><Input value={workspace.timezone} onChange={e => setWorkspace(w => ({ ...w, timezone: e.target.value }))} /></div>
                                    <div className="grid gap-2"><Label>Contact Email *</Label><Input type="email" placeholder="hello@business.com" value={workspace.contactEmail} onChange={e => setWorkspace(w => ({ ...w, contactEmail: e.target.value }))} /></div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* STEP 2: Email & SMS */}
                {step === 2 && (
                    <div className="space-y-6">
                        <div><h1 className="text-2xl font-bold">Set Up Communications</h1><p className="text-muted-foreground">Connect at least one channel. Messages will be sent through these.</p></div>
                        <div className="grid gap-4">
                            <Card className={`cursor-pointer transition-all ${integrations.email ? 'ring-2 ring-blue-500' : ''}`} onClick={() => setIntegrations(i => ({ ...i, email: !i.email }))}>
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3">
                                        <Mail className={`h-5 w-5 ${integrations.email ? 'text-blue-600' : 'text-muted-foreground'}`} />
                                        <div><p className="font-medium">Email (SendGrid)</p><p className="text-xs text-muted-foreground">Send confirmations and reminders via email</p></div>
                                    </div>
                                    {integrations.email ? <Badge className="bg-green-100 text-green-700 border-0">Connected</Badge> : <Badge variant="outline">Connect</Badge>}
                                </CardContent>
                            </Card>
                            <Card className={`cursor-pointer transition-all ${integrations.sms ? 'ring-2 ring-purple-500' : ''}`} onClick={() => setIntegrations(i => ({ ...i, sms: !i.sms }))}>
                                <CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3">
                                        <Phone className={`h-5 w-5 ${integrations.sms ? 'text-purple-600' : 'text-muted-foreground'}`} />
                                        <div><p className="font-medium">SMS (Twilio)</p><p className="text-xs text-muted-foreground">Text reminders, confirmations, and updates</p></div>
                                    </div>
                                    {integrations.sms ? <Badge className="bg-green-100 text-green-700 border-0">Connected</Badge> : <Badge variant="outline">Connect</Badge>}
                                </CardContent>
                            </Card>
                        </div>
                        {!integrations.email && !integrations.sms && (
                            <p className="text-sm text-amber-600 font-medium">⚠ At least one channel must be connected to proceed.</p>
                        )}
                    </div>
                )}

                {/* STEP 3: Contact Form */}
                {step === 3 && (
                    <div className="space-y-6">
                        <div><h1 className="text-2xl font-bold">Create Contact Form</h1><p className="text-muted-foreground">This public form lets customers reach out. Submissions auto-create contacts and start conversations.</p></div>
                        <Card>
                            <CardContent className="p-6 space-y-4">
                                <div>
                                    <Label className="text-sm font-medium">Form Fields</Label>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {['name', 'email', 'phone', 'message'].map(f => (
                                            <Badge key={f} variant={contactForm.fields.includes(f) ? 'default' : 'outline'} className="cursor-pointer capitalize"
                                                onClick={() => setContactForm(c => ({
                                                    ...c, fields: c.fields.includes(f) ? c.fields.filter(x => x !== f) : [...c.fields, f]
                                                }))}
                                            >{f}</Badge>
                                        ))}
                                    </div>
                                </div>
                                <div className="grid gap-2">
                                    <Label>Auto-Welcome Message</Label>
                                    <Input value={contactForm.welcomeMsg} onChange={e => setContactForm(c => ({ ...c, welcomeMsg: e.target.value }))} />
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Globe className="h-4 w-4" />
                                    <span>Form will be live at <code className="text-blue-600">/contact</code></span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* STEP 4: Bookings */}
                {step === 4 && (
                    <div className="space-y-6">
                        <div><h1 className="text-2xl font-bold">Set Up Bookings</h1><p className="text-muted-foreground">Define service types, durations, and pricing. A public booking page will be generated.</p></div>
                        <div className="grid gap-3">
                            {bookingTypes.map((bt, i) => (
                                <Card key={i}>
                                    <CardContent className="flex items-center justify-between p-4">
                                        <div><p className="font-medium">{bt.name}</p><p className="text-xs text-muted-foreground">{bt.duration}</p></div>
                                        <span className="font-bold text-emerald-600">${bt.price}</span>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                        <Card className="bg-muted/30"><CardContent className="p-4 space-y-3">
                            <p className="text-sm font-medium">Add Service</p>
                            <div className="grid grid-cols-3 gap-3">
                                <Input placeholder="Service name" value={newBookingType.name} onChange={e => setNewBookingType(b => ({ ...b, name: e.target.value }))} />
                                <Input placeholder="Duration (e.g. 30 min)" value={newBookingType.duration} onChange={e => setNewBookingType(b => ({ ...b, duration: e.target.value }))} />
                                <Input placeholder="Price" type="number" value={newBookingType.price} onChange={e => setNewBookingType(b => ({ ...b, price: e.target.value }))} />
                            </div>
                            <Button size="sm" variant="outline" disabled={!newBookingType.name || !newBookingType.price} onClick={() => {
                                setBookingTypes(prev => [...prev, { name: newBookingType.name, duration: newBookingType.duration || '30 min', price: parseFloat(newBookingType.price) }]);
                                setNewBookingType({ name: '', duration: '', price: '' });
                            }}>Add</Button>
                        </CardContent></Card>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground"><Globe className="h-4 w-4" /><span>Public booking page at <code className="text-blue-600">/book</code></span></div>
                    </div>
                )}

                {/* STEP 5: Forms */}
                {step === 5 && (
                    <div className="space-y-6">
                        <div><h1 className="text-2xl font-bold">Set Up Forms</h1><p className="text-muted-foreground">Define forms to send to clients automatically after booking.</p></div>
                        <div className="grid gap-3">
                            {forms.map((f, i) => (
                                <Card key={i}><CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3"><FileText className="h-5 w-5 text-blue-500" /><div><p className="font-medium">{f.name}</p><p className="text-xs text-muted-foreground">Linked to: {f.linkedTo}</p></div></div>
                                    <Badge variant="outline">Active</Badge>
                                </CardContent></Card>
                            ))}
                        </div>
                        <Card className="bg-muted/30"><CardContent className="p-4 space-y-3">
                            <p className="text-sm font-medium">Add Form</p>
                            <div className="grid grid-cols-2 gap-3">
                                <Input placeholder="Form name" value={newForm.name} onChange={e => setNewForm(f => ({ ...f, name: e.target.value }))} />
                                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={newForm.linkedTo} onChange={e => setNewForm(f => ({ ...f, linkedTo: e.target.value }))}>
                                    <option>All Bookings</option>
                                    {bookingTypes.map(bt => <option key={bt.name}>{bt.name}</option>)}
                                </select>
                            </div>
                            <Button size="sm" variant="outline" disabled={!newForm.name} onClick={() => {
                                setForms(prev => [...prev, { name: newForm.name, linkedTo: newForm.linkedTo }]);
                                setNewForm({ name: '', linkedTo: 'All Bookings' });
                            }}>Add</Button>
                        </CardContent></Card>
                    </div>
                )}

                {/* STEP 6: Inventory */}
                {step === 6 && (
                    <div className="space-y-6">
                        <div><h1 className="text-2xl font-bold">Set Up Inventory</h1><p className="text-muted-foreground">Track items and resources. Get alerts when stock is low.</p></div>
                        <div className="grid gap-3">
                            {inventory.map((item, i) => (
                                <Card key={i}><CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3"><Package className="h-5 w-5 text-orange-500" /><div><p className="font-medium">{item.name}</p><p className="text-xs text-muted-foreground">Qty: {item.qty} · Alert below: {item.threshold}</p></div></div>
                                </CardContent></Card>
                            ))}
                        </div>
                        <Card className="bg-muted/30"><CardContent className="p-4 space-y-3">
                            <p className="text-sm font-medium">Add Item</p>
                            <div className="grid grid-cols-3 gap-3">
                                <Input placeholder="Item name" value={newItem.name} onChange={e => setNewItem(p => ({ ...p, name: e.target.value }))} />
                                <Input placeholder="Quantity" type="number" value={newItem.qty} onChange={e => setNewItem(p => ({ ...p, qty: e.target.value }))} />
                                <Input placeholder="Low-stock threshold" type="number" value={newItem.threshold} onChange={e => setNewItem(p => ({ ...p, threshold: e.target.value }))} />
                            </div>
                            <Button size="sm" variant="outline" disabled={!newItem.name} onClick={() => {
                                setInventory(prev => [...prev, { name: newItem.name, qty: parseInt(newItem.qty) || 0, threshold: parseInt(newItem.threshold) || 5 }]);
                                setNewItem({ name: '', qty: '', threshold: '' });
                            }}>Add</Button>
                        </CardContent></Card>
                    </div>
                )}

                {/* STEP 7: Add Staff */}
                {step === 7 && (
                    <div className="space-y-6">
                        <div><h1 className="text-2xl font-bold">Add Staff</h1><p className="text-muted-foreground">Invite team members and assign permissions.</p></div>
                        <div className="grid gap-3">
                            {staffInvites.map((s, i) => (
                                <Card key={i}><CardContent className="flex items-center justify-between p-4">
                                    <div className="flex items-center gap-3"><Users className="h-5 w-5 text-blue-500" /><div><p className="font-medium">{s.email}</p><p className="text-xs text-muted-foreground">Permissions: {s.permissions.join(', ')}</p></div></div>
                                    <Badge variant="outline">Invited</Badge>
                                </CardContent></Card>
                            ))}
                        </div>
                        <Card className="bg-muted/30"><CardContent className="p-4 space-y-3">
                            <p className="text-sm font-medium">Invite Staff Member</p>
                            <Input placeholder="staff@email.com" value={newStaff.email} onChange={e => setNewStaff(s => ({ ...s, email: e.target.value }))} />
                            <div className="space-y-2"><Label className="text-xs">Permissions</Label><div className="flex flex-wrap gap-2">{['inbox', 'bookings', 'forms', 'inventory'].map(p => (
                                <Badge key={p} variant={newStaff.permissions.includes(p) ? 'default' : 'outline'} className="cursor-pointer capitalize"
                                    onClick={() => setNewStaff(s => ({
                                        ...s, permissions: s.permissions.includes(p) ? s.permissions.filter(x => x !== p) : [...s.permissions, p]
                                    }))}
                                >{p}</Badge>
                            ))}</div></div>
                            <Button size="sm" variant="outline" disabled={!newStaff.email} onClick={() => {
                                setStaffInvites(prev => [...prev, { email: newStaff.email, permissions: newStaff.permissions }]);
                                setNewStaff({ email: '', permissions: ['inbox', 'bookings'] });
                            }}>Invite</Button>
                        </CardContent></Card>
                        <p className="text-sm text-muted-foreground">This step is optional. You can always add staff later from Settings.</p>
                    </div>
                )}

                {/* STEP 8: Activate */}
                {step === 8 && (
                    <div className="space-y-6">
                        <div className="text-center space-y-2">
                            <h1 className="text-2xl font-bold">Ready to Go Live!</h1>
                            <p className="text-muted-foreground">Review your setup and activate your workspace.</p>
                        </div>
                        <Card><CardContent className="p-6 space-y-4">
                            <h3 className="font-semibold text-lg">Pre-Activation Checklist</h3>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Check className={`h-4 w-4 ${workspace.businessName ? 'text-green-600' : 'text-muted-foreground'}`} />
                                    <span className="text-sm">Workspace created: <strong>{workspace.businessName || '—'}</strong></span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Check className={`h-4 w-4 ${integrations.email || integrations.sms ? 'text-green-600' : 'text-red-500'}`} />
                                    <span className="text-sm">Communication: {integrations.email && 'Email'}{integrations.email && integrations.sms && ' + '}{integrations.sms && 'SMS'}{!integrations.email && !integrations.sms && <span className="text-red-500">Not connected</span>}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Check className={`h-4 w-4 ${bookingTypes.length > 0 ? 'text-green-600' : 'text-red-500'}`} />
                                    <span className="text-sm">{bookingTypes.length} booking type(s) configured</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Check className={`h-4 w-4 ${forms.length > 0 ? 'text-green-600' : 'text-muted-foreground'}`} />
                                    <span className="text-sm">{forms.length} form(s) ready</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Check className={`h-4 w-4 ${inventory.length > 0 ? 'text-green-600' : 'text-muted-foreground'}`} />
                                    <span className="text-sm">{inventory.length} inventory item(s)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Check className={`h-4 w-4 ${staffInvites.length > 0 ? 'text-green-600' : 'text-muted-foreground'}`} />
                                    <span className="text-sm">{staffInvites.length} staff member(s) invited</span>
                                </div>
                            </div>
                        </CardContent></Card>
                        <Card className="bg-blue-50 border-blue-200"><CardContent className="p-4 text-sm text-blue-700 space-y-2">
                            <p className="font-medium">Once activated:</p>
                            <ul className="list-disc ml-4 space-y-1">
                                <li>Public contact form goes live at <code>/contact</code></li>
                                <li>Public booking page goes live at <code>/book</code></li>
                                <li>Automation rules start running</li>
                                <li>Staff can log in and manage operations</li>
                            </ul>
                        </CardContent></Card>
                        <Button onClick={handleActivate} className="w-full bg-emerald-600 hover:bg-emerald-700" size="lg" disabled={!workspace.businessName || (!integrations.email && !integrations.sms) || bookingTypes.length === 0}>
                            <Rocket className="mr-2 h-5 w-5" /> Activate Workspace
                        </Button>
                    </div>
                )}

                {/* Navigation */}
                {step < 8 && (
                    <div className="flex justify-between mt-8">
                        <Button variant="outline" disabled={step === 1} onClick={() => setStep(s => s - 1)}>
                            <ChevronLeft className="mr-1 h-4 w-4" /> Back
                        </Button>
                        <Button disabled={!canProceed()} onClick={() => setStep(s => s + 1)}>
                            Next <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
