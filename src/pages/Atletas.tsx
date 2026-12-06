import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbSetting, notify } from '../lib/db';
import { computeOverall, validationLevel } from '../lib/overall';
import { ALL_ATTRIBUTES, ATTRIBUTE_GROUPS, CATEGORIES, POSITIONS } from '../lib/data';
import { Avatar, Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Textarea, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import { BarChart, LineChart } from '../components/charts';
import type { Badge, Evaluation, OverallHistory, PlayerAttribute, PlayerBadge, PlayerProfile, Profile } from '../lib/types';

export function Atletas() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [posFilter, setPosFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const state = useAsync(async () => {
    const [pps, profiles] = await Promise.all([
      dbList<PlayerProfile>('player_profiles'),
      dbList<Profile>('profiles'),
    ]);
    const map = new Map(profiles.map((p) => [p.id, p]));
    let list = pps.map((pp) => ({ pp, profile: map.get(pp.user_id) })).filter((x) => x.profile);
    if (user?.role === 'olheiro') list = list.filter((x) => x.pp.discovery_enabled);
    return list;
  }, [user?.id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const filtered = state.data.filter(({ pp, profile }) => {
    const q = search.toLowerCase();
    const matchQ = !q || (profile!.full_name ?? '').toLowerCase().includes(q) || (pp.nickname ?? '').toLowerCase().includes(q);
    const matchP = !posFilter || pp.primary_position === posFilter;
    const matchC = !catFilter || pp.category === catFilter;
    return matchQ && matchP && matchC;
  });

  return (
    <div>
      <PageHeader title="Atletas" subtitle={user?.role === 'olheiro' ? 'Atletas que autorizaram descoberta (dados esportivos apenas).' : 'Atletas cadastrados na plataforma.'} />
      <div className="grid sm:grid-cols-3 gap-3 mb-5">
        <Field label="Buscar"><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome ou apelido" /></Field>
        <Field label="Posição">
          <Select value={posFilter} onChange={(e) => setPosFilter(e.target.value)}>
            <option value="">Todas</option>{POSITIONS.map((p) => <option key={p}>{p}</option>)}
          </Select>
        </Field>
        <Field label="Categoria">
          <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="">Todas</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
      </div>
      {filtered.length === 0 ? <EmptyState title="Nenhum atleta encontrado" text="Ajuste os filtros ou aguarde novos cadastros." /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(({ pp, profile }) => (
            <Link key={pp.user_id} to={`/app/atletas/${pp.user_id}`}>
              <Card className="p-4 hover:border-accent2 transition-colors">
                <div className="flex items-center gap-3">
                  <Avatar src={profile!.avatar_url} name={profile!.full_name ?? ''} size={48} />
                  <div className="min-w-0">
                    <p className="font-bold truncate">{pp.nickname ?? profile!.full_name}</p>
                    <p className="text-muted text-xs">{pp.primary_position ?? 'Sem posição'} • {pp.category ?? '—'} • {pp.city ?? ''}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function AtletaDetalhe() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [evalOpen, setEvalOpen] = useState(false);
  const [badgeOpen, setBadgeOpen] = useState(false);
  const [evalForm, setEvalForm] = useState({ level: 2, method: '', notes: '', date: new Date().toISOString().slice(0, 10) });
  const [attrVals, setAttrVals] = useState<Record<string, string>>({});
  const [tests, setTests] = useState<{ name: string; methodology: string; result: string; unit: string }[]>([]);
  const [saving, setSaving] = useState(false);

  const state = useAsync(async () => {
    const [profile, pp, attrs, evals, overall, badges, allBadges, weights, version] = await Promise.all([
      dbList<Profile>('profiles', { eq: { id: id! } }),
      dbList<PlayerProfile>('player_profiles', { eq: { user_id: id! } }),
      dbList<PlayerAttribute>('player_attributes', { eq: { athlete_user_id: id! } }),
      dbList<Evaluation>('evaluations', { eq: { athlete_user_id: id! }, order: 'evaluation_date', ascending: false }),
      dbList<OverallHistory>('overall_history', { eq: { athlete_user_id: id! }, order: 'created_at', ascending: true }),
      dbList<PlayerBadge>('player_badges', { eq: { athlete_user_id: id! } }),
      dbList<Badge>('badges'),
      dbSetting('overall_weights'),
      dbSetting('overall_version'),
    ]);
    return { profile: profile[0], pp: pp[0], attrs, evals, overall, badges, allBadges, weights: (weights as Record<string, Record<string, number>>) ?? undefined, version: (version as string) ?? '1.0' };
  }, [id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  if (!d.profile) return <EmptyState title="Atleta não encontrado" />;
  const calc = computeOverall(d.attrs, d.pp?.primary_position ?? null, d.weights, d.version);
  const validation = validationLevel(d.evals);
  const canEvaluate = user && (user.id === id || ['treinador', 'preparador', 'analista', 'academia', 'clube', 'admin'].includes(user.role) || user.is_admin);
  const latestAttrs = new Map<string, number>();
  for (const a of [...d.attrs].sort((a, b) => a.created_at.localeCompare(b.created_at))) latestAttrs.set(a.attribute_code, Number(a.value));

  const saveEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const ev = await dbInsert<Evaluation>('evaluations', {
        athlete_user_id: id!, evaluator_user_id: user.id, level: Number(evalForm.level),
        method: evalForm.method || null, notes: evalForm.notes || null, evaluation_date: evalForm.date,
      });
      const source = Number(evalForm.level) >= 3 ? 'profissional' : Number(evalForm.level) === 2 ? 'treinador' : 'auto';
      for (const [code, val] of Object.entries(attrVals)) {
        if (val === '') continue;
        const meta = ALL_ATTRIBUTES.find((a) => a.code === code);
        await dbInsert('player_attributes', {
          athlete_user_id: id!, attribute_code: code, group_name: meta?.group ?? 'Técnicos',
          value: Math.max(0, Math.min(100, Number(val))), source, evaluation_id: ev.id,
        });
      }
      for (const t of tests) {
        if (!t.name) continue;
        await dbInsert('evaluation_tests', { evaluation_id: ev.id, test_name: t.name, methodology: t.methodology || null, result: t.result ? Number(t.result) : null, unit: t.unit || null });
      }
      // Recalcular overall
      const allAttrs = [...d.attrs];
      for (const [code, val] of Object.entries(attrVals)) {
        if (val === '') continue;
        const meta = ALL_ATTRIBUTES.find((a) => a.code === code);
        allAttrs.push({ id: 'tmp', athlete_user_id: id!, attribute_code: code, group_name: meta?.group ?? 'Técnicos', value: Number(val), source, evaluation_id: ev.id, created_at: new Date().toISOString() });
      }
      const newCalc = computeOverall(allAttrs, d.pp?.primary_position ?? null, d.weights, d.version);
      if (newCalc.overall !== null) {
        await dbInsert('overall_history', { athlete_user_id: id!, overall: newCalc.overall, version: newCalc.version, weights: newCalc.used.reduce((m, u) => ({ ...m, [u.code]: u.weight }), {}), explanation: newCalc.explanation });
      }
      if (id !== user.id) await notify(id!, 'Nova avaliação registrada', `${evalForm.method || 'Avaliação'} — nível ${evalForm.level}.`, 'avaliacao');
      show('Avaliação registrada e overall recalculado.');
      setEvalOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro ao salvar', 'error'); }
    setSaving(false);
  };

  const awardBadge = async (badgeId: string) => {
    if (!user) return;
    try {
      await dbInsert('player_badges', { athlete_user_id: id!, badge_id: badgeId, awarded_by: user.id, validation_status: 'verificado' });
      await notify(id!, 'Nova conquista', 'Um emblema foi registrado no seu perfil.', 'conquista');
      show('Emblema concedido.');
      setBadgeOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro ao conceder', 'error'); }
  };

  return (
    <div>
      <PageHeader
        title={d.pp?.nickname ?? d.profile.full_name ?? 'Atleta'}
        subtitle={`${d.pp?.primary_position ?? ''} • ${d.pp?.category ?? ''} • ${d.pp?.city ?? ''}`}
        action={canEvaluate ? (
          <>
            <Button variant="secondary" onClick={() => setBadgeOpen(true)} icon="emblemas">Conceder emblema</Button>
            <Button onClick={() => setEvalOpen(true)} icon="avaliacoes">Nova avaliação</Button>
          </>
        ) : undefined}
      />
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="space-y-4">
          <Card className="p-5 text-center">
            <Avatar src={d.profile.avatar_url} name={d.profile.full_name ?? ''} size={88} />
            <div className="num-cond text-5xl mt-2 text-accent2">{calc.overall ?? '—'}</div>
            <p className="label-caps text-muted">Overall</p>
            <div className="mt-3"><Pill tone={validation.level >= 2 ? 'success' : 'warn'}>{validation.label}</Pill></div>
            <p className="text-xs text-muted mt-3">{calc.explanation}</p>
          </Card>
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-3">Atributos atuais</h3>
            <BarChart items={ALL_ATTRIBUTES.filter((a) => latestAttrs.has(a.code)).map((a) => ({ label: a.label, value: latestAttrs.get(a.code)! }))} />
            {latestAttrs.size === 0 && <p className="text-muted text-sm">Nenhum atributo registrado.</p>}
          </Card>
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-3">Emblemas</h3>
            {d.badges.length === 0 ? <p className="text-muted text-sm">Nenhum emblema ainda.</p> : (
              <div className="flex flex-wrap gap-2">
                {d.badges.map((pb) => {
                  const b = d.allBadges.find((x) => x.id === pb.badge_id);
                  return b?.asset_path ? <img key={pb.id} src={b.asset_path} alt={b.name} title={`${b.name} — ${pb.validation_status}`} className="w-14 h-14" /> : null;
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-3">Evolução do overall</h3>
            {d.overall.length ? <LineChart points={d.overall.map((o) => ({ x: o.created_at.slice(5, 10), y: Number(o.overall) }))} /> : <p className="text-muted text-sm">Sem histórico de overall.</p>}
          </Card>
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-3">Histórico de avaliações</h3>
            {d.evals.length === 0 ? <p className="text-muted text-sm">Nenhuma avaliação registrada.</p> : (
              <ul className="space-y-3">
                {d.evals.map((e) => (
                  <li key={e.id} className="border-b border-line pb-3 last:border-0">
                    <div className="flex flex-wrap justify-between gap-2">
                      <strong className="text-sm">{e.method ?? 'Avaliação'} <span className="text-muted font-normal">— nível {e.level}</span></strong>
                      <span className="text-muted text-xs">{fmtDate(e.evaluation_date)}</span>
                    </div>
                    {e.notes && <p className="text-sm text-muted mt-1">{e.notes}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {d.pp?.bio && <Card className="p-5"><h3 className="label-caps text-muted mb-2">Bio</h3><p className="text-sm">{d.pp.bio}</p></Card>}
        </div>
      </div>

      <Modal open={evalOpen} onClose={() => setEvalOpen(false)} title="Nova avaliação">
        <form onSubmit={saveEvaluation} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nível">
              <Select value={evalForm.level} onChange={(e) => setEvalForm({ ...evalForm, level: Number(e.target.value) })}>
                <option value={1}>1 — Iniciante (autoavaliação)</option>
                <option value={2}>2 — Intermediário (estruturada)</option>
                <option value={3}>3 — Profissional (supervisionada)</option>
              </Select>
            </Field>
            <Field label="Data"><Input type="date" value={evalForm.date} onChange={(e) => setEvalForm({ ...evalForm, date: e.target.value })} /></Field>
          </div>
          <Field label="Método"><Input value={evalForm.method} onChange={(e) => setEvalForm({ ...evalForm, method: e.target.value })} placeholder="Ex.: Teste de velocidade 30m, observação em treino" /></Field>
          <Field label="Observações"><Textarea value={evalForm.notes} onChange={(e) => setEvalForm({ ...evalForm, notes: e.target.value })} /></Field>

          <div>
            <p className="label-caps text-muted mb-2">Atributos (0–100)</p>
            <div className="space-y-4 max-h-64 overflow-y-auto scroll-thin pr-1">
              {Object.entries(ATTRIBUTE_GROUPS).map(([group, attrs]) => (
                <div key={group}>
                  <p className="text-xs font-bold text-accent2 mb-1.5">{group}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {attrs.map((a) => (
                      <label key={a.code} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-muted">{a.label}</span>
                        <Input type="number" min={0} max={100} className="!min-h-[38px] !w-20 !px-2 text-center"
                          value={attrVals[a.code] ?? ''} onChange={(e) => setAttrVals({ ...attrVals, [a.code]: e.target.value })} />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="label-caps text-muted mb-2">Testes (opcional)</p>
            {tests.map((t, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_80px_60px] gap-2 mb-2">
                <Input placeholder="Nome do teste" value={t.name} onChange={(e) => setTests(tests.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
                <Input placeholder="Metodologia" value={t.methodology} onChange={(e) => setTests(tests.map((x, j) => j === i ? { ...x, methodology: e.target.value } : x))} />
                <Input type="number" step="0.01" placeholder="Resultado" value={t.result} onChange={(e) => setTests(tests.map((x, j) => j === i ? { ...x, result: e.target.value } : x))} />
                <Input placeholder="Unid." value={t.unit} onChange={(e) => setTests(tests.map((x, j) => j === i ? { ...x, unit: e.target.value } : x))} />
              </div>
            ))}
            <Button type="button" variant="ghost" onClick={() => setTests([...tests, { name: '', methodology: '', result: '', unit: '' }])}>+ Adicionar teste</Button>
          </div>
          <Button type="submit" loading={saving} className="w-full">Salvar avaliação</Button>
        </form>
      </Modal>

      <Modal open={badgeOpen} onClose={() => setBadgeOpen(false)} title="Conceder emblema">
        <div className="grid grid-cols-2 gap-3">
          {d.allBadges.filter((b) => b.category === 'atleta').map((b) => (
            <button key={b.id} onClick={() => awardBadge(b.id)} className="border border-line rounded-xl p-3 text-left hover:border-accent2">
              {b.asset_path && <img src={b.asset_path} alt={b.name} className="w-12 h-12 mb-2" />}
              <p className="font-bold text-sm">{b.name}</p>
              <p className="text-xs text-muted">{b.criterion}</p>
            </button>
          ))}
        </div>
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
