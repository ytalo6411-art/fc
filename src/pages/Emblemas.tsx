import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, notify } from '../lib/db';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Badge, PlayerBadge, Profile } from '../lib/types';

const TIER_TONE: Record<string, 'warn' | 'info' | 'success' | 'neutral'> = { bronze: 'neutral', prata: 'info', ouro: 'warn', elite: 'success' };

export function Emblemas() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [filter, setFilter] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);
  const [awardOpen, setAwardOpen] = useState(false);
  const [award, setAward] = useState({ athlete: '', badge: '', notes: '' });

  const state = useAsync(async () => {
    if (!user) return null;
    const [badges, mine, all, profiles] = await Promise.all([
      dbList<Badge>('badges'),
      dbList<PlayerBadge>('player_badges', { eq: { athlete_user_id: user.id } }),
      dbList<PlayerBadge>('player_badges'),
      dbList<Profile>('profiles'),
    ]);
    return { badges, mine, all, profiles };
  }, [user?.id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data || !user) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  const canAward = ['treinador', 'preparador', 'analista', 'academia', 'clube', 'admin'].includes(user.role);
  const mineIds = new Set(d.mine.map((m) => m.badge_id));

  const visible = d.badges.filter((b) => {
    const q = filter.toLowerCase();
    return (!q || b.name.toLowerCase().includes(q) || (b.criterion ?? '').toLowerCase().includes(q))
      && (!onlyMine || mineIds.has(b.id));
  });

  const doAward = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbInsert('player_badges', {
        athlete_user_id: award.athlete, badge_id: award.badge, awarded_by: user.id,
        validation_status: 'pendente',
      });
      await notify(award.athlete, 'Novo emblema', `Um emblema foi registrado no seu perfil: ${d.badges.find((b) => b.id === award.badge)?.name ?? ''}.`, 'achievement');
      show('Emblema atribuído (com origem e validação registradas).');
      setAwardOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const athletes = d.profiles.filter((p) => p.role === 'jogador');

  return (
    <div>
      <PageHeader title="Emblemas" subtitle="Conquistas com critério, origem e nível de validação explícitos."
        action={canAward ? <Button onClick={() => setAwardOpen(true)} icon="emblemas">Atribuir emblema</Button> : undefined} />

      <div className="grid sm:grid-cols-3 gap-3 mb-5 items-end">
        <div className="sm:col-span-2">
          <Field label="Buscar por nome ou critério"><Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Ex.: artilheiro" /></Field>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold pb-3">
          <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} className="w-5 h-5 accent-[#16A34A]" />
          Somente os meus emblemas
        </label>
      </div>

      {visible.length === 0 ? <EmptyState title="Nenhum emblema" text="Ajuste os filtros." /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visible.map((b) => {
            const earned = mineIds.has(b.id);
            const rec = d.mine.find((m) => m.badge_id === b.id);
            return (
              <Card key={b.id} className={`p-4 ${earned ? 'border-2 border-accent' : 'opacity-90'}`}>
                <div className="flex items-start gap-3">
                  <img src={b.asset_path ?? '/assets/badges/base-prata.svg'} alt="" width={56} height={56} className="w-14 h-14 object-contain shrink-0" loading="lazy" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold">{b.name}</p>
                      <Pill tone={TIER_TONE[b.tier] ?? 'neutral'}>{b.tier}</Pill>
                    </div>
                    <p className="text-muted text-xs mt-0.5">{b.category}</p>
                    <p className="text-sm mt-1">{b.description}</p>
                    <p className="text-xs text-muted mt-1"><span className="font-bold">Critério:</span> {b.criterion}</p>
                    {earned && rec && (
                      <p className="text-xs mt-1 text-accent2 font-semibold">
                        Conquistado em {fmtDate(rec.awarded_at)} • Origem: {rec.awarded_by ? 'profissional/instituição' : 'sistema'} • Validação: {rec.validation_status}
                      </p>
                    )}
                    {!earned && <p className="text-xs mt-1 text-muted">Ainda não conquistado no seu perfil.</p>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={awardOpen} onClose={() => setAwardOpen(false)} title="Atribuir emblema">
        <form onSubmit={doAward} className="space-y-4">
          <Field label="Atleta">
            <Select required value={award.athlete} onChange={(e) => setAward({ ...award, athlete: e.target.value })}>
              <option value="">Selecione</option>{athletes.map((a) => <option key={a.id} value={a.id}>{a.full_name ?? a.email}</option>)}
            </Select>
          </Field>
          <Field label="Emblema">
            <Select required value={award.badge} onChange={(e) => setAward({ ...award, badge: e.target.value })}>
              <option value="">Selecione</option>{d.badges.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.tier})</option>)}
            </Select>
          </Field>
          <Field label="Observação / metodologia" hint="Emblemas atribuídos por profissionais ficam registrados como pendentes de validação institucional.">
            <Input value={award.notes} onChange={(e) => setAward({ ...award, notes: e.target.value })} placeholder="Critério observado" />
          </Field>
          <Button type="submit" className="w-full" disabled={!award.athlete || !award.badge}>Atribuir</Button>
        </form>
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
