'use client';

import { useState, useEffect } from 'react';
import { DollarSign, FileText, ArrowDownRight, ArrowUpRight, Filter } from 'lucide-react';

interface DRE {
    receitaTotal: number;
    custoProdutosVendidos: number;
    perdasEstimadas: number;
    resultadoBruto: number;
}

export default function RelatoriosPage() {
    const [dre, setDre] = useState<DRE>({ receitaTotal: 0, custoProdutosVendidos: 0, perdasEstimadas: 0, resultadoBruto: 0 });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('geral'); // geral, Hortifruti, Açougue

    useEffect(() => {
        fetch('/api/dre?filter=' + filter)
            .then(res => res.json())
            .then(data => {
                setDre(data);
                setLoading(false);
            });
    }, [filter]);

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1>Relatórios & DRE</h1>
                    <p>Demonstrativo de Resultados do Exercício e Análise Financeira.</p>
                </div>
                <div className="flex gap-4 items-center">
                    <div className="flex items-center gap-2" style={{ background: 'var(--surface-color)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--surface-border)' }}>
                        <Filter size={16} color="var(--text-secondary)" />
                        <select
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none' }}
                        >
                            <option value="geral">Visão Geral (Todos)</option>
                            <option value="Hortifruti">Hortifruti</option>
                            <option value="Açougue">Açougue</option>
                            <option value="Padaria">Padaria</option>
                        </select>
                    </div>
                    <button className="btn-primary" onClick={() => window.print()}>
                        <FileText size={18} />
                        Exportar PDF
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 mb-8 mt-4" style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ marginBottom: '2rem', textAlign: 'center', borderBottom: '1px solid var(--surface-border)', paddingBottom: '1rem' }}>
                        DRE Simplificada - {filter === 'geral' ? 'Geral' : 'Setor: ' + filter}
                    </h2>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Carregando dados financeiros...</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontSize: '1.1rem' }}>
                            <div className="flex justify-between items-center" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                <div className="flex items-center gap-2">
                                    <ArrowUpRight size={20} style={{ color: 'var(--success)' }} />
                                    <span>Receita Total Bruta</span>
                                </div>
                                <strong style={{ color: 'var(--success)' }}>R$ {dre.receitaTotal.toFixed(2)}</strong>
                            </div>

                            <div className="flex justify-between items-center" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                <div className="flex items-center gap-2">
                                    <ArrowDownRight size={20} style={{ color: 'var(--danger)' }} />
                                    <span>(-) Custos das Mercadorias (CMV)</span>
                                </div>
                                <strong style={{ color: 'var(--danger)' }}>R$ {dre.custoProdutosVendidos.toFixed(2)}</strong>
                            </div>

                            <div className="flex justify-between items-center" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                <div className="flex items-center gap-2">
                                    <ArrowDownRight size={20} style={{ color: 'var(--warning)' }} />
                                    <span>(-) Perdas e Desperdícios</span>
                                </div>
                                <strong style={{ color: 'var(--warning)' }}>R$ {dre.perdasEstimadas.toFixed(2)}</strong>
                            </div>

                            <div className="flex justify-between items-center mt-4" style={{ padding: '1.5rem', background: 'var(--accent-primary-glow)', borderRadius: '12px', border: '1px solid rgba(59,130,246,0.3)' }}>
                                <div className="flex items-center gap-2" style={{ fontSize: '1.25rem', fontWeight: 600 }}>
                                    <DollarSign size={24} style={{ color: 'var(--accent-primary)' }} />
                                    <span>Resultado Bruto (Lucro)</span>
                                </div>
                                <strong style={{ fontSize: '1.5rem', color: '#fff' }}>R$ {dre.resultadoBruto.toFixed(2)}</strong>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
