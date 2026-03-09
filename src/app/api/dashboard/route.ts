import { NextResponse } from 'next/server';
import { readDB } from '@/lib/db';
import { Product, Sale, StockMovement, Loss } from '@/types';

export async function GET() {
    try {
        const products = await readDB<Product>('produtos');
        const sales = await readDB<Sale>('vendas');
        const stockMovements = await readDB<StockMovement>('estoque');
        const losses = await readDB<Loss>('perdas');

        // Basic aggregations
        const faturamentoTotal = sales.reduce((acc, sale) => acc + (sale.quantidade * sale.preco_venda), 0);

        // Lucro Estimado (Receita - Custo)
        let custoTotal = 0;
        sales.forEach(sale => {
            const product = products.find(p => p.id === sale.produto_id);
            if (product) {
                custoTotal += (sale.quantidade * product.custo_compra);
            }
        });
        const lucroEstimado = faturamentoTotal - custoTotal;

        // Estoque Baixo (Current stock mapping)
        const stockMap: Record<string, number> = {};
        products.forEach(p => stockMap[p.id] = 0);
        stockMovements.forEach(m => {
            if (typeof stockMap[m.produto_id] !== 'undefined') {
                stockMap[m.produto_id] += (m.tipo_movimento === 'entrada' || m.tipo_movimento === 'ajuste' ? m.quantidade : -m.quantidade);
            }
        });

        const produtosEmBaixa = Object.values(stockMap).filter(qty => qty <= 5).length; // < 5 warning

        // Vendas por setor
        const vendasPorSetor = sales.reduce((acc: any, sale) => {
            acc[sale.setor] = (acc[sale.setor] || 0) + (sale.quantidade * sale.preco_venda);
            return acc;
        }, {});

        const chartData = Object.keys(vendasPorSetor).map(key => ({
            name: key,
            value: vendasPorSetor[key]
        }));

        // Produtos Menor Margem
        const margens = products.map(p => {
            const margem = p.preco_venda > 0 ? ((p.preco_venda - p.custo_compra) / p.preco_venda) * 100 : 0;
            return {
                id: p.id,
                nome: p.nome,
                setor: p.categoria,
                margem
            };
        }).sort((a, b) => a.margem - b.margem).slice(0, 5);

        return NextResponse.json({
            faturamentoTotal,
            lucroEstimado,
            produtosEmBaixa,
            giroEstoqueDias: 15, // placeholder
            chartData,
            margens
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to aggregate dashboard data' }, { status: 500 });
    }
}
