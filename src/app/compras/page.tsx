'use client';

import { useState, useEffect } from 'react';
import { ShoppingCart, CheckCircle, RefreshCcw, X } from 'lucide-react';

interface Recommendation {
    produto_id: string;
    nome: string;
    fornecedor: string;
    estoque_atual: number;
    quantidade_recomendada: number;
    custo_compra: number;
}

export default function ComprasPage() {
    const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Recommendation | null>(null);
    const [formData, setFormData] = useState({ quantidade: 0, custo_unitario: 0 });
    const [saving, setSaving] = useState(false);

    const fetchRecommendations = () => {
        setLoading(true);
        fetch('/api/shopping-list')
            .then(res => res.json())
            .then(data => {
                setRecommendations(data || []);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const handleOpenModal = (item: Recommendation) => {
        setSelectedItem(item);
        setFormData({
            quantidade: item.quantidade_recomendada,
            custo_unitario: item.custo_compra || 0
        });
        setShowModal(true);
    };

    const handleAprovar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedItem) return;

        setSaving(true);
        try {
            const payload = {
                produtos: [
                    {
                        produto_id: selectedItem.produto_id,
                        quantidade: Number(formData.quantidade),
                        custo_unitario: Number(formData.custo_unitario)
                    }
                ]
            };

            const res = await fetch('/api/purchases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                // Remover item approved da lista visualmente ou recarregar
                setRecommendations(prev => prev.filter(r => r.produto_id !== selectedItem.produto_id));
                setShowModal(false);
            } else {
                alert('Erro ao aprovar compra.');
            }
        } catch (err) {
            console.error(err);
            alert('Erro de conexão ao aprovar compra.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="animate-fade-in relative">
            <div className="flex justify-between items-center mb-4 flex-between-responsive">
                <div>
                    <h1>Lista de Compras Inteligente</h1>
                    <p>Sugestões de reposição baseadas no histórico de vendas e validade estimativa.</p>
                </div>
                <button className="btn-secondary" onClick={fetchRecommendations}>
                    <RefreshCcw size={18} />
                    Atualizar Lista
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 mb-8">
                <div className="glass-panel" style={{ padding: '1rem', borderTop: '4px solid var(--accent-primary)' }}>
                    <div className="flex justify-between items-center mb-4 flex-between-responsive">
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ShoppingCart size={20} style={{ color: 'var(--accent-primary)' }} />
                            Itens para Reposição Urgente
                        </h3>
                        <span className="badge warning">{recommendations.length} itens sugeridos</span>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Analisando demanda...</div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Produto</th>
                                        <th>Fornecedor</th>
                                        <th>Estoque Atual</th>
                                        <th>Qtd. Sugerida</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recommendations.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                                <CheckCircle size={32} style={{ color: 'var(--success)', margin: '0 auto 1rem auto' }} />
                                                <br />
                                                Estoque adequado. Nenhuma recomendação de compra no momento.
                                            </td>
                                        </tr>
                                    ) : (
                                        recommendations.map(item => (
                                            <tr key={item.produto_id}>
                                                <td style={{ fontWeight: 500 }}>{item.nome}</td>
                                                <td>{item.fornecedor}</td>
                                                <td>
                                                    <span className="badge danger">{item.estoque_atual}</span>
                                                </td>
                                                <td>
                                                    <span className="badge success" style={{ fontSize: '1.2rem', padding: '0.4rem 0.8rem' }}>+{item.quantidade_recomendada}</span>
                                                </td>
                                                <td>
                                                    <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }} onClick={() => handleOpenModal(item)}>
                                                        Aprovar Compra
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Aprovação de Compra */}
            {showModal && selectedItem && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
                    padding: '1rem'
                }}>
                    <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '500px', background: 'var(--bg-color)', maxHeight: '95vh', overflowY: 'auto' }}>
                        <div className="flex justify-between items-center mb-6">
                            <h2>Confirmar Compra: {selectedItem.nome}</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleAprovar} className="flex-col gap-4">
                            <div className="flex-col gap-2">
                                <label>Quantidade a Comprar</label>
                                <input
                                    required
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={formData.quantidade}
                                    onChange={(e) => setFormData({ ...formData, quantidade: Number(e.target.value) })}
                                />
                            </div>

                            <div className="flex-col gap-2">
                                <label>Custo Unitário Negociado (R$)</label>
                                <input
                                    required
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.custo_unitario}
                                    onChange={(e) => setFormData({ ...formData, custo_unitario: Number(e.target.value) })}
                                />
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Custo base atual: R$ {selectedItem.custo_compra?.toFixed(2) || '0.00'}</p>
                            </div>

                            <div className="flex-col gap-2 p-3 mt-2" style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                                <strong>Valor Total: <span style={{ color: 'var(--success)' }}>R$ {(formData.quantidade * formData.custo_unitario).toFixed(2)}</span></strong>
                            </div>

                            <div className="flex justify-end gap-2 mt-4">
                                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={saving}>
                                    {saving ? 'Aguarde...' : 'Confirmar e Lançar no Estoque'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
