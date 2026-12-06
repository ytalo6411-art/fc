import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, dbUpdate } from '../lib/db';
import { FORMATIONS } from '../lib/data';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Select, Textarea, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Match, MatchPlayer, Team } from '../lib/types';

export function Partidas() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<Match | null>(null);
  const [form, setForm] = useState({ opponent: '', category: '', competition: '', match_date: new Date().toISOString().slice(0, 10), match_time: '15:00', venue: '', formation: '4-3-3', home_score: '', away_score: '', notes: '', team_id: '' });
  const [saving, setSaving] = useState(false);

  const state = useAsync(async () => {
    const [matches, teams] = await Promise.all([
      dbList<Match>('matches', { order: 'match_date', ascending: false }),
      dbList<Team>('teams'),
    ]);
    return { matches, teams };
  }, []);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await dbInsert('matches', {
        created_by: user.id, opponent: form.opponent, category: form.category || null,
        competition: form.competition || null, match_date: form.match_date, match_time: form.match_time,
        venue: form.venue || null, formation: form.formation,
        home_score: form.home_score ? Number(form.home_score) : null,
        away_score: form.away_score ? Number(form.away_score) : null,
        notes: form.notes || null, team_id: form.team_id || null,
      });
      show('Partida registrada.');
      setOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  const remove = async (m: Match) => {
    await dbRemove('matches', m.id);
    show('Partida excluída.');
    state.reload();
  };

  return (
    <div>
      <PageHeader title="Partidas" subtitle="Registre jogos, escalações, resultados e estatísticas."
        action={<Button onClick={() => setOpen(true)} icon="partidas">Nova partida</Button>} />
      {d.matches.length === 0 ? <EmptyState title="Nenhuma partida" text="Registre a primeira partida para começar as estatísticas." /> : (
        <div className="space-y-3">
          {d.matches.map((m) => (
            <Card key={m.id} className="p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[200px]">
                  <p className="font-bold">vs {m.opponent}</p>
                  <p className="text-muted text-xs">{m.match_date ? fmtDate(m.match_date) : ''} • {m.competition ?? ''} • {m.venue ?? ''} • Formação: {m.formation ?? '—'}</p>
                </div>
                <div className="num-cond text-2xl">{m.home_score ?? '—'} x {m.away_score ?? '—'}</div>
                <Button variant="secondary" onClick={() => setDetail(m)}>Detalhes e estatísticas</Button>
                {m.created_by === user?.id && <Button variant="danger" onClick={() => remove(m)}>Excluir</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Nova partida">
        <form onSubmit={create} className="space-y-4">
          <Field label="Adversário"><Input required value={form.opponent} onChange={(e) => setForm({ ...form, opponent: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Categoria"><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Sub-15" /></Field>
            <Field label="Competição"><Input value={form.competition} onChange={(e) => setForm({ ...form, competition: e.target.value })} placeholder="Campeonato municipal" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Data"><Input type="date" value={form.match_date} onChange={(e) => setForm({ ...form, match_date: e.target.value })} /></Field>
            <Field label="Horário"><Input type="time" value={form.match_time} onChange={(e) => setForm({ ...form, match_time: e.target.value })} /></Field>
          </div>
          <Field label="Local"><Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Formação">
              <Select value={form.formation} onChange={(e) => setForm({ ...form, formation: e.target.value })}>
                {Object.keys(FORMATIONS).map((f) => <option key={f}>{f}</option>)}
              </Select>
            </Field>
            <Field label="Equipe">
              <Select value={form.team_id} onChange={(e) => setForm({ ...form, team_id: e.target.value })}>
                <option value="">Nenhuma</option>{d.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Gols (nós)"><Input type="number" min={0} value={form.home_score} onChange={(e) => setForm({ ...form, home_score: e.target.value })} /></Field>
            <Field label="Gols (adversário)"><Input type="number" min={0} value={form.away_score} onChange={(e) => setForm({ ...form, away_score: e.target.value })} /></Field>
          </div>
          <Field label="Observações / relatório"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <Button type="submit" loading={saving} className="w-full">Registrar partida</Button>
        </form>
      </Modal>

      {detail && <MatchDetail match={detail} onClose={() => { setDetail(null); state.reload(); }} />}
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}

function MatchDetail({ match, onClose }: { match: Match; onClose: () => void }) {
  const { toast, show } = useToast();
  const [players, setPlayers] = useState<MatchPlayer[]>([]);
  const [form, setForm] = useState({ player_name: '', position: '', goals: '0', assists: '0', yellow_cards: '0', red_cards: '0', minutes_played: '' });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setPlayers(await dbList<MatchPlayer>('match_players', { eq: { match_id: match.id } }));
    setLoading(false);
  };
  React.useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbInsert('match_players', {
        match_id: match.id, player_name: form.player_name, position: form.position || null,
        goals: Number(form.goals), assists: Number(form.assists),
        yellow_cards: Number(form.yellow_cards), red_cards: Number(form.red_cards),
        minutes_played: form.minutes_played ? Number(form.minutes_played) : null,
      });
      setForm({ player_name: '', position: '', goals: '0', assists: '0', yellow_cards: '0', red_cards: '0', minutes_played: '' });
      load();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const remove = async (p: MatchPlayer) => { await dbRemove('match_players', p.id); load(); };

  return (
    <Modal open onClose={onClose} title={`vs ${match.opponent} — estatísticas`}>
      {loading ? <Loading /> : (
        <>
          <div className="space-y-2 mb-5 max-h-56 overflow-y-auto scroll-thin">
            {players.length === 0 && <p className="text-muted text-sm">Nenhum jogador registrado nesta partida.</p>}
            {players.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-sm border-b border-line pb-2">
                <span className="flex-1 font-semibold">{p.player_name} <span className="text-muted font-normal">({p.position ?? ''})</span></span>
                <span className="text-muted">{p.goals}G • {p.assists}A • {p.minutes_played ?? '—'}min</span>
                <button onClick={() => remove(p)} className="text-danger text-xs font-bold">Remover</button>
              </div>
            ))}
          </div>
          <form onSubmit={add} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Jogador"><Input required value={form.player_name} onChange={(e) => setForm({ ...form, player_name: e.target.value })} /></Field>
              <Field label="Posição"><Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} /></Field>
            </div>
            <div className="grid grid-cols-5 gap-2">
              <Field label="Gols"><Input type="number" min={0} value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} /></Field>
              <Field label="Assist."><Input type="number" min={0} value={form.assists} onChange={(e) => setForm({ ...form, assists: e.target.value })} /></Field>
              <Field label="Amar."><Input type="number" min={0} value={form.yellow_cards} onChange={(e) => setForm({ ...form, yellow_cards: e.target.value })} /></Field>
              <Field label="Verm."><Input type="number" min={0} value={form.red_cards} onChange={(e) => setForm({ ...form, red_cards: e.target.value })} /></Field>
              <Field label="Min."><Input type="number" min={0} value={form.minutes_played} onChange={(e) => setForm({ ...form, minutes_played: e.target.value })} /></Field>
            </div>
            <Button type="submit" className="w-full">Adicionar jogador</Button>
          </form>
        </>
      )}
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </Modal>
  );
}
