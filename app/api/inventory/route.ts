/**
 * Inventory API
 * GET  /api/inventory — List all inventory items
 * POST /api/inventory — Add new item
 * PATCH /api/inventory — Update item quantity
 */

import { NextResponse } from 'next/server';
import { db, type InventoryItem } from '@/lib/db';
import { automationEngine } from '@/lib/automation-engine';

function calculateStatus(qty: number, threshold: number): 'critical' | 'low' | 'ok' {
  if (qty <= threshold * 0.4) return 'critical';
  if (qty <= threshold) return 'low';
  return 'ok';
}

export async function GET() {
  // Re-calculate statuses
  db.inventory.forEach(item => {
    item.status = calculateStatus(item.quantity, item.threshold);
  });

  const lowStockCount = db.inventory.filter(i => i.status === 'critical' || i.status === 'low').length;

  return NextResponse.json({
    inventory: db.inventory,
    total: db.inventory.length,
    lowStockCount,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, sku, quantity, threshold } = body;

    if (!name || !sku) {
      return NextResponse.json({ error: 'Name and SKU are required' }, { status: 400 });
    }

    const qty = parseInt(quantity) || 0;
    const thresh = parseInt(threshold) || 5;
    const status = calculateStatus(qty, thresh);

    const item: InventoryItem = {
      id: `inv_${Date.now()}`,
      name,
      sku,
      quantity: qty,
      threshold: thresh,
      status,
      lastUpdated: new Date().toISOString(),
    };

    db.inventory.unshift(item);

    // Trigger automation if low stock
    if (status === 'critical' || status === 'low') {
      await automationEngine.processEvent({
        trigger: 'inventory_low',
        data: { itemName: name, currentQty: qty, threshold: thresh },
      });
    }

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Error creating inventory item:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { itemId, quantity } = body;

    const item = db.inventory.find(i => i.id === itemId);
    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    item.quantity = parseInt(quantity) || item.quantity;
    item.status = calculateStatus(item.quantity, item.threshold);
    item.lastUpdated = new Date().toISOString();

    // Trigger automation if low stock
    if (item.status === 'critical' || item.status === 'low') {
      await automationEngine.processEvent({
        trigger: 'inventory_low',
        data: { itemName: item.name, currentQty: item.quantity, threshold: item.threshold },
      });
    }

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Error updating inventory:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
