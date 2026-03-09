'use client';

import { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, AlertTriangle, X } from 'lucide-react';
import { Product, StockMovement } from '@/types';

interface StockItem {
    produto: Product;
    quantidadeAtual: number;
}

export default function EstoquePage() {
    const [estoque, setEstoque] = useState<StockItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [showMovModal, setShowMovModal] = useState(false);
    const [movTipo, setMovTipo] = useState<'entrada' | 'saida' | 'perda'>('entrada');
    const [saving, setSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        produto_id: '',
        quantidade: '',
        motivo: ''
    });

    // History Modal State
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [selectedHistoryProduto, setSelectedHistoryProduto] = useState<Product | null>(null);
    const [historyData, setHistoryData] = useState<StockMovement[]>([]);

    const fetchEstoque = () => {
        setLoading(true);
        fetch('/api/inventory')
            .then(res => res.json())
            .then(data => {
                setEstoque(data || []);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchEstoque();
    }, []);

    const handleOpenMovModal = (tipo: 'entrada' | 'saida' | 'perda') => {
        setMovTipo(tipo);
        setFormData({ produto_id: estoque.length > 0 ? estoque[0].produto.id : '', quantidade: '', motivo: '' });
        setShowMovModal(true);
    };

    const handleMovSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const body = {
                produto_id: formData.produto_id,
                quantidade: Number(formData.quantidade),
                tipo_movimento: movTipo,
                data: new Date().toISOString()
            };

            const res = await fetch('/api/inventory', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                fetchEstoque();
                setShowMovModal(false);
            } else {
                alert('Erro ao registrar movimentação.');
            }
        } catch (err) {
            console.error(err);
            alert('Erro de conexão.');
        } finally {
            setSaving(false);
        }
    };

    const handleOpenHistory = async (produto: Product) => {
        setSelectedHistoryProduto(produto);
        setShowHistoryModal(true);
        setHistoryLoading(true);

        try {
            const res = await fetch(`/api/inventory/history?produto_id=${produto.id}`);
            if (res.ok) {
                const data = await res.json();
                setHistoryData(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setHistoryLoading(false);
        }
    };

    return (
        <div className="animate-fade-in relative">
            <div className="flex justify-between items-center mb-4 flex-between-responsive">
                <div>
                    <h1>Controle de Estoque</h1>
                    <p>Monitore os níveis de estoque e registre movimentações.</p>
                </div>
                <div className="flex gap-2">
                    <button className="btn-secondary" onClick={() => handleOpenMovModal('saida')}>
                        <ArrowDownLeft size={18} style={{ color: 'var(--danger)' }} />
                        Registrar Saída/Perda
                    </button>
                    <button className="btn-primary" onClick={() => handleOpenMovModal('entrada')}>
                        <ArrowUpRight size={18} />
                        Registrar Entrada
                    </button>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1rem' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Carregando estoque...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Produto</th>
                                    <th>Setor</th>
                                    <th>Quantidade Atual</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {estoque.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                            Nenhum registro de estoque.
                                        </td>
                                    </tr>
                                ) : (
                                    estoque.map(item => {
                                        const statusClass = item.quantidadeAtual <= 5 ? 'danger' : (item.quantidadeAtual <= 15 ? 'warning' : 'success');
                                        const statusText = item.quantidadeAtual <= 5 ? 'Crítico' : (item.quantidadeAtual <= 15 ? 'Atenção' : 'Adequado');

                                        return (
                                            <tr key={item.produto.id}>
                                                <td style={{ fontWeight: 500 }}>{item.produto.nome}</td>
                                                <td>{item.produto.categoria}</td>
                                                <td style={{ fontSize: '1.1rem', fontWeight: 600 }}>
                                                    {item.quantidadeAtual} <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 400 }}>{item.produto.unidade}</span>
                                                </td>
                                                <td>
                                                    <span className={`badge ${statusClass}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                        {statusClass === 'danger' && <AlertTriangle size={12} />}
                                                        {statusText}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => handleOpenHistory(item.produto)}>
                                                        Ver Histórico
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal de Movimentação */}
            {showMovModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
                    padding: '1rem'
                }}>
                    <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '500px', background: 'var(--bg-color)' }}>
                        <div className="flex justify-between items-center mb-6">
                            <h2>{movTipo === 'entrada' ? 'Registrar Entrada' : 'Registrar Saída/Perda'}</h2>
                            <button onClick={() => setShowMovModal(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleMovSubmit} className="flex-col gap-4">
                            <div className="flex-col gap-2">
                                <label>Tipo de Movimentação</label>
                                <select
                                    value={movTipo}
                                    onChange={(e) => setMovTipo(e.target.value as any)}
                                    disabled={movTipo === 'entrada'}
                                >
                                    {movTipo === 'entrada' ? (
                                        <option value="entrada">Entrada</option>
                                    ) : (
                                        <>
                                            <option value="saida">Saída (Ajuste)</option>
                                            <option value="perda">Perda</option>
                                            <option value="venda">Venda (Manual)</option>
                                        </>
                                    )}
                                </select>
                            </div>

                            <div className="flex-col gap-2">
                                <label>Produto</label>
                                <select required value={formData.produto_id} onChange={(e) => setFormData({ ...formData, produto_id: e.target.value })}>
                                    <option value="" disabled>Selecione um produto</option>
                                    {estoque.map(item => (
                                        <option key={item.produto.id} value={item.produto.id}>
                                            {item.produto.nome} (Estoque: {item.quantidadeAtual} {item.produto.unidade})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex-col gap-2">
                                <label>Quantidade</label>
                                <input required type="number" step="0.01" min="0.01" value={formData.quantidade} onChange={(e) => setFormData({ ...formData, quantidade: e.target.value })} />
                            </div>

                            <div className="flex justify-end gap-2 mt-4">
                                <button type="button" className="btn-secondary" onClick={() => setShowMovModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={saving}>
                                    {saving ? 'Registrando...' : 'Registrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Histórico */}
            {showHistoryModal && selectedHistoryProduto && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
                    padding: '1rem'
                }}>
                    <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '600px', background: 'var(--bg-color)', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2>Histórico de Movimentações</h2>
                                <p style={{ fontSize: '0.9rem' }}>Produto: {selectedHistoryProduto.nome}</p>
                            </div>
                            <button onClick={() => setShowHistoryModal(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{ overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
                            {historyLoading ? (
                                <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Carregando histórico...</p>
                            ) : historyData.length === 0 ? (
                                <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Nenhuma movimentação registrada.</p>
                            ) : (
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Data</th>
                                            <th>Tipo</th>
                                            <th>Qtd</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {historyData.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()).map(mov => (
                                            <tr key={mov.id}>
                                                <td>{new Date(mov.data).toLocaleString()}</td>
                                                <td>
                                                    <span className={`badge ${mov.tipo_movimento === 'entrada' ? 'success' : (mov.tipo_movimento === 'perda' ? 'danger' : 'warning')}`}>
                                                        {mov.tipo_movimento.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td style={{ fontWeight: 600 }}>{mov.quantidade}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
