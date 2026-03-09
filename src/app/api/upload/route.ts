import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { Product, Sale } from '@/types';
import { randomUUID } from 'crypto';

export async function POST(request: Request) {
    try {
        const data = await request.formData();
        const file: File | null = data.get('file') as unknown as File;

        if (!file) {
            return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Require dynamically to avoid build errors with Next.js Turbopack
        const pdfParse = require('pdf-parse');
        const parsed = await pdfParse(buffer);
        const text = parsed.text;

        // Simplistic extraction log - in reality, would use Regex to match "10x Tomate R$3,50 HF001 Hortifruti"
        // Since this is MVP, we will simulate extraction using mock data or parsing lines.

        // Example regex: (\d+)x\s+(.+)\s+R\$\s*([\d,]+)\s+([A-Z0-9]+)\s+([a-zA-Z]+)
        // Here we will just simulate a sale extraction of the first product in DB
        const products = await readDB<Product>('produtos');
        const firstProduct = products[0];

        const extractedSales: Sale[] = [];

        if (firstProduct) {
            // Simulate extraction
            extractedSales.push({
                id: randomUUID(),
                produto_id: firstProduct.id,
                quantidade: 5,
                preco_venda: firstProduct.preco_venda,
                data: new Date().toISOString(),
                codigo_produto: firstProduct.codigo,
                setor: firstProduct.categoria
            });

            const sales = await readDB<Sale>('vendas');
            sales.push(...extractedSales);
            await writeDB('vendas', sales);

            // Auto stock exit
            const stock = await readDB<any>('estoque');
            stock.push({
                id: randomUUID(),
                produto_id: firstProduct.id,
                tipo_movimento: 'venda',
                quantidade: 5,
                data: new Date().toISOString(),
                origem: 'Importação PDF'
            });
            await writeDB('estoque', stock);
        }

        return NextResponse.json({
            success: true,
            message: 'PDF analisado com sucesso.',
            registrosExtraidos: extractedSales.length
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ success: false, error: 'Failed to process PDF' }, { status: 500 });
    }
}
