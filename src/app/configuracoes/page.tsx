export default function ConfiguracoesPage() {
    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1>Configurações do Sistema</h1>
                    <p>Ajuste os parâmetros globais da aplicação.</p>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem', maxWidth: '600px' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Configurações de alerta dinâmico, metas de perdas e integração sistêmica ficarão aqui.
                </p>
            </div>
        </div>
    );
}
