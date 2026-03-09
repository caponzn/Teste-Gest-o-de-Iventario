'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { Product } from '@/types';

export default function ProdutosPage() {
    const [produtos, setProdutos] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const initialFormState = {
        nome: '',
        codigo: '',
        categoria: 'Hortifruti',
        custo_compra: 0,
        preco_venda: 0,
        unidade: 'un',
        fornecedor: '',
        validade_media_dias: 0,
        perda_media_percentual: 0
    };

    const [formData, setFormData] = useState<Omit<Product, 'id' | 'data_cadastro'>>(initialFormState);

    const fetchProdutos = () => {
        setLoading(true);
        fetch('/api/products')
            .then(res => res.json())
            .then(data => {
                setProdutos(data || []);
                setLoading(false);
            });
    }

    useEffect(() => {
        fetchProdutos();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: ['custo_compra', 'preco_venda', 'validade_media_dias', 'perda_media_percentual'].includes(name)
                ? Number(value) : value
        }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const url = editingId ? `/api/products/${editingId}` : '/api/products';
            const method = editingId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                fetchProdutos();
                closeModal();
            } else {
                alert('Erro ao salvar produto.');
            }
        } catch (err) {
            console.error(err);
            alert('Erro de conexão.');
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (p: Product) => {
        setEditingId(p.id);
        setFormData({
            nome: p.nome,
            codigo: p.codigo,
            categoria: p.categoria,
            custo_compra: p.custo_compra,
            preco_venda: p.preco_venda,
            unidade: p.unidade,
            fornecedor: p.fornecedor,
            validade_media_dias: p.validade_media_dias,
            perda_media_percentual: p.perda_media_percentual
        });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este produto?')) return;
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setProdutos(prev => prev.filter(p => p.id !== id));
            } else {
                alert('Erro ao excluir produto.');
            }
        } catch (err) {
            console.error(err);
            alert('Erro de conexão.');
        }
    }

    const openCreateModal = () => {
        setEditingId(null);
        setFormData(initialFormState);
        setShowModal(true);
    }

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData(initialFormState);
    }

    return (
        <div className="animate-fade-in relative">
            <div className="flex justify-between items-center mb-4 flex-between-responsive">
                <div>
                    <h1>Produtos</h1>
                    <p>Gerencie o cadastro de produtos do supermercado.</p>
                </div>
                <button className="btn-primary" onClick={openCreateModal}>
                    <Plus size={18} />
                    Novo Produto
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '1rem' }}>
                {loading && produtos.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Carregando produtos...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Nome</th>
                                    <th>Setor</th>
                                    <th>Custo</th>
                                    <th>Preço Venda</th>
                                    <th>Margem</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {produtos.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                            Nenhum produto cadastrado.
                                        </td>
                                    </tr>
                                ) : (
                                    produtos.map(p => {
                                        const margemStr = p.preco_venda > 0
                                            ? (((p.preco_venda - p.custo_compra) / p.preco_venda) * 100).toFixed(1) + '%'
                                            : '0%';

                                        return (
                                            <tr key={p.id}>
                                                <td>{p.codigo}</td>
                                                <td style={{ fontWeight: 500 }}>{p.nome}</td>
                                                <td><span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>{p.categoria}</span></td>
                                                <td>R$ {p.custo_compra.toFixed(2)}</td>
                                                <td>R$ {p.preco_venda.toFixed(2)}</td>
                                                <td><span className="badge success">{margemStr}</span></td>
                                                <td>
                                                    <div className="flex gap-2">
                                                        <button className="btn-secondary" style={{ padding: '0.4rem', borderRadius: '6px' }} onClick={() => handleEdit(p)} title="Editar Produto">
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button className="btn-danger" style={{ padding: '0.4rem', borderRadius: '6px' }} onClick={() => handleDelete(p.id)} title="Excluir Produto">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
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

            {/* Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
                    padding: '1rem'
                }}>
                    <div className="glass-panel" style={{ padding: '2rem', width: '100%', maxWidth: '600px', background: 'var(--bg-color)', maxHeight: '95vh', overflowY: 'auto' }}>
                        <div className="flex justify-between items-center mb-6">
                            <h2>{editingId ? 'Editar Produto' : 'Cadastrar Novo Produto'}</h2>
                            <button type="button" onClick={closeModal} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
                            <div className="col-span-2 flex-col gap-2">
                                <label>Nome do Produto</label>
                                <input required name="nome" value={formData.nome} onChange={handleInputChange} placeholder="Ex: Maçã Gala" />
                            </div>

                            <div className="flex-col gap-2">
                                <label>Código</label>
                                <input required name="codigo" value={formData.codigo} onChange={handleInputChange} placeholder="Ex: HF012" />
                            </div>

                            <div className="flex-col gap-2">
                                <label>Setor / Categoria</label>
                                <select name="categoria" value={formData.categoria} onChange={handleInputChange}>
                                    <option value="Hortifruti">Hortifruti</option>
                                    <option value="Açougue">Açougue</option>
                                    <option value="Padaria">Padaria</option>
                                    <option value="Frios e laticínios">Frios e Laticínios</option>
                                </select>
                            </div>

                            <div className="flex-col gap-2">
                                <label>Custo de Compra (R$)</label>
                                <input required type="number" step="0.01" name="custo_compra" value={formData.custo_compra} onChange={handleInputChange} />
                            </div>

                            <div className="flex-col gap-2">
                                <label>Preço de Venda (R$)</label>
                                <input required type="number" step="0.01" name="preco_venda" value={formData.preco_venda} onChange={handleInputChange} />
                            </div>

                            <div className="flex-col gap-2">
                                <label>Unidade</label>
                                <select name="unidade" value={formData.unidade} onChange={handleInputChange}>
                                    <option value="un">Unidade (un)</option>
                                    <option value="kg">Quilo (kg)</option>
                                    <option value="g">Grama (g)</option>
                                    <option value="L">Litro (L)</option>
                                </select>
                            </div>

                            <div className="flex-col gap-2">
                                <label>Fornecedor</label>
                                <input required name="fornecedor" value={formData.fornecedor} onChange={handleInputChange} placeholder="Ex: Fazenda Boa Esperança" />
                            </div>

                            <div className="flex-col gap-2">
                                <label>Validade Média (Dias)</label>
                                <input required type="number" name="validade_media_dias" value={formData.validade_media_dias} onChange={handleInputChange} />
                            </div>

                            <div className="flex-col gap-2">
                                <label>Perda Média (%)</label>
                                <input required type="number" name="perda_media_percentual" value={formData.perda_media_percentual} onChange={handleInputChange} />
                            </div>

                            <div className="col-span-2 flex justify-end gap-2 mt-4" style={{ gridColumn: 'span 2' }}>
                                <button type="button" className="btn-secondary" onClick={closeModal} style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', border: '1px solid var(--surface-border)', background: 'transparent', color: 'white', cursor: 'pointer' }}>Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={saving}>
                                    {saving ? 'Salvando...' : 'Salvar Produto'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
