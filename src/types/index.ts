export interface Product {
    id: string; // Using string (uuid or generated ID)
    nome: string;
    codigo: string;
    categoria: string;
    custo_compra: number;
    preco_venda: number;
    margem_desejada?: number;
    unidade: string;
    fornecedor: string;
    validade_media_dias: number;
    perda_media_percentual: number;
}

export interface StockMovement {
    id: string;
    produto_id: string;
    tipo_movimento: 'entrada' | 'venda' | 'perda' | 'ajuste';
    quantidade: number;
    data: string; // ISO String
    origem: string;
}

export interface Sale {
    id: string;
    produto_id: string;
    quantidade: number;
    preco_venda: number;
    data: string;
    codigo_produto: string;
    setor: string;
}

export interface Purchase {
    id: string;
    produto_id: string;
    quantidade: number;
    data: string;
    fornecedor: string;
}

export interface Loss {
    id: string;
    produto_id: string;
    quantidade: number;
    data: string;
    motivo: string;
}
