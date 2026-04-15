import { useState } from 'react';
import Financas from './apps/Financas';
import Carro from './apps/Carro';

export default function App() {
  const [aba, setAba] = useState('financas');

  return (
    <div style={{ background: '#0f1117', minHeight: '100vh' }}>
      {/* Conteúdo — com padding no bottom para não ficar atrás da navbar */}
      <div style={{ paddingBottom: 64 }}>
        {aba === 'financas' && <Financas />}
        {aba === 'carro'    && <Carro />}
      </div>

      {/* Bottom Navigation */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: '#141824',
        borderTop: '1px solid #1e2335',
        display: 'flex',
        paddingBottom: 'env(safe-area-inset-bottom)',
        zIndex: 200,
        maxWidth: 480,
        margin: '0 auto',
      }}>
        {[
          { id: 'financas', icon: '💰', label: 'Finanças' },
          { id: 'carro',    icon: '🚗', label: 'Carro' },
        ].map(({ id, icon, label }) => (
          <button
            key={id}
            onClick={() => setAba(id)}
            style={{
              flex: 1,
              padding: '12px 0 10px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              borderTop: aba === id
                ? `2px solid ${id === 'financas' ? '#4ADE80' : '#60A5FA'}`
                : '2px solid transparent',
              marginTop: -1,
              transition: 'all .15s',
            }}
          >
            <span style={{ fontSize: 22 }}>{icon}</span>
            <span style={{
              fontSize: 11,
              fontFamily: "'DM Sans', sans-serif",
              fontWeight: 600,
              color: aba === id
                ? (id === 'financas' ? '#4ADE80' : '#60A5FA')
                : '#64748b',
              letterSpacing: 0.3,
            }}>
              {label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
