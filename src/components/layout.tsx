import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { dbList } from '../lib/db';
import { Avatar, Icon, Logo, Pill } from './ui';
import type { Role } from '../lib/types';

interface NavItem { to: string; label: string; icon: string; roles?: Role[] }

const NAV: NavItem[] = [
  { to: '/app', label: 'Início', icon: 'inicio' },
  { to: '/app/perfil', label: 'Meu perfil', icon: 'perfil', roles: ['jogador', 'treinador', 'preparador', 'analista', 'olheiro', 'responsavel', 'academia', 'clube'] },
  { to: '/app/atletas', label: 'Atletas', icon: 'atletas', roles: ['academia', 'clube', 'treinador', 'preparador', 'analista', 'olheiro', 'admin'] },
  { to: '/app/academias', label: 'Academias', icon: 'academia', roles: ['academia', 'clube', 'jogador', 'treinador', 'olheiro', 'admin'] },
  { to: '/app/profissionais', label: 'Profissionais', icon: 'equipe', roles: ['academia', 'clube', 'jogador', 'olheiro', 'admin'] },
  { to: '/app/treinamentos', label: 'Treinamentos', icon: 'treinamentos', roles: ['academia', 'clube', 'treinador', 'preparador', 'jogador', 'admin'] },
  { to: '/app/estrategia', label: 'Estratégia', icon: 'estrategia', roles: ['treinador', 'analista', 'academia', 'clube', 'admin'] },
  { to: '/app/prancheta', label: 'Prancheta tática', icon: 'prancheta', roles: ['treinador', 'analista', 'academia', 'clube', 'admin'] },
  { to: '/app/biblioteca', label: 'Biblioteca', icon: 'documentos', roles: ['treinador', 'preparador', 'academia', 'clube', 'admin'] },
  { to: '/app/partidas', label: 'Partidas', icon: 'partidas', roles: ['academia', 'clube', 'treinador', 'analista', 'jogador', 'admin'] },
  { to: '/app/agenda', label: 'Agenda', icon: 'agenda' },
  { to: '/app/avaliacoes', label: 'Avaliações', icon: 'avaliacoes', roles: ['jogador', 'treinador', 'preparador', 'analista', 'academia', 'clube', 'olheiro', 'admin'] },
  { to: '/app/cartas', label: 'Cartas', icon: 'cartas', roles: ['jogador', 'treinador', 'academia', 'clube', 'admin'] },
  { to: '/app/emblemas', label: 'Emblemas', icon: 'emblemas' },
  { to: '/app/uniformes', label: 'Uniformes', icon: 'uniformes', roles: ['jogador', 'academia', 'clube', 'treinador', 'admin'] },
  { to: '/app/olheiros', label: 'Olheiros', icon: 'olheiros', roles: ['olheiro', 'clube', 'admin'] },
  { to: '/app/responsaveis', label: 'Responsáveis', icon: 'perfil', roles: ['responsavel', 'academia', 'clube', 'admin'] },
  { to: '/app/relatorios', label: 'Relatórios', icon: 'relatorios', roles: ['academia', 'clube', 'treinador', 'preparador', 'analista', 'jogador', 'admin'] },
  { to: '/app/notificacoes', label: 'Notificações', icon: 'notificacoes' },
  { to: '/app/configuracoes', label: 'Configurações', icon: 'configuracoes' },
  { to: '/app/admin', label: 'Administração', icon: 'filtragem', roles: ['admin'] },
];

export function AppShell() {
  const { user, signOut, localMode } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('bfc_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!user) return;
    dbList('notifications', { eq: { user_id: user.id } }).then((rows) => {
      setUnread(rows.filter((n) => !n.is_read).length);
    }).catch(() => {});
  }, [user]);

  if (!user) return null;
  const items = NAV.filter((n) => !n.roles || n.roles.includes(user.role) || user.is_admin);
  const bottom = items.slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex flex-col w-64 flex-none border-r border-line bg-surface min-h-screen sticky top-0 h-screen">
        <div className="p-5 border-b border-line">
          <Logo horizontal size={44} />
          <p className="label-caps text-muted mt-2">JOGUE • EVOLUA • CONQUISTE</p>
        </div>
        <nav className="flex-1 overflow-y-auto scroll-thin p-3 space-y-1">
          {items.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/app'}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${isActive ? 'bg-accent text-white' : 'text-tx hover:bg-surface2'}`}>
              <Icon name={n.icon} size={19} />{n.label}
              {n.to === '/app/notificacoes' && unread > 0 && <span className="ml-auto bg-amber text-black text-[11px] font-extrabold rounded-full px-1.5">{unread}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-line">
          <div className="flex items-center gap-3">
            <Avatar src={user.avatar_url} name={user.full_name ?? user.email} size={38} />
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{user.full_name ?? user.email}</p>
              <p className="text-xs text-muted capitalize">{user.role}</p>
            </div>
          </div>
          <button onClick={async () => { await signOut(); navigate('/login'); }} className="mt-3 w-full text-sm font-semibold text-danger hover:bg-danger/10 rounded-xl py-2">Encerrar sessão</button>
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-line px-4 py-3 flex items-center justify-between">
          <Logo horizontal size={34} />
          <div className="flex items-center gap-1">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-lg hover:bg-surface2" aria-label="Alternar tema">
              <Icon name="configuracoes" size={20} />
            </button>
            <NavLink to="/app/notificacoes" className="p-2 rounded-lg hover:bg-surface2 relative" aria-label="Notificações">
              <Icon name="notificacoes" size={20} />
              {unread > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-amber" />}
            </NavLink>
            <NavLink to="/app/perfil" className="ml-1"><Avatar src={user.avatar_url} name={user.full_name ?? user.email} size={34} /></NavLink>
          </div>
        </header>

        {localMode && (
          <div className="bg-amber/15 border-b border-amber/40 text-amber text-xs font-semibold px-4 py-2 text-center">
            Modo local ativo: Supabase não configurado (VITE_SUPABASE_URL/ANON_KEY). Os dados ficam neste dispositivo. Configure o .env para usar o banco real.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-6 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Bottom nav mobile */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-line flex justify-around px-1 pb-[env(safe-area-inset-bottom)]">
          {bottom.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/app'}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 px-2 text-[10px] font-bold ${isActive ? 'text-accent2' : 'text-muted'}`}>
              <Icon name={n.icon} size={21} />{n.label.split(' ')[0]}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function PublicHeader() {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40 bg-bg/90 backdrop-blur border-b border-line">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <button onClick={() => navigate('/')} className="flex items-center gap-2"><Logo horizontal size={36} /></button>
        <nav className="hidden sm:flex items-center gap-5 text-sm font-semibold">
          <button onClick={() => navigate('/sobre')} className="hover:text-accent2">Sobre o projeto</button>
          <button onClick={() => navigate('/login')} className="hover:text-accent2">Entrar</button>
          <button onClick={() => navigate('/cadastro')} className="bg-accent text-white px-4 py-2 rounded-xl hover:bg-accent2">Criar conta</button>
        </nav>
        <button onClick={() => navigate('/login')} className="sm:hidden text-sm font-bold text-accent2">Entrar</button>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-line mt-16">
      <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Logo horizontal size={40} />
        <p className="text-muted text-sm text-center">BAIRRO FC — Seu futebol medido, registrado e reconhecido.<br />JOGUE • EVOLUA • CONQUISTE</p>
        <p className="text-muted text-xs">© {new Date().getFullYear()} BAIRRO FC</p>
      </div>
    </footer>
  );
}

export function RolePill({ role }: { role: Role }) {
  return <Pill tone="info">{role}</Pill>;
}
