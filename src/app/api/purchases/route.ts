import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { Purchase, StockMovement } from '@/types';
import { randomUUID } from 'crypto';

const FILE_NAME = 'compras';

export async function GET() {
    try {
        const purchases = await readDB<Purchase>(FILE_NAME);
        return NextResponse.json(purchases);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch purchases' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const purchases = await readDB<Purchase>(FILE_NAME);

        const newPurchase: Purchase = {
            ...body,
            id: randomUUID(),
            data: body.data || new Date().toISOString()
        };

        purchases.push(newPurchase);
        await writeDB(FILE_NAME, purchases);

        // Auto update stock with "entrada"
        const stock = await readDB<StockMovement>('estoque');
        stock.push({
            id: randomUUID(),
            produto_id: newPurchase.produto_id,
            tipo_movimento: 'entrada',
            quantidade: newPurchase.quantidade,
            data: newPurchase.data,
            origem: 'Registro de Compra'
        });
        await writeDB('estoque', stock);

        return NextResponse.json(newPurchase, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to record purchase' }, { status: 500 });
    }
}
