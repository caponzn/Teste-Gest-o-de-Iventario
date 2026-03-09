'use client';

import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PackageSearch
} from 'lucide-react';

export default function DashboardPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Visão geral de vendas e estoque do supermercado.</p>
        </div>
        <button className="btn-primary" onClick={() => window.location.href = '/relatorios'}>
          <TrendingUp size={18} />
          Gerar Relatório DRE
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mt-4 mb-4">
        {/* KPI Cards Placeholder */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex justify-between items-center">
            <h3 style={{ color: 'var(--text-secondary)' }}>Faturamento Hoje</h3>
            <DollarSign size={20} style={{ color: 'var(--accent-primary)' }} />
          </div>
          <h2 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>R$ 0,00</h2>
          <p style={{ color: 'var(--success)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <TrendingUp size={16} /> +0% vs ontem
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex justify-between items-center">
            <h3 style={{ color: 'var(--text-secondary)' }}>Lucro Estimado</h3>
            <TrendingUp size={20} style={{ color: 'var(--success)' }} />
          </div>
          <h2 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>R$ 0,00</h2>
          <p style={{ color: 'var(--success)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <TrendingUp size={16} /> +0% vs ontem
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex justify-between items-center">
            <h3 style={{ color: 'var(--text-secondary)' }}>Produtos em Baixa</h3>
            <TrendingDown size={20} style={{ color: 'var(--danger)' }} />
          </div>
          <h2 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>0</h2>
          <p style={{ color: 'var(--danger)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <TrendingDown size={16} /> Requer atenção
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex justify-between items-center">
            <h3 style={{ color: 'var(--text-secondary)' }}>Giro de Estoque</h3>
            <PackageSearch size={20} style={{ color: 'var(--warning)' }} />
          </div>
          <h2 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>0 Dias</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Média ideal: 15 dias
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel" style={{ height: '350px', padding: '1.5rem' }}>
          <h3>Vendas por Setor (Placeholder)</h3>
          {/* Chart will go here */}
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
            Gráfico de Vendas
          </div>
        </div>
        <div className="glass-panel" style={{ height: '350px', padding: '1.5rem' }}>
          <h3>Produtos com Menor Margem</h3>
          <table className="data-table mt-4">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Setor</th>
                <th>Margem</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Sem dados disponíveis</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
