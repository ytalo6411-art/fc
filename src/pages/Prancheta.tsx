import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, dbUpdate } from '../lib/db';
import { TacticalBoard } from '../components/TacticalBoard';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, PageHeader, Toast, useToast, useAsync, fmtDateTime } from '../components/ui';
import type { BoardElement, TacticalBoard as BoardRow } from '../lib/types';

const EMPTY: BoardElement[] = [];

export function Prancheta() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [current, setCurrent] = useState<BoardRow | null>(null);
  const [name, setName] = useState('Nova prancheta');
  const [formation, setFormation] = useState('4-3-3');
  const [elements, setElements] = useState<BoardElement[]>(EMPTY);
  const [dirty, setDirty] = useState(false);

  const state = useAsync(async () => dbList<BoardRow>('tactical_boards', { order: 'updated_at', ascending: false }), []);

  const change = (els: BoardElement[], f: string) => {
    setElements(els); setFormation(f); setDirty(true);
  };

  const save = async () => {
    if (!user) return;
    try {
      const payload = { name: name.trim() || 'Prancheta', formation, elements };
      if (current) {
        await dbUpdate('tactical_boards', current.id, payload);
        show('Prancheta atualizada.');
      } else {
        const row = await dbInsert<BoardRow>('tactical_boards', { ...payload, owner_user_id: user.id });
        setCurrent(row);
        show('Prancheta salva.');
      }
      setDirty(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const open = (row: BoardRow) => {
    if (dirty && !window.confirm('Alterações não salvas serão perdidas. Continuar?')) return;
    setCurrent(row); setName(row.name); setFormation(row.formation ?? '4-3-3');
    setElements(row.elements ?? []); setDirty(false);
  };

  const novo = () => {
    if (dirty && !window.confirm('Alterações não salvas serão perdidas. Continuar?')) return;
    setCurrent(null); setName('Nova prancheta'); setFormation('4-3-3'); setElements(EMPTY); setDirty(false);
  };

  const remove = async (row: BoardRow) => {
    await dbRemove('tactical_boards', row.id);
    if (current?.id === row.id) novo();
    show('Prancheta excluída.');
    state.reload();
  };

  return (
    <div>
      <PageHeader title="Prancheta tática" subtitle="Campo interativo com jogadores, setas, zonas e formações."
        action={<Button onClick={novo} icon="prancheta">Nova prancheta</Button>} />
      <div className="grid lg:grid-cols-[240px_1fr] gap-4 items-start">
        <Card className="p-4">
          <p className="label text-muted mb-2">Salvas</p>
          {state.loading ? <Loading /> : state.error ? <p className="text-danger text-sm">{state.error}</p> : state.data?.length === 0 ? (
            <p className="text-muted text-sm">Nenhuma prancheta salva ainda.</p>
          ) : (
            <ul className="space-y-1 max-h-72 overflow-y-auto scroll-thin">
              {state.data?.map((row) => (
                <li key={row.id} className="flex items-center gap-1">
                  <button onClick={() => open(row)} className={`flex-1 text-left px-2 py-2 rounded-lg text-sm font-semibold hover:bg-surface2 ${current?.id === row.id ? 'bg-accent/20 text-accent2' : ''}`}>
                    {row.name}
                    <span className="block text-[11px] font-normal text-muted">{fmtDateTime(row.updated_at)}</span>
                  </button>
                  <button onClick={() => remove(row)} className="text-danger text-xs font-bold px-1" aria-label="Excluir">✕</button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div>
          <div className="flex flex-wrap gap-3 items-end mb-3">
            <div className="min-w-[220px]">
              <Field label="Nome da prancheta">
                <Input value={name} onChange={(e) => { setName(e.target.value); setDirty(true); }} />
              </Field>
            </div>
            <Button onClick={save}>{dirty ? 'Salvar alterações' : 'Salvar'}</Button>
            {dirty && <span className="text-amber text-xs font-bold pb-3">Alterações não salvas</span>}
          </div>
          <TacticalBoard elements={elements} formation={formation} onChange={change} />
        </div>
      </div>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
