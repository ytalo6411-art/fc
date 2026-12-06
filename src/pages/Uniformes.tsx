import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, dbUpdate } from '../lib/db';
import { KIT_TYPES } from '../lib/data';
import { DEFAULT_KIT, UniformDesigner, type KitState } from '../components/UniformDesigner';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Select, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Uniform } from '../lib/types';

function kitFromRow(row: Uniform): KitState {
  const c = (row.colors ?? {}) as Record<string, string>;
  return {
    model: row.model || 'classico',
    colors: {
      primary: c.primary ?? DEFAULT_KIT.colors.primary,
      sleeve: c.sleeve ?? DEFAULT_KIT.colors.sleeve,
      accent: c.accent ?? DEFAULT_KIT.colors.accent,
      number: c.number ?? DEFAULT_KIT.colors.number,
    },
    number: row.shirt_number != null ? String(row.shirt_number) : DEFAULT_KIT.number,
    name: row.player_name ?? '',
    sponsor: row.sponsor ?? '',
    collar: row.collar ?? 'v',
    sleeves: row.sleeves ?? 'curta',
    crest: true,
  };
}

export function Uniformes() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [kit, setKit] = useState<KitState>({ ...DEFAULT_KIT });
  const [current, setCurrent] = useState<Uniform | null>(null);
  const [name, setName] = useState('Meu uniforme');
  const [kitType, setKitType] = useState('titular');
  const [open, setOpen] = useState(false);
  const [dirty, setDirty] = useState(false);

  const state = useAsync(async () => dbList<Uniform>('uniforms', { order: 'updated_at', ascending: false }), []);

  const change = (k: KitState) => { setKit(k); setDirty(true); };

  const save = async () => {
    if (!user) return;
    try {
      const payload = {
        name: name.trim() || 'Uniforme', kit_type: kitType, model: kit.model,
        colors: kit.colors, shirt_number: kit.number ? Number(kit.number) || null : null,
        player_name: kit.name || null, sponsor: kit.sponsor || null,
        collar: kit.collar, sleeves: kit.sleeves,
      };
      if (current) {
        await dbUpdate('uniforms', current.id, payload);
        show('Uniforme atualizado.');
      } else {
        const row = await dbInsert<Uniform>('uniforms', { ...payload, owner_user_id: user.id, academy_id: null });
        setCurrent(row);
        show('Uniforme salvo.');
      }
      setDirty(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const openRow = (row: Uniform) => {
    if (dirty && !window.confirm('Alterações não salvas serão perdidas. Continuar?')) return;
    setCurrent(row); setName(row.name); setKitType(row.kit_type); setKit(kitFromRow(row)); setDirty(false);
  };

  const novo = () => {
    if (dirty && !window.confirm('Alterações não salvas serão perdidas. Continuar?')) return;
    setCurrent(null); setName('Meu uniforme'); setKitType('titular'); setKit({ ...DEFAULT_KIT }); setDirty(false);
  };

  const remove = async (row: Uniform) => {
    await dbRemove('uniforms', row.id);
    if (current?.id === row.id) novo();
    show('Uniforme excluído.');
    state.reload();
  };

  const duplicate = async (row: Uniform) => {
    if (!user) return;
    await dbInsert('uniforms', {
      owner_user_id: user.id, academy_id: row.academy_id, name: `${row.name} (cópia)`,
      kit_type: row.kit_type, model: row.model, colors: row.colors,
      shirt_number: row.shirt_number, player_name: row.player_name, sponsor: row.sponsor,
      collar: row.collar, sleeves: row.sleeves,
    });
    show('Uniforme duplicado.');
    state.reload();
  };

  return (
    <div>
      <PageHeader title="Uniformes" subtitle="Configurador com modelo, cores, gola, mangas, número, nome e escudo."
        action={<Button onClick={novo} icon="uniformes">Novo uniforme</Button>} />
      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div>
          <div className="flex flex-wrap gap-3 items-end mb-4">
            <div className="min-w-[200px]">
              <Field label="Nome"><Input value={name} onChange={(e) => { setName(e.target.value); setDirty(true); }} /></Field>
            </div>
            <div className="min-w-[160px]">
              <Field label="Versão">
                <Select value={kitType} onChange={(e) => setKitType(e.target.value)}>
                  {Object.entries(KIT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
              </Field>
            </div>
            <Button onClick={save}>{current ? 'Salvar' : 'Salvar como novo'}</Button>
            {dirty && <span className="text-amber text-xs font-bold pb-3">Alterações não salvas</span>}
          </div>
          <UniformDesigner kit={kit} onChange={change} />
        </div>

        <Card className="p-4">
          <p className="label text-muted mb-2">Uniformes salvos</p>
          {state.loading ? <Loading /> : state.error ? <p className="text-danger text-sm">{state.error}</p> : state.data?.length === 0 ? (
            <EmptyState title="Nenhum uniforme" text="Configure um kit e salve." />
          ) : (
            <ul className="space-y-2 max-h-[560px] overflow-y-auto scroll-thin">
              {state.data?.map((row) => (
                <li key={row.id} className={`rounded-xl border border-line p-3 ${current?.id === row.id ? 'border-accent2 bg-accent/10' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full border border-line shrink-0" style={{ background: (row.colors as Record<string, string>)?.primary ?? '#0B3D2E' }} />
                    <button onClick={() => openRow(row)} className="flex-1 text-left">
                      <span className="font-bold text-sm">{row.name}</span>
                      <span className="block text-[11px] text-muted">{KIT_TYPES[row.kit_type] ?? row.kit_type} • {fmtDate(row.updated_at)}</span>
                    </button>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button variant="ghost" onClick={() => duplicate(row)} className="text-xs min-h-0 py-1">Duplicar</Button>
                    <Button variant="ghost" onClick={() => remove(row)} className="text-xs min-h-0 py-1 text-danger">Excluir</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
