import React, { useMemo, useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, dbUpdate, notify } from '../lib/db';
import { APPOINTMENT_TYPES } from '../lib/data';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Textarea, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Appointment, Team } from '../lib/types';

export function Agenda() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [view, setView] = useState<'mes' | 'lista'>('mes');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Appointment | null>(null);
  const [form, setForm] = useState({ title: '', type: 'treinamento', event_date: new Date().toISOString().slice(0, 10), start_time: '09:00', end_time: '', venue: '', responsible: '', participants: '', notes: '', status: 'confirmado', team_id: '' });
  const [saving, setSaving] = useState(false);

  const state = useAsync(async () => {
    const [appts, teams] = await Promise.all([
      dbList<Appointment>('appointments', { order: 'event_date', ascending: true }),
      dbList<Team>('teams'),
    ]);
    return { appts, teams };
  }, []);

  const mine = useMemo(() => {
    if (!state.data || !user) return [];
    return state.data.appts.filter((a) =>
      a.owner_user_id === user.id ||
      a.participants?.includes(user.full_name ?? '') ||
      (a.academy_id && user.role !== 'jogador'),
    );
  }, [state.data, user]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;

  const monthAppts = mine.filter((a) => a.event_date.startsWith(month));
  const conflicts = monthAppts.filter((a, i) => monthAppts.some((b, j) => j !== i && b.event_date === a.event_date && b.start_time < (a.end_time ?? '23:59') && a.start_time < (b.end_time ?? '23:59')));

  const openNew = () => { setEdit(null); setForm({ title: '', type: 'treinamento', event_date: new Date().toISOString().slice(0, 10), start_time: '09:00', end_time: '', venue: '', responsible: '', participants: '', notes: '', status: 'confirmado', team_id: '' }); setOpen(true); };
  const openEdit = (a: Appointment) => { setEdit(a); setForm({ title: a.title, type: a.type, event_date: a.event_date, start_time: a.start_time.slice(0, 5), end_time: a.end_time?.slice(0, 5) ?? '', venue: a.venue ?? '', responsible: a.responsible ?? '', participants: (a.participants ?? []).join(', '), notes: a.notes ?? '', status: a.status, team_id: a.team_id ?? '' }); setOpen(true); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const payload = {
        title: form.title, type: form.type, event_date: form.event_date, start_time: form.start_time,
        end_time: form.end_time || null, venue: form.venue || null, responsible: form.responsible || null,
        participants: form.participants.split(',').map((s) => s.trim()).filter(Boolean),
        notes: form.notes || null, status: form.status, team_id: form.team_id || null,
      };
      if (edit) {
        await dbUpdate('appointments', edit.id, payload);
        show('Compromisso atualizado.');
      } else {
        await dbInsert('appointments', { ...payload, owner_user_id: user.id });
        show('Compromisso criado.');
      }
      setOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  const remove = async (a: Appointment) => {
    await dbRemove('appointments', a.id);
    show('Compromisso excluído.');
    state.reload();
  };

  const daysInMonth = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
  const byDay = new Map<number, Appointment[]>();
  for (const a of monthAppts) {
    const day = Number(a.event_date.slice(8, 10));
    byDay.set(day, [...(byDay.get(day) ?? []), a]);
  }

  return (
    <div>
      <PageHeader title="Agenda" subtitle="Treinos, partidas, avaliações, reuniões e eventos."
        action={<Button onClick={openNew} icon="agenda">Novo compromisso</Button>} />
      <div className="flex flex-wrap gap-3 items-end mb-4">
        <Field label="Mês"><Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-auto" /></Field>
        <div className="flex gap-2">
          <button onClick={() => setView('mes')} className={`px-3 py-2 rounded-xl text-sm font-bold ${view === 'mes' ? 'bg-accent text-white' : 'bg-surface2'}`}>Mês</button>
          <button onClick={() => setView('lista')} className={`px-3 py-2 rounded-xl text-sm font-bold ${view === 'lista' ? 'bg-accent text-white' : 'bg-surface2'}`}>Lista</button>
        </div>
      </div>

      {conflicts.length > 0 && (
        <div className="bg-amber/15 border border-amber/40 text-amber rounded-xl px-4 py-3 text-sm font-semibold mb-4">
          Atenção: {conflicts.length} compromisso(s) com possível conflito de horário neste mês.
        </div>
      )}

      {mine.length === 0 ? <EmptyState title="Nenhum compromisso" text="Crie treinos, partidas e avaliações para organizar sua rotina." /> : view === 'lista' ? (
        <div className="space-y-2">
          {mine.map((a) => (
            <Card key={a.id} className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]">
                <p className="font-bold">{a.title}</p>
                <p className="text-muted text-xs">{fmtDate(a.event_date)} • {a.start_time.slice(0, 5)}{a.end_time ? `–${a.end_time.slice(0, 5)}` : ''} • {a.venue ?? ''}</p>
              </div>
              <Pill tone={a.status === 'cancelado' ? 'error' : a.status === 'concluido' ? 'success' : 'info'}>{APPOINTMENT_TYPES[a.type] ?? a.type}</Pill>
              <Button variant="ghost" onClick={() => openEdit(a)}>Editar</Button>
              <Button variant="ghost" onClick={() => remove(a)}>Excluir</Button>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1 text-xs">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <div key={i} className="text-center text-muted font-bold py-1">{d}</div>)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const items = byDay.get(day) ?? [];
            return (
              <div key={day} className={`min-h-[64px] border border-line rounded-lg p-1 ${items.length ? 'bg-surface' : ''}`}>
                <span className="font-bold">{day}</span>
                {items.map((a) => (
                  <button key={a.id} onClick={() => openEdit(a)} className="block w-full text-left mt-0.5 bg-accent/20 text-accent2 rounded px-1 py-0.5 truncate font-semibold">
                    {a.start_time.slice(0, 5)} {a.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={edit ? 'Editar compromisso' : 'Novo compromisso'}>
        <form onSubmit={save} className="space-y-4">
          <Field label="Título"><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tipo">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {Object.entries(APPOINTMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="confirmado">Confirmado</option><option value="pendente">Pendente</option><option value="concluido">Concluído</option><option value="cancelado">Cancelado</option>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Data"><Input type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></Field>
            <Field label="Início"><Input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} /></Field>
            <Field label="Fim"><Input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} /></Field>
          </div>
          <Field label="Local"><Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></Field>
          <Field label="Responsável"><Input value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} /></Field>
          <Field label="Participantes (nomes, vírgula)"><Input value={form.participants} onChange={(e) => setForm({ ...form, participants: e.target.value })} placeholder="Equipe Sub-15, Maria, João" /></Field>
          <Field label="Observações"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <Button type="submit" loading={saving} className="w-full">{edit ? 'Salvar alterações' : 'Criar compromisso'}</Button>
        </form>
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
