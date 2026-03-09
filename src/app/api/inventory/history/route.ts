import { NextResponse } from 'next/server';
import { readDB } from '@/lib/db';
import { StockMovement } from '@/types';

const FILE_NAME = 'estoque';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('produto_id');

        const movements = await readDB<StockMovement>(FILE_NAME);

        if (productId) {
            const productMovements = movements.filter(m => m.produto_id === productId);
            return NextResponse.json(productMovements);
        }

        return NextResponse.json(movements);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch inventory history' }, { status: 500 });
    }
}
