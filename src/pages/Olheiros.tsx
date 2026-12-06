import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, notify } from '../lib/db';
import { POSITIONS } from '../lib/data';
import { computeOverall, validationLevel } from '../lib/overall';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Textarea, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Badge, Evaluation, PlayerAttribute, PlayerBadge, PlayerProfile, Profile, ScoutingList, ScoutingObservation } from '../lib/types';

interface Candidate extends Profile {
  pp: PlayerProfile | null;
  overall: number | null;
  valLabel: string;
  valLevel: number;
  evalCount: number;
}

export function Olheiros() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [pos, setPos] = useState('');
  const [city, setCity] = useState('');
  const [minOverall, setMinOverall] = useState('');
  const [minVal, setMinVal] = useState('');
  const [openList, setOpenList] = useState(false);
  const [listName, setListName] = useState('');
  const [obsFor, setObsFor] = useState<Candidate | null>(null);
  const [activeList, setActiveList] = useState('');
  const [obs, setObs] = useState({ notes: '', interest_level: 'médio' });

  const state = useAsync(async () => {
    const [profiles, pProfiles, attrs, evals, lists, observations, badges, pBadges] = await Promise.all([
      dbList<Profile>('profiles', { eq: { role: 'jogador' } }),
      dbList<PlayerProfile>('player_profiles'),
      dbList<PlayerAttribute>('player_attributes'),
      dbList<Evaluation>('evaluations'),
      user ? dbList<ScoutingList>('scouting_lists', { eq: { owner_user_id: user.id } }) : Promise.resolve([]),
      user ? dbList<ScoutingObservation>('scouting_observations') : Promise.resolve([]),
      dbList<Badge>('badges'),
      dbList<PlayerBadge>('player_badges'),
    ]);
    const attrsBy = new Map<string, PlayerAttribute[]>();
    for (const a of attrs) attrsBy.set(a.athlete_user_id, [...(attrsBy.get(a.athlete_user_id) ?? []), a]);
    const evalsBy = new Map<string, Evaluation[]>();
    for (const e of evals) evalsBy.set(e.athlete_user_id, [...(evalsBy.get(e.athlete_user_id) ?? []), e]);
    const candidates: Candidate[] = profiles
      .filter((p) => pProfiles.find((pp) => pp.user_id === p.id)?.discovery_enabled)
      .map((p) => {
        const pp = pProfiles.find((x) => x.user_id === p.id) ?? null;
        const res = computeOverall(attrsBy.get(p.id) ?? [], pp?.primary_position ?? null);
        const evs = evalsBy.get(p.id) ?? [];
        const val = validationLevel(evs);
        return { ...p, pp, overall: res.overall, valLabel: val.label, valLevel: val.level, evalCount: evs.length };
      });
    return { candidates, lists, observations, badges, pBadges, pProfiles };
  }, [user?.id]);

  const filtered = useMemo(() => {
    if (!state.data) return [];
    const term = q.toLowerCase();
    return state.data.candidates.filter((c) =>
      (!term || (c.full_name ?? '').toLowerCase().includes(term) || (c.pp?.nickname ?? '').toLowerCase().includes(term))
      && (!cat || c.pp?.category === cat)
      && (!pos || c.pp?.primary_position === pos)
      && (!city || (c.city ?? '').toLowerCase().includes(city.toLowerCase()) || (c.pp?.city ?? '').toLowerCase().includes(city.toLowerCase()))
      && (!minOverall || (c.overall ?? -1) >= Number(minOverall))
      && (!minVal || c.valLevel >= Number(minVal)),
    );
  }, [state.data, q, cat, pos, city, minOverall, minVal]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;

  const createList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await dbInsert('scouting_lists', { owner_user_id: user.id, name: listName });
      show('Lista criada.');
      setOpenList(false); setListName(''); state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const saveObs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !obsFor) return;
    try {
      const listId = activeList || d.lists[0]?.id;
      if (!listId) { show('Crie uma lista de observação antes.', 'error'); return; }
      await dbInsert('scouting_observations', {
        list_id: listId, athlete_user_id: obsFor.id, notes: obs.notes || null, interest_level: obs.interest_level,
      });
      await notify(obsFor.id, 'Interesse registrado', 'Um olheiro/clube registrou interesse no seu perfil (contato controlado pelo sistema).', 'scouting');
      show('Observação salva. O atleta foi avisado do interesse, sem expor seus contatos.');
      setObsFor(null); setObs({ notes: '', interest_level: 'médio' }); state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const removeObs = async (id: string) => {
    await dbRemove('scouting_observations', id);
    show('Observação removida.');
    state.reload();
  };

  const obsByAthlete = new Map<string, ScoutingObservation[]>();
  for (const o of d.observations) obsByAthlete.set(o.athlete_user_id, [...(obsByAthlete.get(o.athlete_user_id) ?? []), o]);

  return (
    <div>
      <PageHeader title="Olheiros" subtitle="Descoberta de talentos com filtros, listas de observação e interesse registrado."
        action={<Button onClick={() => setOpenList(true)} icon="olheiros">Nova lista</Button>} />

      {d.lists.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center mb-4">
          <span className="label text-muted">Lista ativa:</span>
          <Select value={activeList || d.lists[0]?.id} onChange={(e) => setActiveList(e.target.value)} className="w-auto min-h-[40px]">
            {d.lists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </Select>
        </div>
      )}

      <Card className="p-4 mb-5">
        <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-3 items-end">
          <Field label="Buscar"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome" /></Field>
          <Field label="Categoria"><Input value={cat} onChange={(e) => setCat(e.target.value)} placeholder="Sub-17" /></Field>
          <Field label="Posição">
            <Select value={pos} onChange={(e) => setPos(e.target.value)}>
              <option value="">Todas</option>{POSITIONS.map((p) => <option key={p}>{p}</option>)}
            </Select>
          </Field>
          <Field label="Cidade"><Input value={city} onChange={(e) => setCity(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Overall ≥"><Input type="number" min={0} max={100} value={minOverall} onChange={(e) => setMinOverall(e.target.value)} /></Field>
            <Field label="Validação ≥">
              <Select value={minVal} onChange={(e) => setMinVal(e.target.value)}>
                <option value="">—</option><option value="1">1</option><option value="2">2</option><option value="3">3</option>
              </Select>
            </Field>
          </div>
        </div>
        <p className="text-xs text-muted mt-3">Somente atletas que autorizaram a descoberta do perfil aparecem. Perfis de menores não expõem contatos — o contato é solicitado pelo sistema.</p>
      </Card>

      {filtered.length === 0 ? <EmptyState title="Nenhum atleta encontrado" text="Ajuste os filtros ou verifique se há atletas com descoberta habilitada." /> : (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map((c) => {
            const myObs = obsByAthlete.get(c.id)?.filter((o) => d.lists.some((l) => l.id === o.list_id && (activeList ? l.id === activeList : true)));
            return (
              <Card key={c.id} className="p-4">
                <div className="flex gap-3">
                  <div className="w-12 h-12 rounded-full bg-surface2 grid place-items-center font-bold shrink-0 overflow-hidden">
                    {c.avatar_url ? <img src={c.avatar_url} alt="" className="w-full h-full object-cover" /> : (c.full_name ?? '?').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/app/atletas/${c.id}`} className="font-bold hover:text-accent2">{c.full_name ?? c.email}</Link>
                      {c.pp?.category && <Pill>{c.pp.category}</Pill>}
                      {c.pp?.primary_position && <Pill tone="info">{c.pp.primary_position}</Pill>}
                    </div>
                    <p className="text-xs text-muted mt-1">
                      {c.pp?.city ?? c.city ?? '—'} • Overall: <span className="font-bold text-tx">{c.overall ?? 'sem dados'}</span> • {c.valLabel} • {c.evalCount} avaliação(ões)
                    </p>
                    {myObs && myObs.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {myObs.map((o) => (
                          <li key={o.id} className="text-xs bg-surface2 rounded-lg px-2 py-1">
                            <span className="font-bold text-accent2">Interesse {o.interest_level}</span> — {o.notes ?? 'sem observações'} · {fmtDate(o.created_at)}
                            <button onClick={() => removeObs(o.id)} className="ml-2 text-danger font-bold">✕</button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="flex gap-2 mt-2">
                      <Button variant="secondary" onClick={() => setObsFor(c)}>Registrar interesse</Button>
                      <Link to={`/app/atletas/${c.id}`} className="px-3 py-2 rounded-xl bg-surface2 text-sm font-bold self-center">Ver perfil</Link>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={openList} onClose={() => setOpenList(false)} title="Nova lista de observação">
        <form onSubmit={createList} className="space-y-3">
          <Field label="Nome da lista"><Input required value={listName} onChange={(e) => setListName(e.target.value)} placeholder="Ex.: Reforço Sub-20" /></Field>
          <Button type="submit" className="w-full">Criar lista</Button>
        </form>
      </Modal>

      <Modal open={!!obsFor} onClose={() => setObsFor(null)} title={`Observação — ${obsFor?.full_name ?? ''}`}>
        {obsFor && (
          <form onSubmit={saveObs} className="space-y-3">
            <Field label="Nível de interesse">
              <Select value={obs.interest_level} onChange={(e) => setObs({ ...obs, interest_level: e.target.value })}>
                <option value="baixo">Baixo</option><option value="médio">Médio</option><option value="alto">Alto</option><option value="imediato">Imediato</option>
              </Select>
            </Field>
            <Field label="Observações"><Textarea value={obs.notes} onChange={(e) => setObs({ ...obs, notes: e.target.value })} placeholder="Atributos observados, contexto da partida..." /></Field>
            <Button type="submit" className="w-full">Salvar observação</Button>
          </form>
        )}
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
