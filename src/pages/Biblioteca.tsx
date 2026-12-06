import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, dbUpdate } from '../lib/db';
import { EXERCISE_CATEGORIES } from '../lib/data';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Select, Textarea, Toast, useToast, useAsync } from '../components/ui';
import type { Exercise } from '../lib/types';

export function Biblioteca() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [onlyFav, setOnlyFav] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Finalização', objective: '', players_count: '', duration_min: '', intensity: 'Média', materials: '', instructions: '' });
  const [saving, setSaving] = useState(false);

  const state = useAsync(async () => dbList<Exercise>('exercises', { order: 'created_at', ascending: false }), []);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const filtered = state.data.filter((e) => {
    const q = search.toLowerCase();
    return (!q || e.name.toLowerCase().includes(q) || (e.objective ?? '').toLowerCase().includes(q))
      && (!cat || e.category === cat)
      && (!onlyFav || e.is_favorite);
  });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await dbInsert('exercises', {
        owner_user_id: user.id, name: form.name, category: form.category, objective: form.objective || null,
        players_count: form.players_count ? Number(form.players_count) : null,
        duration_min: form.duration_min ? Number(form.duration_min) : null,
        intensity: form.intensity, materials: form.materials || null, instructions: form.instructions || null,
      });
      show('Exercício criado.');
      setOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  const toggleFav = async (ex: Exercise) => {
    await dbUpdate('exercises', ex.id, { is_favorite: !ex.is_favorite });
    state.reload();
  };

  const remove = async (ex: Exercise) => {
    await dbRemove('exercises', ex.id);
    show('Exercício excluído.');
    state.reload();
  };

  return (
    <div>
      <PageHeader title="Biblioteca de exercícios" subtitle="Exercícios organizados por categoria, com instruções e materiais."
        action={<Button onClick={() => setOpen(true)} icon="documentos">Novo exercício</Button>} />
      <div className="grid sm:grid-cols-3 gap-3 mb-5 items-end">
        <Field label="Buscar"><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome ou objetivo" /></Field>
        <Field label="Categoria">
          <Select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Todas</option>{EXERCISE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </Field>
        <label className="flex items-center gap-2 text-sm font-semibold pb-3">
          <input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} className="w-5 h-5 accent-[#16A34A]" />
          Somente favoritos
        </label>
      </div>

      {filtered.length === 0 ? <EmptyState title="Nenhum exercício" text="Ajuste os filtros ou crie um novo exercício." /> : (
        <div className="grid sm:grid-cols-2 gap-3">
          {filtered.map((ex) => (
            <Card key={ex.id} className="p-4">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-bold">{ex.name}</p>
                  <p className="text-muted text-xs">{ex.category} • {ex.players_count ?? '—'} jogadores • {ex.duration_min ?? '—'} min • {ex.intensity ?? ''}</p>
                </div>
                <button onClick={() => toggleFav(ex)} className={`text-2xl leading-none ${ex.is_favorite ? 'text-amber' : 'text-muted'}`} aria-label="Favoritar">★</button>
              </div>
              {ex.objective && <p className="text-sm mt-2"><span className="text-muted">Objetivo:</span> {ex.objective}</p>}
              {ex.instructions && <p className="text-sm text-muted mt-1">{ex.instructions}</p>}
              {ex.materials && <p className="text-xs text-muted mt-1">Materiais: {ex.materials}</p>}
              {ex.owner_user_id === user?.id && <button onClick={() => remove(ex)} className="text-danger text-xs font-bold mt-2">Excluir</button>}
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Novo exercício">
        <form onSubmit={create} className="space-y-4">
          <Field label="Nome"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Categoria">
            <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {EXERCISE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Objetivo"><Input value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} /></Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Jogadores"><Input type="number" value={form.players_count} onChange={(e) => setForm({ ...form, players_count: e.target.value })} /></Field>
            <Field label="Duração (min)"><Input type="number" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} /></Field>
            <Field label="Intensidade">
              <Select value={form.intensity} onChange={(e) => setForm({ ...form, intensity: e.target.value })}>
                <option>Baixa</option><option>Média</option><option>Alta</option>
              </Select>
            </Field>
          </div>
          <Field label="Materiais"><Input value={form.materials} onChange={(e) => setForm({ ...form, materials: e.target.value })} /></Field>
          <Field label="Instruções"><Textarea value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} /></Field>
          <Button type="submit" loading={saving} className="w-full">Salvar exercício</Button>
        </form>
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
