import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbUpdate } from '../lib/db';
import { ALL_ATTRIBUTES } from '../lib/data';
import { computeOverall, validationLevel } from '../lib/overall';
import { BarChart, LineChart } from '../components/charts';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Textarea, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Evaluation, EvaluationTest, OverallHistory, PlayerAttribute, Profile, PlayerProfile } from '../lib/types';

const LEVELS: Record<number, string> = { 1: 'Nível 1 — Iniciante (autodeclarada)', 2: 'Nível 2 — Intermediária (estruturada)', 3: 'Nível 3 — Profissional (supervisionada)' };

export function Avaliacoes() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [open, setOpen] = useState(false);
  const [testFor, setTestFor] = useState<Evaluation | null>(null);
  const [form, setForm] = useState({ athlete: '', level: '1', method: '', notes: '', date: new Date().toISOString().slice(0, 10) });
  const [attrs, setAttrs] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const state = useAsync(async () => {
    if (!user) return null;
    const isAthlete = user.role === 'jogador';
    const [evals, profiles, attrs, history, tests] = await Promise.all([
      dbList<Evaluation>('evaluations', isAthlete ? { eq: { athlete_user_id: user.id }, order: 'evaluation_date', ascending: false } : { order: 'evaluation_date', ascending: false }),
      dbList<Profile>('profiles'),
      dbList<PlayerAttribute>('player_attributes'),
      dbList<OverallHistory>('overall_history', isAthlete ? { eq: { athlete_user_id: user.id }, order: 'created_at', ascending: true } : { order: 'created_at', ascending: true }),
      dbList<EvaluationTest>('evaluation_tests'),
    ]);
    return { isAthlete, evals, profiles, attrs, history, tests };
  }, [user?.id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data || !user) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  const nameOf = (id: string) => d.profiles.find((p) => p.id === id)?.full_name ?? d.profiles.find((p) => p.id === id)?.email ?? '—';

  const athletes = d.profiles.filter((p) => p.role === 'jogador');
  const visibleEvals = d.evals.filter((e) => d.isAthlete ? e.athlete_user_id === user.id : true);
  const val = validationLevel(visibleEvals);
  const overallLine = d.history.map((h) => ({ x: fmtDate(h.created_at) ?? '', y: h.overall }));

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const source = Number(form.level) === 1 ? 'autoavaliacao' : Number(form.level) === 2 ? 'avaliador' : 'supervisionada';
      const ev = await dbInsert<Evaluation>('evaluations', {
        athlete_user_id: form.athlete || user.id, evaluator_user_id: user.id, level: Number(form.level),
        method: form.method || null, notes: form.notes || null, evaluation_date: form.date,
      });
      const entered = Object.entries(attrs).filter(([, v]) => v !== '');
      for (const [code, v] of entered) {
        const meta = ALL_ATTRIBUTES.find((a) => a.code === code);
        await dbInsert('player_attributes', {
          athlete_user_id: form.athlete || user.id, attribute_code: code, group_name: meta?.group ?? 'Técnicos',
          value: Math.max(0, Math.min(100, Number(v))), source, evaluation_id: ev.id,
        });
      }
      // recalcula overall do atleta com os pesos vigentes
      const athleteId = form.athlete || user.id;
      const [allAttrs, profiles] = await Promise.all([
        dbList<PlayerAttribute>('player_attributes', { eq: { athlete_user_id: athleteId } }),
        dbList<PlayerProfile>('player_profiles').then((ps) => ps.find((p) => p.user_id === athleteId) ?? null),
      ]);
      const res = computeOverall(allAttrs, profiles?.primary_position ?? null);
      if (res.overall !== null) {
        await dbInsert('overall_history', { athlete_user_id: athleteId, overall: res.overall, version: res.version, weights: {}, explanation: res.explanation });
      }
      show(`Avaliação registrada.${res.overall !== null ? ` Overall atual: ${res.overall}.` : ' Overall ainda sem dados suficientes.'}`);
      setOpen(false); setAttrs({}); state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  const addTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget as HTMLFormElement);
    try {
      await dbInsert('evaluation_tests', {
        evaluation_id: testFor!.id, test_name: String(f.get('test_name')), methodology: String(f.get('methodology') || ''),
        result: f.get('result') ? Number(f.get('result')) : null, unit: String(f.get('unit') || ''), observations: String(f.get('observations') || ''),
      });
      show('Teste registrado.');
      setTestFor(null); state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  return (
    <div>
      <PageHeader title="Avaliações" subtitle={d.isAthlete ? 'Suas avaliações, testes e evolução de overall.' : 'Avaliações registradas pela equipe, com origem e nível de confiabilidade.'}
        action={<Button onClick={() => setOpen(true)} icon="avaliacoes">{d.isAthlete ? 'Autoavaliação' : 'Nova avaliação'}</Button>} />

      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        <Card className="p-4"><p className="label text-muted">Avaliações visíveis</p><p className="num-cond text-3xl mt-1">{visibleEvals.length}</p></Card>
        <Card className="p-4"><p className="label text-muted">Nível de validação</p><p className="text-sm font-bold mt-2">{val.label}</p></Card>
        <Card className="p-4"><p className="label text-muted">Overall atual</p><p className="num-cond text-3xl mt-1">{d.history.length ? d.history[d.history.length - 1].overall : '—'}</p></Card>
      </div>

      {overallLine.length > 1 && (
        <Card className="p-4 mb-6">
          <p className="label text-muted mb-2">Evolução do overall</p>
          <LineChart points={overallLine} />
        </Card>
      )}

      {visibleEvals.length === 0 ? <EmptyState title="Nenhuma avaliação" text="Registre uma avaliação para iniciar o histórico." /> : (
        <div className="space-y-3">
          {visibleEvals.map((ev) => {
            const tests = d.tests.filter((t) => t.evaluation_id === ev.id);
            const evAttrs = d.attrs.filter((a) => a.evaluation_id === ev.id);
            return (
              <Card key={ev.id} className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/app/atletas/${ev.athlete_user_id}`} className="font-bold hover:text-accent2">{nameOf(ev.athlete_user_id)}</Link>
                  <Pill tone={ev.level === 3 ? 'success' : ev.level === 2 ? 'info' : 'warn'}>{LEVELS[ev.level]}</Pill>
                  <span className="text-muted text-xs">{fmtDate(ev.evaluation_date)}</span>
                  <span className="text-muted text-xs">Avaliador: {ev.evaluator_user_id === user.id ? 'você' : nameOf(ev.evaluator_user_id)}</span>
                  <Button variant="ghost" onClick={() => setTestFor(ev)}>+ Teste físico</Button>
                </div>
                {ev.method && <p className="text-sm mt-1"><span className="text-muted">Metodologia:</span> {ev.method}</p>}
                {ev.notes && <p className="text-sm text-muted">{ev.notes}</p>}
                {evAttrs.length > 0 && (
                  <div className="mt-3">
                    <BarChart items={evAttrs.slice(0, 12).map((a) => ({ label: ALL_ATTRIBUTES.find((x) => x.code === a.attribute_code)?.label ?? a.attribute_code, value: Number(a.value) }))} />
                    <p className="text-[11px] text-muted mt-1">Fonte dos dados: {evAttrs[0].source === 'autoavaliacao' ? 'autodeclarado (não verificado)' : evAttrs[0].source}</p>
                  </div>
                )}
                {tests.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {tests.map((t) => (
                      <li key={t.id} className="text-sm">🧪 <span className="font-semibold">{t.test_name}</span>: {t.result ?? '—'} {t.unit ?? ''} <span className="text-muted text-xs">({t.methodology ?? 'sem metodologia registrada'})</span></li>
                    ))}
                  </ul>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={d.isAthlete ? 'Autoavaliação (Nível 1)' : 'Nova avaliação'}>
        <form onSubmit={create} className="space-y-4">
          {!d.isAthlete && (
            <Field label="Atleta">
              <Select required value={form.athlete} onChange={(e) => setForm({ ...form, athlete: e.target.value })}>
                <option value="">Selecione</option>
                {athletes.map((a) => <option key={a.id} value={a.id}>{a.full_name ?? a.email}</option>)}
              </Select>
            </Field>
          )}
          <Field label="Nível da avaliação" hint="O nível representa a confiabilidade do processo, não a qualidade técnica do jogador.">
            <Select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
              <option value="1">Nível 1 — Iniciante (autodeclarada)</option>
              <option value="2">Nível 2 — Intermediária (estruturada)</option>
              <option value="3">Nível 3 — Profissional (supervisionada)</option>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Data"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Metodologia"><Input value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} placeholder="Testes de campo" /></Field>
          </div>
          <p className="label text-muted">Atributos (0–100, deixe em branco os não avaliados)</p>
          <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto scroll-thin">
            {ALL_ATTRIBUTES.map((a) => (
              <label key={a.code} className="flex items-center gap-2 text-xs">
                <span className="flex-1">{a.label}</span>
                <Input type="number" min={0} max={100} value={attrs[a.code] ?? ''} onChange={(e) => setAttrs({ ...attrs, [a.code]: e.target.value })} className="w-16 min-h-[34px] px-2" placeholder="—" />
              </label>
            ))}
          </div>
          <Field label="Observações"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <Button type="submit" loading={saving} className="w-full">Registrar avaliação</Button>
        </form>
      </Modal>

      <Modal open={!!testFor} onClose={() => setTestFor(null)} title="Registrar teste físico">
        {testFor && (
          <form onSubmit={addTest} className="space-y-3">
            <Field label="Nome do teste"><Input name="test_name" required placeholder="Teste de velocidade 10m" /></Field>
            <Field label="Metodologia"><Input name="methodology" placeholder="2 tentativas, melhor resultado" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Resultado"><Input name="result" type="number" step="any" /></Field>
              <Field label="Unidade"><Input name="unit" placeholder="s / m / reps" /></Field>
            </div>
            <Field label="Observações"><Textarea name="observations" /></Field>
            <Button type="submit" className="w-full">Salvar teste</Button>
            <p className="text-xs text-muted">Registros esportivos — não constituem avaliação clínica ou diagnóstico.</p>
          </form>
        )}
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
