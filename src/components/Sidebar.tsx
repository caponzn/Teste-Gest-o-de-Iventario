'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    BarChart3,
    Package,
    ShoppingCart,
    FileText,
    Upload,
    Settings,
    Store
} from 'lucide-react';
import styles from './Sidebar.module.css';

const menuItems = [
    { name: 'Dashboard', icon: BarChart3, path: '/' },
    { name: 'Estoque', icon: Package, path: '/estoque' },
    { name: 'Produtos', icon: Store, path: '/produtos' },
    { name: 'Compras', icon: ShoppingCart, path: '/compras' },
    { name: 'Relatórios & DRE', icon: FileText, path: '/relatorios' },
    { name: 'Importar PDFs', icon: Upload, path: '/importar' },
    { name: 'Configurações', icon: Settings, path: '/configuracoes' },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className={`${styles.sidebar} glass-panel`}>
            <div className={styles.header}>
                <div className={styles.logoIcon}>
                    <Store size={28} />
                </div>
                <h2>SuperGestão</h2>
            </div>
            <nav className={styles.nav}>
                {menuItems.map((item) => {
                    const isActive = pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            href={item.path}
                            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                        >
                            <item.icon size={22} />
                            <span className={styles.navText}>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.footer}>
                <p>V 1.0.0</p>
            </div>
        </aside>
    );
}
