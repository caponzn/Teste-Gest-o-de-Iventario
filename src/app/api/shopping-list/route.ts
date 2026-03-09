import { NextResponse } from 'next/server';
import { readDB } from '@/lib/db';
import { Product, StockMovement, Sale } from '@/types';

export async function GET() {
    try {
        const products = await readDB<Product>('produtos');
        const stockMovements = await readDB<StockMovement>('estoque');
        const sales = await readDB<Sale>('vendas');

        // Calculate current stock
        const stockMap: Record<string, number> = {};
        products.forEach(p => stockMap[p.id] = 0);

        stockMovements.forEach(m => {
            if (typeof stockMap[m.produto_id] !== 'undefined') {
                stockMap[m.produto_id] += (m.tipo_movimento === 'entrada' || m.tipo_movimento === 'ajuste' ? m.quantidade : -m.quantidade);
            }
        });

        // Calculate average daily sales per product based on past sales
        const salesMap: Record<string, number> = {};
        sales.forEach(s => {
            salesMap[s.produto_id] = (salesMap[s.produto_id] || 0) + s.quantidade;
        });

        const recommendations = products.map(p => {
            const currentStock = stockMap[p.id];
            const totalSold = salesMap[p.id] || 0;

            // Super simple demand prediction: if we sold some and stock is less than 50% of what we sold, we need more
            // If we haven't sold any, but stock is < 5, recommend to buy 10
            let qtdRecomendada = 0;

            if (totalSold > 0) {
                if (currentStock < (totalSold * 0.5)) {
                    qtdRecomendada = Math.ceil((totalSold * 1.5) - currentStock); // Safety margin
                }
            } else if (currentStock < 5) {
                qtdRecomendada = 10 - currentStock;
            }

            // Adjustment based on loss
            if (p.perda_media_percentual > 0 && qtdRecomendada > 0) {
                qtdRecomendada = Math.ceil(qtdRecomendada * (1 + (p.perda_media_percentual / 100)));
            }

            return {
                produto_id: p.id,
                nome: p.nome,
                fornecedor: p.fornecedor,
                estoque_atual: currentStock,
                quantidade_recomendada: qtdRecomendada,
                custo_compra: p.custo_compra
            };
        }).filter(r => r.quantidade_recomendada > 0);

        return NextResponse.json(recommendations);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to generate shopping list' }, { status: 500 });
    }
}
