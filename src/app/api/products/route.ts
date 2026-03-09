import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { Product } from '@/types';
import { randomUUID } from 'crypto';

const FILE_NAME = 'produtos';

export async function GET() {
    try {
        const products = await readDB<Product>(FILE_NAME);
        return NextResponse.json(products);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const products = await readDB<Product>(FILE_NAME);

        const newProduct: Product = {
            ...body,
            id: randomUUID(),
        };

        products.push(newProduct);
        await writeDB(FILE_NAME, products);

        // Also create initial stock entry
        const stock = await readDB<any>('estoque');
        stock.push({
            id: randomUUID(),
            produto_id: newProduct.id,
            tipo_movimento: 'entrada',
            quantidade: 0,
            data: new Date().toISOString(),
            origem: 'Cadastro Inicial'
        });
        await writeDB('estoque', stock);

        return NextResponse.json(newProduct, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
    }
}
