import React, { useMemo, useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList } from '../lib/db';
import { FORMATIONS } from '../lib/data';
import { Button, Card, EmptyState, ErrorState, Field, Loading, PageHeader, Select, Toast, useToast, useAsync } from '../components/ui';
import type { Profile, ReportRow, Team } from '../lib/types';

type Slot = { x: number; y: number; label: string; kind: string };

/**
 * Estratégia: monte a escalação titular sobre as formações oficiais.
 * A escalação é salva em `reports` (type = 'escalacao') com origem e data.
 */
export function Estrategia() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [formation, setFormation] = useState('4-3-3');
  const [teamId, setTeamId] = useState('');
  const [assignment, setAssignment] = useState<Record<number, string>>({});

  const state = useAsync(async () => {
    const [teams, profiles, saved] = await Promise.all([
      dbList<Team>('teams'),
      dbList<Profile>('profiles'),
      dbList<ReportRow>('reports', { eq: { type: 'escalacao' }, order: 'created_at', ascending: false }),
    ]);
    return { teams, profiles, saved };
  }, []);

  const slots: Slot[] = FORMATIONS[formation] ?? [];
  const eligible = useMemo(() => {
    const d = state.data;
    if (!d) return [];
    return d.profiles.filter((p) => p.role === 'jogador');
  }, [state.data]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;

  const assign = (idx: number, userId: string) => {
    setAssignment((prev) => {
      const next = { ...prev };
      if (!userId) delete next[idx]; else next[idx] = userId;
      return next;
    });
  };

  const save = async () => {
    if (!user) return;
    const players = Object.entries(assignment).map(([idx, uid]) => {
      const slot = slots[Number(idx)];
      const p = d.profiles.find((x) => x.id === uid);
      return { slot: slot.label, userId: uid, name: p?.full_name ?? p?.email ?? '—' };
    });
    if (players.length === 0) { show('Atribua ao menos um jogador à escalação.', 'error'); return; }
    try {
      await dbInsert('reports', {
        owner_user_id: user.id, title: `Escalação ${formation}${teamId ? ` — ${d.teams.find((t) => t.id === teamId)?.name ?? ''}` : ''}`,
        type: 'escalacao',
        filters: { formation, team_id: teamId || null },
        data: { formation, players, team_id: teamId || null },
      });
      show('Escalação salva.');
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const clear = () => setAssignment({});

  const usedIds = new Set(Object.values(assignment));

  return (
    <div>
      <PageHeader title="Estratégia" subtitle="Escolha a formação, monte a escalação e salve o plano da partida." />
      <div className="flex flex-wrap gap-3 items-end mb-4">
        <div className="min-w-[180px]">
          <Field label="Formação">
            <Select value={formation} onChange={(e) => { setFormation(e.target.value); setAssignment({}); }}>
              {Object.keys(FORMATIONS).map((f) => <option key={f}>{f}</option>)}
            </Select>
          </Field>
        </div>
        <div className="min-w-[200px]">
          <Field label="Equipe (opcional)">
            <Select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
              <option value="">Nenhuma</option>{d.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
        </div>
        <Button onClick={save}>Salvar escalação</Button>
        <Button variant="ghost" onClick={clear}>Limpar</Button>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-4 items-start">
        <Card className="p-3">
          <div className="relative w-full rounded-xl overflow-hidden" style={{ background: 'linear-gradient(#0E5C3F, #0B3D2E)', aspectRatio: '105/68' }}>
            <div className="absolute inset-[4%] border-2 border-white/50 rounded-lg" />
            <div className="absolute left-1/2 top-[4%] bottom-[4%] w-px bg-white/50" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-white/50" />
            {slots.map((s, i) => {
              const uid = assignment[i];
              const p = d.profiles.find((x) => x.id === uid);
              return (
                <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2 w-20 text-center" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                  <div className="mx-auto w-7 h-7 rounded-full bg-accent text-white grid place-items-center num-cond font-bold text-sm border-2 border-white/70">
                    {uid ? (p?.full_name ?? '?').slice(0, 1).toUpperCase() : s.kind === 'goleiro' ? 'GK' : i + 1}
                  </div>
                  <span className="text-[10px] font-bold text-white/90 drop-shadow">{s.label}</span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted mt-2">Formação {formation} — 10 jogadores de linha + goleiro conforme o modelo oficial.</p>
        </Card>

        <Card className="p-4">
          <p className="label text-muted mb-3">Escalação titular</p>
          <ul className="space-y-2 max-h-[480px] overflow-y-auto scroll-thin">
            {slots.map((s, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-20 text-xs font-bold text-muted shrink-0">{s.label}</span>
                <Select value={assignment[i] ?? ''} onChange={(e) => assign(i, e.target.value)} className="min-h-[38px] text-xs">
                  <option value="">—</option>
                  {eligible.map((p) => (
                    <option key={p.id} value={p.id} disabled={usedIds.has(p.id) && assignment[i] !== p.id}>
                      {p.full_name ?? p.email}
                    </option>
                  ))}
                </Select>
              </li>
            ))}
          </ul>
          {eligible.length === 0 && <p className="text-xs text-muted mt-2">Nenhum jogador cadastrado na plataforma ainda.</p>}
        </Card>
      </div>

      <div className="mt-6">
        <p className="label text-muted mb-2">Escalações salvas</p>
        {d.saved.length === 0 ? <EmptyState title="Nenhuma escalação salva" text="Monte a escalação acima e salve." /> : (
          <div className="space-y-2">
            {d.saved.map((r) => (
              <Card key={r.id} className="p-3 text-sm">
                <p className="font-bold">{r.title}</p>
                <p className="text-muted text-xs">{new Date(r.created_at).toLocaleString('pt-BR')}</p>
                <ul className="mt-1 grid sm:grid-cols-2 gap-x-4">
                  {((r.data as { players?: { slot: string; name: string }[] }).players ?? []).map((pl, i) => (
                    <li key={i} className="text-xs">{pl.slot}: <span className="font-semibold">{pl.name}</span></li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
      </div>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
