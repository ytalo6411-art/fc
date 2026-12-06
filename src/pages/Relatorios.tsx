import React, { useMemo, useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList } from '../lib/db';
import { ALL_ATTRIBUTES } from '../lib/data';
import { computeOverall } from '../lib/overall';
import { BarChart, LineChart } from '../components/charts';
import { Button, Card, EmptyState, ErrorState, Field, Loading, PageHeader, Select, Stat, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Attendance, Evaluation, Match, MatchPlayer, OverallHistory, PlayerAttribute, PlayerProfile, Profile, ReportRow, TrainingSession } from '../lib/types';

export function Relatorios() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [period, setPeriod] = useState('90');
  const [athleteFilter, setAthleteFilter] = useState('');

  const state = useAsync(async () => {
    const [attrs, evals, history, matches, matchPlayers, sessions, attendance, profiles, pProfiles, saved] = await Promise.all([
      dbList<PlayerAttribute>('player_attributes'),
      dbList<Evaluation>('evaluations'),
      dbList<OverallHistory>('overall_history', { order: 'created_at', ascending: true }),
      dbList<Match>('matches', { order: 'match_date', ascending: false }),
      dbList<MatchPlayer>('match_players'),
      dbList<TrainingSession>('training_sessions', { order: 'scheduled_at', ascending: false }),
      dbList<Attendance>('attendance'),
      dbList<Profile>('profiles'),
      dbList<PlayerProfile>('player_profiles'),
      user ? dbList<ReportRow>('reports', { eq: { owner_user_id: user.id }, order: 'created_at', ascending: false }) : Promise.resolve([]),
    ]);
    return { attrs, evals, history, matches, matchPlayers, sessions, attendance, profiles, pProfiles, saved };
  }, [user?.id]);

  const since = useMemo(() => {
    const d = new Date(); d.setDate(d.getDate() - Number(period)); return d.toISOString();
  }, [period]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  const isAthlete = user?.role === 'jogador';
  const targetId = isAthlete ? user!.id : athleteFilter;

  // — filtro por período —
  const attrs = d.attrs.filter((a) => (!targetId || a.athlete_user_id === targetId) && a.created_at >= since);
  const evals = d.evals.filter((e) => (!targetId || e.athlete_user_id === targetId) && e.created_at >= since);
  const history = d.history.filter((h) => (!targetId || h.athlete_user_id === targetId) && h.created_at >= since);
  const matches = d.matches.filter((m) => (!m.match_date || m.match_date >= since.slice(0, 10)));
  const sessions = d.sessions.filter((s) => (!s.scheduled_at || s.scheduled_at >= since));
  const athletes = d.profiles.filter((p) => p.role === 'jogador');

  const saveReport = async () => {
    if (!user) return;
    try {
      await dbInsert('reports', {
        owner_user_id: user.id, title: `Relatório ${new Date().toLocaleDateString('pt-BR')} — ${isAthlete ? 'meu desempenho' : d.profiles.find((p) => p.id === targetId)?.full_name ?? 'geral'}`,
        type: 'desempenho',
        filters: { period_days: Number(period), athlete_user_id: targetId || null },
        data: {
          evaluations: evals.length, overall_latest: history.length ? history[history.length - 1].overall : null,
          matches: matches.length, sessions: sessions.length,
        },
      });
      show('Relatório gerado e salvo.');
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  // — agregações —
  const pp = d.pProfiles.find((x) => x.user_id === targetId) ?? null;
  const overallRes = targetId ? computeOverall(d.attrs.filter((a) => a.athlete_user_id === targetId), pp?.primary_position ?? null) : null;

  const attrAverages = (() => {
    const byCode = new Map<string, { sum: number; n: number }>();
    for (const a of attrs) {
      const cur = byCode.get(a.attribute_code) ?? { sum: 0, n: 0 };
      byCode.set(a.attribute_code, { sum: cur.sum + Number(a.value), n: cur.n + 1 });
    }
    return [...byCode.entries()]
      .map(([code, v]) => ({ label: ALL_ATTRIBUTES.find((x) => x.code === code)?.label ?? code, value: Math.round(v.sum / v.n) }))
      .sort((a, b) => b.value - a.value).slice(0, 12);
  })();

  const goalsByAthlete = (() => {
    const map = new Map<string, { goals: number; assists: number; minutes: number }>();
    for (const mp of d.matchPlayers) {
      const key = mp.user_id ?? mp.player_name ?? 'desconhecido';
      const cur = map.get(key) ?? { goals: 0, assists: 0, minutes: 0 };
      cur.goals += mp.goals ?? 0; cur.assists += mp.assists ?? 0; cur.minutes += mp.minutes_played ?? 0;
      map.set(key, cur);
    }
    return [...map.entries()].map(([k, v]) => ({ key: k, name: d.profiles.find((p) => p.id === k)?.full_name ?? k, ...v }))
      .sort((a, b) => b.goals - a.goals);
  })();

  const attendanceRate = (() => {
    const inPeriod = d.attendance.filter((a) => a.created_at >= since);
    if (!inPeriod.length) return null;
    return Math.round((inPeriod.filter((a) => a.present).length / inPeriod.length) * 100);
  })();

  const sessionCount = sessions.length;
  const evalCount = evals.length;

  return (
    <div>
      <PageHeader title="Relatórios" subtitle="Indicadores calculados a partir dos registros do banco, com filtros de período e atleta."
        action={<Button onClick={saveReport} icon="relatorios">Gerar e salvar relatório</Button>} />
      <div className="flex flex-wrap gap-3 items-end mb-5">
        <div className="min-w-[180px]">
          <Field label="Período">
            <Select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="30">Últimos 30 dias</option>
              <option value="90">Últimos 90 dias</option>
              <option value="365">Último ano</option>
              <option value="3650">Tudo</option>
            </Select>
          </Field>
        </div>
        {!isAthlete && (
          <div className="min-w-[220px]">
            <Field label="Atleta">
              <Select value={athleteFilter} onChange={(e) => setAthleteFilter(e.target.value)}>
                <option value="">Visão geral</option>
                {athletes.map((a) => <option key={a.id} value={a.id}>{a.full_name ?? a.email}</option>)}
              </Select>
            </Field>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Stat label="Avaliações no período" value={evalCount} icon="avaliacoes" />
        <Stat label="Overall atual" value={overallRes?.overall ?? (targetId ? 'insuficiente' : '—')} icon="estatisticas" />
        <Stat label="Partidas registradas" value={matches.length} icon="partidas" />
        <Stat label="Presença (média)" value={attendanceRate !== null ? `${attendanceRate}%` : '—'} icon="conquistas" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {history.length > 0 && (
          <Card className="p-4">
            <p className="label text-muted mb-2">Evolução do overall</p>
            <LineChart points={history.map((h) => ({ x: fmtDate(h.created_at) ?? '', y: h.overall }))} />
          </Card>
        )}
        {attrAverages.length > 0 && (
          <Card className="p-4">
            <p className="label text-muted mb-2">Média dos atributos avaliados</p>
            <BarChart items={attrAverages} />
          </Card>
        )}
        {overallRes && overallRes.explanation && (
          <Card className="p-4">
            <p className="label text-muted mb-2">Como o overall foi calculado</p>
            <p className="text-sm">{overallRes.explanation}</p>
            {overallRes.missing.length > 0 && <p className="text-xs text-muted mt-2">Atributos sem registro (ignorados): {overallRes.missing.join(', ')}</p>}
          </Card>
        )}
        <Card className="p-4">
          <p className="label text-muted mb-2">Atividade</p>
          <ul className="text-sm space-y-1">
            <li>Sessões de treino no período: <span className="font-bold">{sessionCount}</span></li>
            <li>Avaliações registradas: <span className="font-bold">{evalCount}</span></li>
            <li>Atributos registrados: <span className="font-bold">{attrs.length}</span></li>
            <li>Registros de presença: <span className="font-bold">{d.attendance.filter((a) => a.created_at >= since).length}</span></li>
          </ul>
        </Card>
        {goalsByAthlete.length > 0 && (
          <Card className="p-4">
            <p className="label text-muted mb-2">Gols e assistências (partidas registradas)</p>
            <ul className="text-sm space-y-1">
              {goalsByAthlete.slice(0, 8).map((g) => (
                <li key={g.key} className="flex justify-between"><span>{g.name}</span><span className="font-bold">{g.goals}G · {g.assists}A · {g.minutes}min</span></li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {d.saved.length > 0 && (
        <div className="mt-6">
          <p className="label text-muted mb-2">Relatórios salvos</p>
          <div className="space-y-2">
            {d.saved.slice(0, 10).map((r) => (
              <Card key={r.id} className="p-3 text-sm flex justify-between gap-3">
                <div><p className="font-bold">{r.title}</p><p className="text-muted text-xs">{new Date(r.created_at).toLocaleString('pt-BR')}</p></div>
                <p className="text-xs text-muted text-right">{JSON.stringify(r.data)}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {evalCount === 0 && attrs.length === 0 && matches.length === 0 && (
        <EmptyState title="Sem dados no período" text="Registre avaliações, treinos e partidas para que os relatórios sejam calculados." />
      )}
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
