import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { Sale, StockMovement } from '@/types';
import { randomUUID } from 'crypto';

const FILE_NAME = 'vendas';

export async function GET() {
    try {
        const sales = await readDB<Sale>(FILE_NAME);
        return NextResponse.json(sales);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch sales' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const sales = await readDB<Sale>(FILE_NAME);

        // Support array of sales or single sale
        const newSales: Sale[] = Array.isArray(body) ? body.map(s => ({ ...s, id: randomUUID() })) : [{ ...body, id: randomUUID() }];

        sales.push(...newSales);
        await writeDB(FILE_NAME, sales);

        // Automatically register stock output for each sale
        const stock = await readDB<StockMovement>('estoque');
        const newMovements = newSales.map(sale => ({
            id: randomUUID(),
            produto_id: sale.produto_id,
            tipo_movimento: 'venda' as const,
            quantidade: sale.quantidade,
            data: sale.data,
            origem: 'Sistema de Vendas'
        }));

        stock.push(...newMovements);
        await writeDB('estoque', stock);

        return NextResponse.json({ success: true, count: newSales.length }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to record sales' }, { status: 500 });
    }
}
