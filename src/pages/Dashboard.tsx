import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { dbList } from '../lib/db';
import { computeOverall, validationLevel } from '../lib/overall';
import { Avatar, Card, EmptyState, ErrorState, Icon, Loading, PageHeader, Pill, Stat, fmtDate, useAsync } from '../components/ui';
import { BarChart, LineChart } from '../components/charts';
import type { Appointment, Evaluation, Match, OverallHistory, PlayerAttribute, PlayerProfile, Profile, TrainingSession } from '../lib/types';

export function Dashboard() {
  const { user } = useAuth();
  const state = useAsync(async () => {
    if (!user) throw new Error('Usuário não carregado');
    const [pp, attrs, evals, overall, appts, sessions, matches, badges] = await Promise.all([
      dbList<PlayerProfile>('player_profiles', { eq: { user_id: user.id } }),
      dbList<PlayerAttribute>('player_attributes', { eq: { athlete_user_id: user.id } }),
      dbList<Evaluation>('evaluations', { eq: { athlete_user_id: user.id }, order: 'evaluation_date', ascending: false }),
      dbList<OverallHistory>('overall_history', { eq: { athlete_user_id: user.id }, order: 'created_at', ascending: false }),
      dbList<Appointment>('appointments', { order: 'event_date', ascending: true }),
      dbList<TrainingSession>('training_sessions', { order: 'scheduled_at', ascending: false }),
      dbList<Match>('matches', { order: 'match_date', ascending: false }),
      dbList('player_badges', { eq: { athlete_user_id: user.id } }),
    ]);
    const myAppts = appts.filter((a) => a.owner_user_id === user.id || a.participants?.includes(user.full_name ?? ''));
    const calc = computeOverall(attrs, pp[0]?.primary_position ?? null);
    return { pp: pp[0] ?? null, attrs, evals, overall, myAppts, sessions, matches, badges, calc, validation: validationLevel(evals) };
  }, [user?.id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = d.myAppts.filter((a) => a.event_date >= today).slice(0, 5);
  const evolution = [...d.overall].reverse().map((o) => ({ x: fmtDate(o.created_at).slice(0, 5), y: Number(o.overall) }));

  return (
    <div>
      <PageHeader title={`Olá, ${user!.full_name ?? user!.email}`} subtitle={`Perfil: ${user!.role} • BAIRRO FC`} />

      {user!.role === 'jogador' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <Stat label="Overall" value={d.calc.overall ?? '—'} icon="estatisticas" />
            <Stat label="Validação" value={`Nível ${d.validation.level}`} icon="avaliacoes" />
            <Stat label="Avaliações" value={d.evals.length} icon="historico" />
            <Stat label="Emblemas" value={d.badges.length} icon="emblemas" />
          </div>
          <div className="grid lg:grid-cols-3 gap-4">
            <Card className="p-5 lg:col-span-2">
              <div className="flex items-center gap-4 mb-4">
                <Avatar src={user!.avatar_url} name={user!.full_name ?? ''} size={64} />
                <div>
                  <h2 className="font-extrabold text-lg">{d.pp?.nickname ?? user!.full_name}</h2>
                  <p className="text-muted text-sm">{d.pp?.primary_position ?? 'Posição não definida'} • {d.pp?.category ?? 'Sem categoria'}</p>
                  <div className="mt-1"><Pill tone={d.validation.level >= 2 ? 'success' : 'warn'}>{d.validation.label}</Pill></div>
                </div>
              </div>
              <h3 className="label-caps text-muted mb-2">Evolução do overall</h3>
              {evolution.length ? <LineChart points={evolution} /> : <EmptyState title="Sem histórico de overall" text="Registre avaliações para gerar sua evolução." />}
            </Card>
            <Card className="p-5">
              <h3 className="label-caps text-muted mb-3">Próximos compromissos</h3>
              {upcoming.length === 0 && <p className="text-muted text-sm">Nenhum compromisso próximo.</p>}
              <ul className="space-y-3">
                {upcoming.map((a) => (
                  <li key={a.id} className="flex gap-3 items-start">
                    <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center flex-none"><Icon name="agenda" size={18} /></div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{a.title}</p>
                      <p className="text-muted text-xs">{fmtDate(a.event_date)} • {a.start_time?.slice(0, 5)} • {a.venue ?? ''}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link to="/app/agenda" className="text-accent2 text-sm font-bold mt-4 inline-block">Ver agenda completa</Link>
            </Card>
          </div>
          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <Card className="p-5">
              <h3 className="label-caps text-muted mb-3">Últimas avaliações</h3>
              {d.evals.length === 0 ? <p className="text-muted text-sm">Nenhuma avaliação registrada ainda.</p> : (
                <ul className="space-y-2">
                  {d.evals.slice(0, 4).map((e) => (
                    <li key={e.id} className="flex justify-between text-sm"><span>{e.method ?? 'Avaliação'} <span className="text-muted">(nível {e.level})</span></span><span className="text-muted">{fmtDate(e.evaluation_date)}</span></li>
                  ))}
                </ul>
              )}
            </Card>
            <Card className="p-5">
              <h3 className="label-caps text-muted mb-3">Atalhos</h3>
              <div className="flex flex-wrap gap-2">
                <Link to="/app/cartas" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Minha carta</Link>
                <Link to="/app/avaliacoes" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Minhas avaliações</Link>
                <Link to="/app/emblemas" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Conquistas</Link>
                <Link to="/app/uniformes" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Uniformes</Link>
              </div>
            </Card>
          </div>
        </>
      )}

      {(user!.role === 'academia' || user!.role === 'clube') && <AcademyDashboard />}
      {(user!.role === 'treinador' || user!.role === 'preparador' || user!.role === 'analista') && <CoachDashboard />}
      {user!.role === 'olheiro' && <ScoutDashboard />}
      {user!.role === 'responsavel' && <GuardianDashboard />}
      {user!.role === 'admin' && <AdminDashboard />}
    </div>
  );
}

function AcademyDashboard() {
  const { user } = useAuth();
  const state = useAsync(async () => {
    const [acads, members, teams, sessions, evals, matches] = await Promise.all([
      dbList('academies', { eq: { owner_user_id: user!.id } }),
      dbList('academy_members'),
      dbList('teams'),
      dbList<TrainingSession>('training_sessions'),
      dbList<Evaluation>('evaluations'),
      dbList<Match>('matches'),
    ]);
    const myAcad = acads[0];
    const myMembers = myAcad ? members.filter((m) => m.academy_id === myAcad.id) : [];
    const myTeams = myAcad ? teams.filter((t) => t.academy_id === myAcad.id) : [];
    const athletes = myMembers.filter((m) => m.member_role === 'atleta').length;
    return { myAcad, athletes, myTeams, sessions: sessions.length, evals: evals.length, matches: matches.length };
  }, [user?.id]);
  if (state.loading) return <Loading />;
  if (!state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Stat label="Atletas" value={d.athletes} icon="atletas" />
        <Stat label="Equipes" value={d.myTeams.length} icon="equipe" />
        <Stat label="Treinos" value={d.sessions} icon="treinamentos" />
        <Stat label="Partidas" value={d.matches} icon="partidas" />
      </div>
      <Card className="p-5">
        <h3 className="label-caps text-muted mb-3">Gestão rápida</h3>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/academias" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Minha academia</Link>
          <Link to="/app/atletas" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Atletas</Link>
          <Link to="/app/treinamentos" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Treinamentos</Link>
          <Link to="/app/partidas" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Partidas</Link>
          <Link to="/app/relatorios" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Relatórios</Link>
        </div>
        {!d.myAcad && <p className="text-muted text-sm mt-3">Nenhuma academia cadastrada ainda. Crie em Academias.</p>}
      </Card>
    </>
  );
}

function CoachDashboard() {
  const { user } = useAuth();
  const state = useAsync(async () => {
    const [sessions, evals, matches, boards] = await Promise.all([
      dbList<TrainingSession>('training_sessions', { eq: { coach_user_id: user!.id } }),
      dbList<Evaluation>('evaluations', { eq: { evaluator_user_id: user!.id } }),
      dbList<Match>('matches'),
      dbList('tactical_boards', { eq: { owner_user_id: user!.id } }),
    ]);
    return { sessions, evals, matches, boards };
  }, [user?.id]);
  if (state.loading) return <Loading />;
  if (!state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Stat label="Sessões" value={d.sessions.length} icon="treinamentos" />
        <Stat label="Avaliações feitas" value={d.evals.length} icon="avaliacoes" />
        <Stat label="Pranchetas" value={d.boards.length} icon="prancheta" />
        <Stat label="Partidas" value={d.matches.length} icon="partidas" />
      </div>
      <Card className="p-5">
        <h3 className="label-caps text-muted mb-3">Ferramentas</h3>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/treinamentos" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Planejamento</Link>
          <Link to="/app/prancheta" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Prancheta tática</Link>
          <Link to="/app/biblioteca" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Biblioteca de exercícios</Link>
          <Link to="/app/avaliacoes" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Avaliar atleta</Link>
          <Link to="/app/relatorios" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Relatórios</Link>
        </div>
      </Card>
    </>
  );
}

function ScoutDashboard() {
  const state = useAsync(async () => {
    const [pps, lists] = await Promise.all([
      dbList<PlayerProfile>('player_profiles'),
      dbList('scouting_lists'),
    ]);
    return { discovery: pps.filter((p) => p.discovery_enabled).length, lists: lists.length };
  }, []);
  if (state.loading) return <Loading />;
  if (!state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-5">
        <Stat label="Atletas disponíveis" value={state.data.discovery} icon="olheiros" />
        <Stat label="Listas de observação" value={state.data.lists} icon="documentos" />
      </div>
      <Card className="p-5">
        <h3 className="label-caps text-muted mb-3">Scouting</h3>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/olheiros" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Buscar talentos</Link>
          <Link to="/app/atletas" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Atletas</Link>
        </div>
      </Card>
    </>
  );
}

function GuardianDashboard() {
  const { user } = useAuth();
  const state = useAsync(async () => {
    const links = await dbList('guardian_links', { eq: { guardian_user_id: user!.id } });
    const active = links.filter((l) => l.status === 'ativo');
    const profiles: Profile[] = [];
    for (const l of active) {
      const p = await dbList<Profile>('profiles', { eq: { id: l.athlete_user_id } });
      if (p[0]) profiles.push(p[0]);
    }
    return { links, profiles };
  }, [user?.id]);
  if (state.loading) return <Loading />;
  if (!state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-5">
        <Stat label="Atletas vinculados" value={state.data.profiles.length} icon="atletas" />
        <Stat label="Vínculos pendentes" value={state.data.links.filter((l) => l.status === 'pendente').length} icon="mensagens" />
      </div>
      <Card className="p-5">
        <h3 className="label-caps text-muted mb-3">Acompanhamento</h3>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/responsaveis" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Gerenciar vínculos</Link>
          <Link to="/app/agenda" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Agenda dos atletas</Link>
        </div>
        {state.data.profiles.length > 0 && (
          <ul className="mt-4 space-y-2">
            {state.data.profiles.map((p) => (
              <li key={p.id} className="flex items-center gap-3"><Avatar src={p.avatar_url} name={p.full_name ?? ''} size={36} /><span className="font-semibold text-sm">{p.full_name}</span></li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function AdminDashboard() {
  const state = useAsync(async () => {
    const [profiles, acads, badges, logs] = await Promise.all([
      dbList('profiles'), dbList('academies'), dbList('badges'), dbList('audit_logs', { order: 'created_at', ascending: false, limit: 50 }),
    ]);
    return { profiles, acads, badges, logs };
  }, []);
  if (state.loading) return <Loading />;
  if (!state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Stat label="Usuários" value={state.data.profiles.length} icon="perfil" />
        <Stat label="Academias" value={state.data.acads.length} icon="academia" />
        <Stat label="Emblemas" value={state.data.badges.length} icon="emblemas" />
        <Stat label="Logs de auditoria" value={state.data.logs.length} icon="historico" />
      </div>
      <Card className="p-5">
        <h3 className="label-caps text-muted mb-3">Administração</h3>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/admin" className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold">Painel completo</Link>
        </div>
      </Card>
    </>
  );
}
