'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/dashboard/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Package, Plus, AlertTriangle, TrendingDown } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

interface InventoryItem {
    id: string;
    name: string;
    sku: string;
    quantity: number;
    threshold: number;
    status: string;
}

function getStockBadge(status: string) {
    switch (status) {
        case 'critical': return <Badge variant="destructive">Critical</Badge>;
        case 'low': return <Badge className="bg-yellow-100 text-yellow-700 border-0">Low Stock</Badge>;
        default: return <Badge className="bg-green-100 text-green-700 border-0">In Stock</Badge>;
    }
}

export default function InventoryPage() {
    const { isOwner } = useAuth();
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ name: '', sku: '', quantity: '', threshold: '' });
    const [lowStockCount, setLowStockCount] = useState(0);

    const loadInventory = useCallback(async () => {
        try {
            const res = await fetch('/api/inventory');
            if (res.ok) {
                const data = await res.json();
                setInventory(data.inventory);
                setLowStockCount(data.lowStockCount);
            }
        } catch {
            // Handle error
        }
    }, []);

    useEffect(() => {
        loadInventory();
    }, [loadInventory]);

    const handleSubmit = async () => {
        if (!form.name || !form.sku || !form.quantity) return;

        await fetch('/api/inventory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
        });

        setForm({ name: '', sku: '', quantity: '', threshold: '' });
        setOpen(false);
        loadInventory();
    };

    const handleUpdateQuantity = async (itemId: string, newQty: number) => {
        await fetch('/api/inventory', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemId, quantity: newQty }),
        });
        loadInventory();
    };

    return (
        <div className="flex flex-col gap-6">
            <Header title="Inventory" />
            <div className="px-6 pb-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold">
                            {isOwner ? 'Inventory Management' : 'Available Products & Supplies'}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {isOwner ? `${inventory.length} items tracked · ${lowStockCount} need attention` : 'Browse items available for your service'}
                        </p>
                    </div>
                    {isOwner && (
                        <Dialog open={open} onOpenChange={setOpen}>
                            <DialogTrigger asChild>
                                <Button><Plus className="mr-2 h-4 w-4" /> Add Item</Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[480px]">
                                <DialogHeader>
                                    <DialogTitle>Add Inventory Item</DialogTitle>
                                    <DialogDescription>Enter the item details and stock quantities.</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="item-name">Item Name *</Label>
                                        <Input id="item-name" placeholder="e.g. Professional Shampoo" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="sku">SKU *</Label>
                                        <Input id="sku" placeholder="e.g. SHP-500" value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="quantity">Quantity *</Label>
                                            <Input id="quantity" type="number" placeholder="e.g. 10" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="threshold">Low Stock Threshold</Label>
                                            <Input id="threshold" type="number" placeholder="e.g. 5" value={form.threshold} onChange={e => setForm(f => ({ ...f, threshold: e.target.value }))} />
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                                    <Button onClick={handleSubmit} disabled={!form.name || !form.sku || !form.quantity}>Add Item</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>

                {isOwner && lowStockCount > 0 && (
                    <Card className="border-yellow-300 bg-yellow-50/50">
                        <CardContent className="flex items-center gap-3 p-4">
                            <AlertTriangle className="h-5 w-5 text-yellow-600" />
                            <div>
                                <p className="text-sm text-yellow-700 font-medium">{lowStockCount} item(s) are below their reorder threshold</p>
                                <p className="text-xs text-yellow-600">Automated alerts have been sent to the owner email</p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-3">
                    {inventory.map((item) => (
                        <Card key={item.id} className={`hover:bg-muted/30 transition-colors ${item.status === 'critical' && isOwner ? 'border-red-200' : ''}`}>
                            <CardContent className="flex items-center justify-between p-4">
                                <div className="flex items-center gap-4">
                                    <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${item.status === 'critical' ? 'bg-red-100' : item.status === 'low' ? 'bg-yellow-100' : 'bg-primary/10'}`}>
                                        <Package className={`h-5 w-5 ${item.status === 'critical' ? 'text-red-600' : item.status === 'low' ? 'text-yellow-600' : 'text-primary'}`} />
                                    </div>
                                    <div>
                                        <p className="font-semibold">{item.name}</p>
                                        {isOwner && <p className="text-xs text-muted-foreground">SKU: {item.sku} · Threshold: {item.threshold}</p>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    {isOwner && (item.status === 'critical' || item.status === 'low') && (
                                        <Button size="sm" variant="outline" className="h-7 text-xs"
                                            onClick={() => handleUpdateQuantity(item.id, item.threshold + 10)}>
                                            <TrendingDown className="h-3 w-3 mr-1" /> Restock
                                        </Button>
                                    )}
                                    <div className="text-right">
                                        <p className="text-lg font-bold">{item.quantity}</p>
                                        <p className="text-xs text-muted-foreground">units</p>
                                    </div>
                                    {getStockBadge(item.status)}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
