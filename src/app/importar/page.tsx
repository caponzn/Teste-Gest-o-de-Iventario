'use client';

import { useState } from 'react';
import { UploadCloud, FileType2, CheckCircle, AlertCircle } from 'lucide-react';

export default function ImportarPDFPage() {
    const [file, setFile] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setStatus('uploading');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (res.ok) {
                setStatus('success');
                setMessage(data.message || 'Dados extraídos com sucesso.');
            } else {
                setStatus('error');
                setMessage(data.error || 'Erro ao processar PDF.');
            }
        } catch (error) {
            setStatus('error');
            setMessage('Erro na conexão. Tente novamente.');
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="mb-6">
                <h1>Importar XML/PDF de Vendas</h1>
                <p>Faça o upload dos relatórios do sistema de PDV para atualização automática do estoque.</p>
            </div>

            <div className="glass-panel" style={{ padding: '3rem', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
                <div style={{
                    border: '2px dashed var(--surface-border)',
                    borderRadius: '16px',
                    padding: '4rem 2rem',
                    background: 'rgba(255,255,255,0.02)',
                    transition: 'border-color 0.3s'
                }}>

                    <FileType2 size={48} style={{ color: 'var(--text-secondary)', margin: '0 auto 1.5rem auto' }} />

                    <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Arraste e solte o arquivo aqui</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Suporta PDF exportado do sistema Frente de Caixa</p>

                    <input
                        type="file"
                        id="pdf-upload"
                        accept=".pdf"
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                    />

                    <label htmlFor="pdf-upload" className="btn-secondary" style={{ display: 'inline-flex' }}>
                        {file ? file.name : 'Procurar Arquivo'}
                    </label>
                </div>

                {file && (
                    <div className="mt-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                        <button
                            className="btn-primary"
                            onClick={handleUpload}
                            disabled={status === 'uploading'}
                            style={{ width: '100%', justifyContent: 'center', padding: '1rem' }}
                        >
                            <UploadCloud size={20} />
                            {status === 'uploading' ? 'Processando dados...' : 'Extrair e Atualizar Estoque'}
                        </button>
                    </div>
                )}

                {status === 'success' && (
                    <div className="mt-4" style={{ padding: '1rem', background: 'var(--success-glow)', color: 'var(--success)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <CheckCircle size={20} />
                        {message}
                    </div>
                )}

                {status === 'error' && (
                    <div className="mt-4" style={{ padding: '1rem', background: 'var(--danger-glow)', color: 'var(--danger)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <AlertCircle size={20} />
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
}
