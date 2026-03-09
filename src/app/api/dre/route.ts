import { NextResponse } from 'next/server';
import { readDB } from '@/lib/db';
import { Product, Sale, Loss } from '@/types';

// DRE Simplificada
// Receita total de vendas
// (-) custo dos produtos vendidos
// (-) perdas estimadas
// = Resultado bruto

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const filter = searchParams.get('filter') || 'geral'; // geral, produto, setor
        const filterId = searchParams.get('id');

        const products = await readDB<Product>('produtos');
        const sales = await readDB<Sale>('vendas');
        const losses = await readDB<Loss>('perdas');

        let relevantSales = sales;
        let relevantLosses = losses;

        if (filter === 'produto' && filterId) {
            relevantSales = sales.filter(s => s.produto_id === filterId);
            relevantLosses = losses.filter(l => l.produto_id === filterId);
        } else if (filter === 'setor' && filterId) {
            relevantSales = sales.filter(s => s.setor === filterId);
            const prdsSetor = products.filter(p => p.categoria === filterId).map(p => p.id);
            relevantLosses = losses.filter(l => prdsSetor.includes(l.produto_id));
        }

        const receitaTotal = relevantSales.reduce((acc, sale) => acc + (sale.quantidade * sale.preco_venda), 0);

        let custoTotal = 0;
        relevantSales.forEach(sale => {
            const p = products.find(prod => prod.id === sale.produto_id);
            if (p) custoTotal += (sale.quantidade * p.custo_compra);
        });

        let perdaTotal = 0;
        relevantLosses.forEach(loss => {
            const p = products.find(prod => prod.id === loss.produto_id);
            if (p) perdaTotal += (loss.quantidade * p.custo_compra);
        });

        const resultadoBruto = receitaTotal - custoTotal - perdaTotal;

        return NextResponse.json({
            receitaTotal,
            custoProdutosVendidos: custoTotal,
            perdasEstimadas: perdaTotal,
            resultadoBruto
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to generate DRE' }, { status: 500 });
    }
}
