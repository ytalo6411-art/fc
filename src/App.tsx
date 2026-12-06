import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { AppShell } from './components/layout';
import { ErrorState, Loading } from './components/ui';
import type { Role } from './lib/types';

/* Code-splitting por rota: carrega só o necessário (performance em Android de entrada). */
const Landing = lazy(() => import('./pages/Public').then((m) => ({ default: m.Landing })));
const Sobre = lazy(() => import('./pages/Public').then((m) => ({ default: m.Sobre })));
const Login = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Login })));
const Cadastro = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Cadastro })));
const Recuperar = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Recuperar })));
const Redefinir = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Redefinir })));
const ConfirmarEmail = lazy(() => import('./pages/Auth').then((m) => ({ default: m.ConfirmarEmail })));
const Onboarding = lazy(() => import('./pages/Onboarding').then((m) => ({ default: m.Onboarding })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Perfil = lazy(() => import('./pages/Perfil').then((m) => ({ default: m.Perfil })));
const Atletas = lazy(() => import('./pages/Atletas').then((m) => ({ default: m.Atletas })));
const AtletaDetalhe = lazy(() => import('./pages/Atletas').then((m) => ({ default: m.AtletaDetalhe })));
const Academias = lazy(() => import('./pages/Academias').then((m) => ({ default: m.Academias })));
const AcademiaDetalhe = lazy(() => import('./pages/Academias').then((m) => ({ default: m.AcademiaDetalhe })));
const Profissionais = lazy(() => import('./pages/Academias').then((m) => ({ default: m.Profissionais })));
const Treinamentos = lazy(() => import('./pages/Treinamentos').then((m) => ({ default: m.Treinamentos })));
const Estrategia = lazy(() => import('./pages/Estrategia').then((m) => ({ default: m.Estrategia })));
const Prancheta = lazy(() => import('./pages/Prancheta').then((m) => ({ default: m.Prancheta })));
const Biblioteca = lazy(() => import('./pages/Biblioteca').then((m) => ({ default: m.Biblioteca })));
const Partidas = lazy(() => import('./pages/Partidas').then((m) => ({ default: m.Partidas })));
const Agenda = lazy(() => import('./pages/Agenda').then((m) => ({ default: m.Agenda })));
const Avaliacoes = lazy(() => import('./pages/Avaliacoes').then((m) => ({ default: m.Avaliacoes })));
const Cartas = lazy(() => import('./pages/Cartas').then((m) => ({ default: m.Cartas })));
const Emblemas = lazy(() => import('./pages/Emblemas').then((m) => ({ default: m.Emblemas })));
const Uniformes = lazy(() => import('./pages/Uniformes').then((m) => ({ default: m.Uniformes })));
const Olheiros = lazy(() => import('./pages/Olheiros').then((m) => ({ default: m.Olheiros })));
const Responsaveis = lazy(() => import('./pages/Responsaveis').then((m) => ({ default: m.Responsaveis })));
const Relatorios = lazy(() => import('./pages/Relatorios').then((m) => ({ default: m.Relatorios })));
const Notificacoes = lazy(() => import('./pages/Notificacoes').then((m) => ({ default: m.Notificacoes })));
const Configuracoes = lazy(() => import('./pages/Configuracoes').then((m) => ({ default: m.Configuracoes })));
const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading label="Verificando sessão..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!user.onboarding_done && location.pathname !== '/app/onboarding') {
    return <Navigate to="/app/onboarding" replace />;
  }
  return <>{children}</>;
}

function RequireRole({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;
  if (!roles.includes(user.role) && !user.is_admin) {
    return <ErrorState message="Você não tem permissão para acessar esta área." />;
  }
  return <>{children}</>;
}

const guard = (roles: Role[], el: React.ReactNode) => <RequireRole roles={roles}>{el}</RequireRole>;

function AppRoutes() {
  return (
    <Suspense fallback={<Loading label="Carregando..." />}>
    <Routes>
      {/* públicas */}
      <Route path="/" element={<Landing />} />
      <Route path="/sobre" element={<Sobre />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/recuperar" element={<Recuperar />} />
      <Route path="/redefinir" element={<Redefinir />} />
      <Route path="/confirmar-email" element={<ConfirmarEmail />} />

      {/* privadas */}
      <Route path="/app" element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="onboarding" element={<Onboarding />} />
        <Route path="perfil" element={<Perfil />} />
        <Route path="atletas" element={guard(['academia', 'clube', 'treinador', 'preparador', 'analista', 'olheiro'], <Atletas />)} />
        <Route path="atletas/:id" element={<AtletaDetalhe />} />
        <Route path="academias" element={<Academias />} />
        <Route path="academias/:id" element={<AcademiaDetalhe />} />
        <Route path="profissionais" element={<Profissionais />} />
        <Route path="treinamentos" element={guard(['academia', 'clube', 'treinador', 'preparador', 'jogador'], <Treinamentos />)} />
        <Route path="estrategia" element={guard(['treinador', 'analista', 'academia', 'clube'], <Estrategia />)} />
        <Route path="prancheta" element={guard(['treinador', 'analista', 'academia', 'clube'], <Prancheta />)} />
        <Route path="biblioteca" element={guard(['treinador', 'preparador', 'academia', 'clube'], <Biblioteca />)} />
        <Route path="partidas" element={<Partidas />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="avaliacoes" element={<Avaliacoes />} />
        <Route path="cartas" element={<Cartas />} />
        <Route path="emblemas" element={<Emblemas />} />
        <Route path="uniformes" element={guard(['jogador', 'academia', 'clube', 'treinador'], <Uniformes />)} />
        <Route path="olheiros" element={guard(['olheiro', 'clube'], <Olheiros />)} />
        <Route path="responsaveis" element={guard(['responsavel', 'academia', 'clube'], <Responsaveis />)} />
        <Route path="relatorios" element={<Relatorios />} />
        <Route path="notificacoes" element={<Notificacoes />} />
        <Route path="configuracoes" element={<Configuracoes />} />
        <Route path="admin" element={<Admin />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
