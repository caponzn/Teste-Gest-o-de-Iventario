import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { StockMovement, Product } from '@/types';
import { randomUUID } from 'crypto';

const FILE_NAME = 'estoque';

// Return calculated current stock for all products or a specific product
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('produto_id');

        const movements = await readDB<StockMovement>(FILE_NAME);
        const products = await readDB<Product>('produtos');

        // Group movements by product
        const stockMap: Record<string, number> = {};

        products.forEach(p => {
            stockMap[p.id] = 0;
        });

        movements.forEach(mov => {
            if (typeof stockMap[mov.produto_id] !== 'undefined') {
                if (mov.tipo_movimento === 'entrada' || mov.tipo_movimento === 'ajuste') {
                    stockMap[mov.produto_id] += mov.quantidade;
                } else if (mov.tipo_movimento === 'venda' || mov.tipo_movimento === 'perda') {
                    stockMap[mov.produto_id] -= mov.quantidade;
                }
            }
        });

        const currentStock = products.map(p => ({
            produto: p,
            quantidadeAtual: stockMap[p.id] || 0
        }));

        if (productId) {
            const match = currentStock.find(item => item.produto.id === productId);
            return NextResponse.json(match || { produto: null, quantidadeAtual: 0 });
        }

        return NextResponse.json(currentStock);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const movements = await readDB<StockMovement>(FILE_NAME);

        const newMovement: StockMovement = {
            ...body,
            id: randomUUID(),
            data: body.data || new Date().toISOString()
        };

        movements.push(newMovement);
        await writeDB(FILE_NAME, movements);

        return NextResponse.json(newMovement, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to record stock movement' }, { status: 500 });
    }
}
