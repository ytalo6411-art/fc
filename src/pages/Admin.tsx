import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { adminSetUser, audit, dbInsert, dbList, dbSetting, dbUpsert } from '../lib/db';
import { DEFAULT_WEIGHTS, ROLES } from '../lib/data';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Stat, Toast, useToast, useAsync, fmtDateTime } from '../components/ui';
import type { AuditLog, Badge, CategoryRow, Evaluation, Profile } from '../lib/types';

type Weights = Record<string, Record<string, number>>;

export function Admin() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [tab, setTab] = useState<'usuarios' | 'pesos' | 'categorias' | 'auditoria'>('usuarios');
  const [q, setQ] = useState('');
  const [editUser, setEditUser] = useState<Profile | null>(null);
  const [editRole, setEditRole] = useState('');
  const [editAdmin, setEditAdmin] = useState(false);
  const [newCat, setNewCat] = useState({ name: '', age_range: '' });
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);

  const state = useAsync(async () => {
    const [profiles, audits, categories, badges, evals, storedWeights] = await Promise.all([
      dbList<Profile>('profiles', { order: 'created_at', ascending: false }),
      dbList<AuditLog>('audit_logs', { order: 'created_at', ascending: false }),
      dbList<CategoryRow>('categories'),
      dbList<Badge>('badges'),
      dbList<Evaluation>('evaluations'),
      dbSetting('overall_weights'),
    ]);
    if (storedWeights && typeof storedWeights === 'object') setWeights(storedWeights as Weights);
    return { profiles, audits, categories, badges, evals };
  }, []);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  if (!user?.is_admin) return <ErrorState message="Acesso restrito: área administrativa." />;
  const d = state.data;
  const filtered = d.profiles.filter((p) => {
    const term = q.toLowerCase();
    return !term || (p.full_name ?? '').toLowerCase().includes(term) || p.email.toLowerCase().includes(term);
  });

  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    try {
      await adminSetUser(editUser.id, editRole, editAdmin);
      await audit(user.id, 'admin_role_change', 'profiles', editUser.id);
      show('Usuário atualizado.');
      setEditUser(null);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const saveWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbUpsert('app_settings', { key: 'overall_weights', value: weights, updated_at: new Date().toISOString() });
      await audit(user.id, 'overall_weights_update', 'app_settings', 'overall_weights');
      show('Pesos do overall salvos (versão aplicada a novos cálculos).');
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const setWeight = (group: string, code: string, v: string) => {
    setWeights((w) => ({ ...w, [group]: { ...w[group], [code]: Number(v) || 0 } }));
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dbInsert('categories', { name: newCat.name, age_range: newCat.age_range || null, academy_id: null });
      await audit(user.id, 'category_create', 'categories', newCat.name);
      show('Categoria criada.');
      setNewCat({ name: '', age_range: '' });
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const counts = {
    users: d.profiles.length,
    athletes: d.profiles.filter((p) => p.role === 'jogador').length,
    institutions: d.profiles.filter((p) => p.role === 'academia' || p.role === 'clube').length,
    evals: d.evals.length,
  };

  const TABS = [
    { id: 'usuarios', label: 'Usuários' },
    { id: 'pesos', label: 'Pesos do overall' },
    { id: 'categorias', label: 'Categorias' },
    { id: 'auditoria', label: 'Auditoria' },
  ] as const;

  return (
    <div>
      <PageHeader title="Administração" subtitle="Gestão de usuários, pesos do overall, categorias e auditoria — protegida por permissão no banco." />
      <div className="grid sm:grid-cols-4 gap-3 mb-5">
        <Stat label="Usuários" value={counts.users} icon="perfil" />
        <Stat label="Atletas" value={counts.athletes} icon="atletas" />
        <Stat label="Instituições" value={counts.institutions} icon="academia" />
        <Stat label="Avaliações" value={counts.evals} icon="avaliacoes" />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-3 py-2 rounded-xl text-sm font-bold ${tab === t.id ? 'bg-accent text-white' : 'bg-surface2'}`}>{t.label}</button>
        ))}
      </div>

      {tab === 'usuarios' && (
        <>
          <div className="mb-3 max-w-sm"><Field label="Buscar usuário"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome ou e-mail" /></Field></div>
          <div className="space-y-2">
            {filtered.map((p) => (
              <Card key={p.id} className="p-3 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[200px]">
                  <p className="font-bold text-sm">{p.full_name ?? '—'} {p.is_admin && <Pill tone="warn">admin</Pill>}</p>
                  <p className="text-xs text-muted">{p.email}</p>
                </div>
                <Pill>{ROLES[p.role] ?? p.role}</Pill>
                <span className="text-xs text-muted">{new Date(p.created_at).toLocaleDateString('pt-BR')}</span>
                <Button variant="secondary" onClick={() => { setEditUser(p); setEditRole(p.role); setEditAdmin(p.is_admin); }}>Gerenciar</Button>
              </Card>
            ))}
            {filtered.length === 0 && <EmptyState title="Nenhum usuário" text="Ajuste a busca." />}
          </div>
        </>
      )}

      {tab === 'pesos' && (
        <form onSubmit={saveWeights}>
          <Card className="p-4 mb-4">
            <p className="text-sm text-muted mb-4">Os pesos entram em novos cálculos de overall (versão fica registrada em <code>app_settings</code>). O histórico de resultados anteriores não é alterado.</p>
            <div className="grid sm:grid-cols-2 gap-6">
              {Object.entries(weights).map(([group, ws]) => (
                <div key={group}>
                  <p className="label text-accent2 mb-2">{group}</p>
                  <div className="space-y-2">
                    {Object.entries(ws).map(([code, val]) => (
                      <label key={code} className="flex items-center gap-2 text-sm">
                        <span className="flex-1">{code}</span>
                        <Input type="number" step="0.05" min={0} value={val} onChange={(e) => setWeight(group, code, e.target.value)} className="w-20 min-h-[36px] px-2" />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Button type="submit" className="mt-5">Salvar pesos</Button>
            <Button type="button" variant="ghost" onClick={() => setWeights(DEFAULT_WEIGHTS)}>Restaurar padrão</Button>
          </Card>
        </form>
      )}

      {tab === 'categorias' && (
        <>
          <form onSubmit={addCategory} className="flex flex-wrap gap-3 items-end mb-4">
            <div className="min-w-[200px]"><Field label="Nome"><Input required value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} placeholder="Sub-19" /></Field></div>
            <div className="min-w-[160px]"><Field label="Faixa etária"><Input value={newCat.age_range} onChange={(e) => setNewCat({ ...newCat, age_range: e.target.value })} placeholder="16-18" /></Field></div>
            <Button type="submit">Criar categoria</Button>
          </form>
          <div className="grid sm:grid-cols-3 gap-2">
            {d.categories.map((c) => (
              <Card key={c.id} className="p-3"><p className="font-bold text-sm">{c.name}</p><p className="text-xs text-muted">{c.age_range ?? '—'} {c.academy_id ? '• academia' : '• global'}</p></Card>
            ))}
          </div>
          {d.categories.length === 0 && <EmptyState title="Nenhuma categoria" text="Crie a primeira categoria." />}
        </>
      )}

      {tab === 'auditoria' && (
        <div className="space-y-1">
          {d.audits.length === 0 ? <EmptyState title="Nenhum registro" text="Ações sensíveis aparecerão aqui." /> : d.audits.slice(0, 100).map((a) => (
            <Card key={a.id} className="p-3 text-xs flex flex-wrap gap-2">
              <span className="font-bold text-tx">{a.action}</span>
              <span className="text-muted">{a.entity_type}{a.entity_id ? `#${a.entity_id}` : ''}</span>
              <span className="text-muted ml-auto">{fmtDateTime(a.created_at)}</span>
            </Card>
          ))}
        </div>
      )}

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title={`Gerenciar — ${editUser?.email ?? ''}`}>
        {editUser && (
          <form onSubmit={saveUser} className="space-y-4">
            <Field label="Papel">
              <Select value={editRole} onChange={(e) => setEditRole(e.target.value)}>
                {Object.entries(ROLES).filter(([k]) => k !== 'admin').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                {editUser.is_admin && <option value="admin">Administrador</option>}
              </Select>
            </Field>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={editAdmin} onChange={(e) => setEditAdmin(e.target.checked)} className="w-5 h-5 accent-[#16A34A]" disabled={editUser.id === user.id} />
              Acesso administrativo (is_admin)
            </label>
            <p className="text-xs text-muted">Alterações ficam registradas na auditoria. Você não pode rebaixar a própria conta.</p>
            <Button type="submit" className="w-full">Salvar alterações</Button>
          </form>
        )}
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
