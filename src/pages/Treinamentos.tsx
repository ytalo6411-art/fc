import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, dbUpdate, notify } from '../lib/db';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Select, Textarea, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { AcademyMember, Attendance, Exercise, Profile, Team, TrainingSession } from '../lib/types';

export function Treinamentos() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [open, setOpen] = useState(false);
  const [attendSession, setAttendSession] = useState<TrainingSession | null>(null);
  const [form, setForm] = useState({ title: '', objective: '', category: '', duration_min: '', intensity: 'Média', materials: '', notes: '', scheduled_at: '', team_id: '' });
  const [saving, setSaving] = useState(false);

  const state = useAsync(async () => {
    const [sessions, teams, exercises] = await Promise.all([
      dbList<TrainingSession>('training_sessions', { order: 'scheduled_at', ascending: false }),
      dbList<Team>('teams'),
      dbList<Exercise>('exercises'),
    ]);
    return { sessions, teams, exercises };
  }, []);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await dbInsert('training_sessions', {
        coach_user_id: user.id, title: form.title, objective: form.objective || null,
        category: form.category || null, duration_min: form.duration_min ? Number(form.duration_min) : null,
        intensity: form.intensity, materials: form.materials || null, notes: form.notes || null,
        scheduled_at: form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
        team_id: form.team_id || null, exercises: [],
      });
      show('Sessão criada.');
      setOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  const remove = async (s: TrainingSession) => {
    await dbRemove('training_sessions', s.id);
    show('Sessão excluída.');
    state.reload();
  };

  return (
    <div>
      <PageHeader title="Treinamentos" subtitle="Planejamento de sessões e controle de presença."
        action={<Button onClick={() => setOpen(true)} icon="treinamentos">Nova sessão</Button>} />
      {d.sessions.length === 0 ? <EmptyState title="Nenhuma sessão" text="Crie sua primeira sessão de treinamento." /> : (
        <div className="space-y-3">
          {d.sessions.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-bold">{s.title}</p>
                  <p className="text-muted text-xs">{s.scheduled_at ? fmtDate(s.scheduled_at) : 'Sem data'} • {s.category ?? ''} • {s.duration_min ?? '—'} min • Intensidade: {s.intensity ?? '—'}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setAttendSession(s)}>Presença</Button>
                  {s.coach_user_id === user?.id && <Button variant="danger" onClick={() => remove(s)}>Excluir</Button>}
                </div>
              </div>
              {s.objective && <p className="text-sm mt-2"><span className="text-muted">Objetivo:</span> {s.objective}</p>}
              {s.materials && <p className="text-sm"><span className="text-muted">Materiais:</span> {s.materials}</p>}
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Nova sessão de treinamento">
        <form onSubmit={create} className="space-y-4">
          <Field label="Título"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ex.: Treino técnico — finalização" /></Field>
          <Field label="Objetivo"><Textarea value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Categoria"><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Sub-15" /></Field>
            <Field label="Duração (min)"><Input type="number" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} placeholder="90" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Intensidade">
              <Select value={form.intensity} onChange={(e) => setForm({ ...form, intensity: e.target.value })}>
                <option>Baixa</option><option>Média</option><option>Alta</option>
              </Select>
            </Field>
            <Field label="Data e hora"><Input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></Field>
          </div>
          <Field label="Equipe">
            <Select value={form.team_id} onChange={(e) => setForm({ ...form, team_id: e.target.value })}>
              <option value="">Nenhuma</option>{d.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </Field>
          <Field label="Materiais"><Input value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} placeholder="Cones, bolas, coletes..." /></Field>
          <Field label="Observações"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <Button type="submit" loading={saving} className="w-full">Criar sessão</Button>
        </form>
      </Modal>

      {attendSession && <AttendanceModal session={attendSession} onClose={() => setAttendSession(null)} />}
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}

function AttendanceModal({ session, onClose }: { session: TrainingSession; onClose: () => void }) {
  const { toast, show } = useToast();
  const [marks, setMarks] = useState<Record<string, boolean>>({});
  const state = useAsync(async () => {
    const [members, profiles, attendance] = await Promise.all([
      dbList<AcademyMember>('academy_members'),
      dbList<Profile>('profiles'),
      dbList<Attendance>('attendance', { eq: { session_id: session.id } }),
    ]);
    const map = new Map(profiles.map((p) => [p.id, p]));
    const athletes = members.filter((m) => m.member_role === 'atleta').map((m) => map.get(m.user_id)).filter(Boolean) as Profile[];
    const initial: Record<string, boolean> = {};
    for (const a of attendance) initial[a.athlete_user_id] = a.present;
    setMarks(initial);
    return athletes;
  }, [session.id]);

  const save = async () => {
    try {
      for (const [athleteId, present] of Object.entries(marks)) {
        const existing = await dbList<Attendance>('attendance', { eq: { session_id: session.id } });
        const found = existing.find((a) => a.athlete_user_id === athleteId);
        if (found) await dbUpdate('attendance', found.id, { present });
        else await dbInsert('attendance', { session_id: session.id, athlete_user_id: athleteId, present });
      }
      show('Presença salva.');
      onClose();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  return (
    <Modal open onClose={onClose} title={`Presença — ${session.title}`}>
      {state.loading ? <Loading /> : state.data && state.data.length === 0 ? (
        <p className="text-muted text-sm">Nenhum atleta vinculado a academias para marcar presença. Vincule atletas em Academias → membros.</p>
      ) : (
        <>
          <ul className="space-y-2 max-h-72 overflow-y-auto scroll-thin">
            {state.data?.map((a) => (
              <li key={a.id} className="flex items-center justify-between">
                <span className="text-sm font-semibold">{a.full_name}</span>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={marks[a.id] ?? true} onChange={(e) => setMarks({ ...marks, [a.id]: e.target.checked })} className="w-5 h-5 accent-[#16A34A]" />
                  Presente
                </label>
              </li>
            ))}
          </ul>
          <Button className="w-full mt-4" onClick={save}>Salvar presença</Button>
        </>
      )}
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </Modal>
  );
}
