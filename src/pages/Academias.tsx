import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { dbInsert, dbList, dbRemove, dbUpdate, notify, resolveDocumentUrl, uploadDocument, uploadImage } from '../lib/db';
import { Avatar, Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Textarea, Toast, useToast, useAsync } from '../components/ui';
import type { Academy, AcademyMember, DocumentRow, Invitation, Profile, ProfessionalProfile, Team } from '../lib/types';

export function Academias() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', city: '', address: '', responsible: '', contact_email: '', contact_phone: '', categories: '' });
  const [saving, setSaving] = useState(false);
  const canCreate = user && ['academia', 'clube', 'admin'].includes(user.role);

  const state = useAsync(async () => {
    const [acads, members, profiles] = await Promise.all([
      dbList<Academy>('academies', { order: 'created_at', ascending: false }),
      dbList<AcademyMember>('academy_members'),
      dbList<Profile>('profiles'),
    ]);
    const map = new Map(profiles.map((p) => [p.id, p]));
    return acads.map((a) => ({ academy: a, members: members.filter((m) => m.academy_id === a.id), owner: map.get(a.owner_user_id) }));
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await dbInsert('academies', {
        owner_user_id: user.id, name: form.name, description: form.description || null,
        city: form.city || null, address: form.address || null, responsible_name: form.responsible || null,
        contact_email: form.contact_email || null, contact_phone: form.contact_phone || null,
        categories: form.categories.split(',').map((s) => s.trim()).filter(Boolean),
      });
      show('Academia criada.');
      setOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;

  return (
    <div>
      <PageHeader title="Academias" subtitle="Instituições cadastradas na plataforma."
        action={canCreate ? <Button onClick={() => setOpen(true)} icon="academia">Nova academia</Button> : undefined} />
      {state.data.length === 0 ? <EmptyState title="Nenhuma academia ainda" text="Academias criadas por usuários aparecerão aqui." /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {state.data.map(({ academy, members, owner }) => (
            <Link key={academy.id} to={`/app/academias/${academy.id}`}>
              <Card className="p-4 hover:border-accent2 transition-colors">
                <div className="flex items-center gap-3">
                  {academy.crest_url ? <img src={academy.crest_url} alt="" className="w-12 h-12 rounded-xl object-cover" /> : <img src="/assets/brand/simbolo.svg" alt="" className="w-12 h-12" />}
                  <div className="min-w-0">
                    <p className="font-bold truncate">{academy.name}</p>
                    <p className="text-muted text-xs">{academy.city ?? ''} • {members.length} membros</p>
                  </div>
                </div>
                {academy.description && <p className="text-sm text-muted mt-2 line-clamp-2">{academy.description}</p>}
                <p className="text-xs text-muted mt-2">Responsável: {owner?.full_name ?? '—'}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title="Nova academia">
        <form onSubmit={create} className="space-y-4">
          <Field label="Nome"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Descrição"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Cidade"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
            <Field label="Responsável"><Input value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} /></Field>
          </div>
          <Field label="Endereço"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
          <Field label="Categorias (vírgula)"><Input value={form.categories} onChange={(e) => setForm({ ...form, categories: e.target.value })} placeholder="Sub-13, Sub-15" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="E-mail"><Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} /></Field>
            <Field label="Telefone"><Input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} /></Field>
          </div>
          <Button type="submit" loading={saving} className="w-full">Criar academia</Button>
        </form>
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}

export function AcademiaDetalhe() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [teamOpen, setTeamOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [teamForm, setTeamForm] = useState({ name: '', category: '' });
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'atleta' });
  const [saving, setSaving] = useState(false);
  const id = window.location.pathname.split('/').pop()!;

  const state = useAsync(async () => {
    const [acads, members, teams, invites, profiles, docs] = await Promise.all([
      dbList<Academy>('academies', { eq: { id } }),
      dbList<AcademyMember>('academy_members', { eq: { academy_id: id } }),
      dbList<Team>('teams', { eq: { academy_id: id } }),
      dbList<Invitation>('invitations', { eq: { academy_id: id }, order: 'created_at', ascending: false }),
      dbList<Profile>('profiles'),
      dbList<DocumentRow>('documents', { eq: { academy_id: id }, order: 'created_at', ascending: false }),
    ]);
    const map = new Map(profiles.map((p) => [p.id, p]));
    return { academy: acads[0], members: members.map((m) => ({ ...m, profile: map.get(m.user_id) })), teams, invites, docs };
  }, [id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  if (!d.academy) return <EmptyState title="Academia não encontrada" />;
  const isOwner = user?.id === d.academy.owner_user_id;

  const onCrest = async (file: File | undefined) => {
    if (!file || !user) return;
    try {
      const url = await uploadImage('crests', file, `${d.academy.id}/crest-${Date.now()}.${file.name.split('.').pop()}`);
      await dbUpdate('academies', d.academy.id, { crest_url: url });
      show('Escudo atualizado.');
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const createTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await dbInsert('teams', { academy_id: id, owner_user_id: user.id, name: teamForm.name, category: teamForm.category || null });
      show('Equipe criada.');
      setTeamOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  const createInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const inv = await dbInsert<Invitation>('invitations', { academy_id: id, email: inviteForm.email, role: inviteForm.role, created_by: user.id });
      const token = inv.token ?? crypto.randomUUID().replace(/-/g, '').slice(0, 16);
      show(`Convite criado. Código: ${token.slice(0, 8)}`);
      setInviteOpen(false);
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
    setSaving(false);
  };

  const removeMember = async (m: AcademyMember) => {
    await dbRemove('academy_members', m.id);
    show('Membro removido.');
    state.reload();
  };

  const revokeInvite = async (inv: Invitation) => {
    await dbUpdate('invitations', inv.id, { status: 'revogado' });
    show('Convite revogado.');
    state.reload();
  };

  const onDoc = async (file: File | undefined) => {
    if (!file || !user) return;
    try {
      const path = `${d.academy.id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_')}`;
      const stored = await uploadDocument(path, file);
      await dbInsert('documents', { owner_user_id: user.id, academy_id: d.academy.id, name: file.name, url: stored, type: file.type || null });
      show('Documento enviado (bucket privado).');
      state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro no upload', 'error'); }
  };

  const openDoc = async (doc: DocumentRow) => {
    const u = await resolveDocumentUrl(doc.url);
    if (u) window.open(u, '_blank', 'noopener');
    else show('Não foi possível abrir o documento.', 'error');
  };

  return (
    <div>
      <PageHeader title={d.academy.name} subtitle={`${d.academy.city ?? ''} • ${d.academy.address ?? ''}`}
        action={isOwner ? <><Button variant="secondary" onClick={() => setTeamOpen(true)} icon="equipe">Nova equipe</Button><Button onClick={() => setInviteOpen(true)} icon="mensagens">Convidar</Button></> : undefined} />
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="space-y-4">
          <Card className="p-5 text-center">
            {d.academy.crest_url ? <img src={d.academy.crest_url} alt="" className="w-24 h-24 mx-auto rounded-2xl object-cover" /> : <img src="/assets/brand/simbolo.svg" alt="" className="w-24 h-24 mx-auto" />}
            {isOwner && (
              <label className="inline-block mt-3 text-sm font-bold text-accent2 cursor-pointer">
                Trocar escudo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => onCrest(e.target.files?.[0])} />
              </label>
            )}
            {d.academy.description && <p className="text-sm text-muted mt-3">{d.academy.description}</p>}
            <div className="text-left text-sm mt-4 space-y-1.5">
              <p><span className="text-muted">Responsável:</span> {d.academy.responsible_name ?? '—'}</p>
              <p><span className="text-muted">E-mail:</span> {d.academy.contact_email ?? '—'}</p>
              <p><span className="text-muted">Telefone:</span> {d.academy.contact_phone ?? '—'}</p>
              <p><span className="text-muted">Categorias:</span> {(d.academy.categories ?? []).join(', ') || '—'}</p>
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-3">Equipes</h3>
            {d.teams.length === 0 ? <p className="text-muted text-sm">Nenhuma equipe.</p> : (
              <ul className="space-y-2">
                {d.teams.map((t) => <li key={t.id} className="flex justify-between text-sm"><span className="font-semibold">{t.name}</span><span className="text-muted">{t.category ?? ''}</span></li>)}
              </ul>
            )}
          </Card>
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-3">Documentos</h3>
            <p className="text-xs text-muted mb-2">Bucket privado: somente dono e membros da academia conseguem acessar (RLS).</p>
            {d.docs.length === 0 ? <p className="text-muted text-sm">Nenhum documento.</p> : (
              <ul className="space-y-2">
                {d.docs.map((doc) => (
                  <li key={doc.id} className="flex items-center gap-2 text-sm">
                    <span className="flex-1 truncate font-semibold" title={doc.name}>{doc.name}</span>
                    <button onClick={() => openDoc(doc)} className="text-accent2 font-bold text-xs">Abrir</button>
                    {isOwner && <button onClick={async () => { await dbRemove('documents', doc.id); show('Documento excluído.'); state.reload(); }} className="text-danger font-bold text-xs">Excluir</button>}
                  </li>
                ))}
              </ul>
            )}
            {isOwner && (
              <label className="inline-block mt-3 text-sm font-bold text-accent2 cursor-pointer">
                Adicionar documento
                <input type="file" className="hidden" onChange={(e) => onDoc(e.target.files?.[0])} />
              </label>
            )}
          </Card>
        </div>
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-3">Membros ({d.members.length})</h3>
            {d.members.length === 0 ? <p className="text-muted text-sm">Nenhum membro vinculado.</p> : (
              <ul className="space-y-2">
                {d.members.map((m) => (
                  <li key={m.id} className="flex items-center gap-3">
                    <Avatar src={m.profile?.avatar_url ?? null} name={m.profile?.full_name ?? ''} size={36} />
                    <span className="font-semibold text-sm flex-1">{m.profile?.full_name ?? m.user_id.slice(0, 8)}</span>
                    <Pill tone="info">{m.member_role}</Pill>
                    {isOwner && <button onClick={() => removeMember(m)} className="text-danger text-xs font-bold">Remover</button>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {isOwner && (
            <Card className="p-5">
              <h3 className="label-caps text-muted mb-3">Convites</h3>
              {d.invites.length === 0 ? <p className="text-muted text-sm">Nenhum convite.</p> : (
                <ul className="space-y-2">
                  {d.invites.map((inv) => (
                    <li key={inv.id} className="flex items-center gap-3 text-sm">
                      <span className="flex-1">{inv.email} <span className="text-muted">({inv.role})</span></span>
                      <Pill tone={inv.status === 'pendente' ? 'warn' : 'neutral'}>{inv.status}</Pill>
                      {inv.status === 'pendente' && <button onClick={() => revokeInvite(inv)} className="text-danger text-xs font-bold">Revogar</button>}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </div>

      <Modal open={teamOpen} onClose={() => setTeamOpen(false)} title="Nova equipe">
        <form onSubmit={createTeam} className="space-y-4">
          <Field label="Nome da equipe"><Input required value={teamForm.name} onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} placeholder="Ex.: Sub-15 A" /></Field>
          <Field label="Categoria"><Input value={teamForm.category} onChange={(e) => setTeamForm({ ...teamForm, category: e.target.value })} placeholder="Sub-15" /></Field>
          <Button type="submit" loading={saving} className="w-full">Criar equipe</Button>
        </form>
      </Modal>
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Convidar membro">
        <form onSubmit={createInvite} className="space-y-4">
          <Field label="E-mail do convidado"><Input type="email" required value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: inviteForm.email })} /></Field>
          <Field label="Função">
            <Select value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}>
              <option value="atleta">Atleta</option><option value="treinador">Treinador</option><option value="preparador">Preparador</option><option value="analista">Analista</option><option value="olheiro">Olheiro</option><option value="responsavel">Responsável</option>
            </Select>
          </Field>
          <p className="text-xs text-muted">O convite gera um código de vínculo. O usuário aceita com o e-mail convidado (fluxo de aceite em Configurações → Vínculos).</p>
          <Button type="submit" loading={saving} className="w-full">Criar convite</Button>
        </form>
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}

export function Profissionais() {
  const state = useAsync(async () => {
    const [profs, profiles] = await Promise.all([
      dbList<ProfessionalProfile>('professional_profiles'),
      dbList<Profile>('profiles'),
    ]);
    const map = new Map(profiles.map((p) => [p.id, p]));
    return profs.map((p) => ({ prof: p, profile: map.get(p.user_id) })).filter((x) => x.profile);
  }, []);
  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  return (
    <div>
      <PageHeader title="Profissionais" subtitle="Treinadores, preparadores, analistas e olheiros." />
      {state.data.length === 0 ? <EmptyState title="Nenhum profissional ainda" /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {state.data.map(({ prof, profile }) => (
            <Card key={prof.user_id} className="p-4">
              <div className="flex items-center gap-3">
                <Avatar src={profile!.avatar_url} name={profile!.full_name ?? ''} size={48} />
                <div className="min-w-0">
                  <p className="font-bold truncate">{profile!.full_name}</p>
                  <p className="text-muted text-xs capitalize">{profile!.role} • {prof.specialty ?? ''}</p>
                </div>
              </div>
              <p className="text-sm text-muted mt-2">{prof.region ?? ''} {prof.experience_years ? `• ${prof.experience_years} anos de experiência` : ''}</p>
              {(prof.categories ?? []).length > 0 && <p className="text-xs mt-1">{(prof.categories ?? []).join(', ')}</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
