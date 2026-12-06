import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { audit, dbInsert, dbList, dbRemove, dbUpdate, notify, resolveDocumentUrl } from '../lib/db';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, Modal, PageHeader, Pill, Select, Toast, useToast, useAsync, fmtDate } from '../components/ui';
import type { Appointment, Attendance, DocumentRow, GuardianLink, Profile, TrainingSession } from '../lib/types';

export function Responsaveis() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [open, setOpen] = useState(false);
  const [athleteEmail, setAthleteEmail] = useState('');
  const [relationship, setRelationship] = useState('Mãe');

  const state = useAsync(async () => {
    if (!user) return null;
    const isGuardian = user.role === 'responsavel';
    const [links, profiles] = await Promise.all([
      dbList<GuardianLink>('guardian_links', isGuardian ? { eq: { guardian_user_id: user.id } } : {}),
      dbList<Profile>('profiles'),
    ]);
    const athleteIds = isGuardian ? links.map((l) => l.athlete_user_id) : [];
    const [appointments, sessions, attendance, docs] = await Promise.all([
      dbList<Appointment>('appointments', { order: 'event_date', ascending: false }),
      dbList<TrainingSession>('training_sessions', { order: 'scheduled_at', ascending: false }),
      dbList<Attendance>('attendance'),
      dbList<DocumentRow>('documents', { order: 'created_at', ascending: false }),
    ]);
    return { isGuardian, links, profiles, appointments, sessions, attendance, docs, athleteIds };
  }, [user?.id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data || !user) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  const d = state.data;
  const nameOf = (id: string) => d.profiles.find((p) => p.id === id)?.full_name ?? '—';

  const requestLink = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const target = d.profiles.find((p) => p.email.toLowerCase() === athleteEmail.trim().toLowerCase() && p.role === 'jogador');
      if (!target) { show('Nenhum jogador encontrado com esse e-mail.', 'error'); return; }
      await dbInsert('guardian_links', {
        guardian_user_id: user.id, athlete_user_id: target.id, relationship, status: 'pendente',
      });
      await notify(target.id, 'Solicitação de responsável', `${user.full_name ?? user.email} solicitou vínculo como ${relationship.toLowerCase()}. Confirme para autorizar o acompanhamento.`, 'vinculo');
      await audit(user.id, 'guardian_link_requested', 'guardian_links', target.id);
      show('Solicitação enviada. O atleta (ou responsável atual) precisa confirmar.');
      setOpen(false); setAthleteEmail(''); state.reload();
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  const respond = async (link: GuardianLink, status: string) => {
    await dbUpdate('guardian_links', link.id, { status });
    await notify(link.guardian_user_id, 'Vínculo atualizado', `Solicitação de responsável: ${status}.`, 'vinculo');
    if (status === 'aprovado') await audit(user.id, 'guardian_link_approved', 'guardian_links', link.id);
    show(status === 'aprovado' ? 'Vínculo aprovado.' : 'Solicitação recusada.');
    state.reload();
  };

  const remove = async (link: GuardianLink) => {
    await dbRemove('guardian_links', link.id);
    await audit(user.id, 'guardian_link_revoked', 'guardian_links', link.id);
    show('Autorização revogada.');
    state.reload();
  };

  // dados dos atletas vinculados (para responsáveis)
  const linked = d.isGuardian ? d.links.filter((l) => l.status === 'aprovado') : [];
  const pending = d.links.filter((l) => l.status === 'pendente');
  const myUpcoming = d.appointments.filter((a) => a.participants?.some((p) => linked.some((l) => nameOf(l.athlete_user_id) === p)) || a.owner_user_id === user.id);

  return (
    <div>
      <PageHeader title="Responsáveis" subtitle="Vínculos confirmados entre responsáveis e atletas, com agenda e autorizações."
        action={<Button onClick={() => setOpen(true)} icon="perfil">Solicitar vínculo</Button>} />

      <div className="grid sm:grid-cols-3 gap-3 mb-5">
        <Card className="p-4"><p className="label text-muted">Atletas vinculados</p><p className="num-cond text-3xl mt-1">{linked.length}</p></Card>
        <Card className="p-4"><p className="label text-muted">Solicitações pendentes</p><p className="num-cond text-3xl mt-1">{pending.length}</p></Card>
        <Card className="p-4"><p className="label text-muted">Próximos compromissos</p><p className="num-cond text-3xl mt-1">{myUpcoming.length}</p></Card>
      </div>

      <p className="label text-muted mb-2">Vínculos</p>
      {d.links.length === 0 ? <EmptyState title="Nenhum vínculo" text="Solicite o vínculo com o atleta — ele precisa confirmar para que o acompanhamento seja autorizado." /> : (
        <div className="space-y-2 mb-6">
          {d.links.map((l) => (
            <Card key={l.id} className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]">
                <p className="font-bold">{nameOf(l.athlete_user_id)} <span className="text-muted font-normal">← {nameOf(l.guardian_user_id)} ({l.relationship ?? '—'})</span></p>
                <p className="text-xs text-muted">Solicitado em {fmtDate(l.created_at)}</p>
              </div>
              <Pill tone={l.status === 'aprovado' ? 'success' : l.status === 'pendente' ? 'warn' : 'error'}>{l.status}</Pill>
              {l.status === 'pendente' && l.athlete_user_id === user.id && (
                <>
                  <Button onClick={() => respond(l, 'aprovado')}>Aprovar</Button>
                  <Button variant="danger" onClick={() => respond(l, 'recusado')}>Recusar</Button>
                </>
              )}
              {l.status === 'aprovado' && <Button variant="ghost" onClick={() => remove(l)}>Revogar autorização</Button>}
              {l.status === 'aprovado' && <Link to={`/app/atletas/${l.athlete_user_id}`} className="text-sm font-bold text-accent2">Ver perfil</Link>}
            </Card>
          ))}
        </div>
      )}

      {linked.length > 0 && (
        <>
          <p className="label text-muted mb-2">Agenda dos atletas vinculados</p>
          <div className="space-y-2">
            {myUpcoming.length === 0 ? <Card className="p-4 text-sm text-muted">Nenhum compromisso autorizado no momento.</Card> : myUpcoming.map((a) => (
              <Card key={a.id} className="p-4 flex items-center gap-3">
                <div className="flex-1">
                  <p className="font-bold text-sm">{a.title}</p>
                  <p className="text-xs text-muted">{fmtDate(a.event_date)} • {a.start_time.slice(0, 5)} • {a.venue ?? '—'}</p>
                </div>
                <Pill tone={a.status === 'cancelado' ? 'error' : 'info'}>{a.status}</Pill>
              </Card>
            ))}
          </div>
          <p className="label text-muted mt-6 mb-2">Presença recente</p>
          <div className="space-y-1">
            {d.attendance.filter((at) => linked.some((l) => l.athlete_user_id === at.athlete_user_id)).slice(0, 10).map((at) => (
              <div key={at.id} className="text-sm flex justify-between border-b border-line py-1.5">
                <span>{nameOf(at.athlete_user_id)}</span>
                <span className={at.present ? 'text-success font-bold' : 'text-danger font-bold'}>{at.present ? 'presente' : 'ausente'}</span>
              </div>
            ))}
            {d.attendance.filter((at) => linked.some((l) => l.athlete_user_id === at.athlete_user_id)).length === 0 && (
              <p className="text-sm text-muted">Sem registros de presença ainda.</p>
            )}
          </div>
        </>
      )}

      <p className="label text-muted mt-6 mb-2">Documentos visíveis para você</p>
      <p className="text-xs text-muted mb-2">O banco aplica as permissões: só aparecem documentos seus ou de academias às quais você pertence. Nada é exposto sem autorização.</p>
      {d.docs.length === 0 ? <Card className="p-4 text-sm text-muted">Nenhum documento disponível no momento.</Card> : (
        <ul className="space-y-2">
          {d.docs.map((doc) => (
            <li key={doc.id} className="flex items-center gap-3 text-sm border-b border-line py-2">
              <span className="flex-1 font-semibold">{doc.name}</span>
              <span className="text-muted text-xs">{fmtDate(doc.created_at)}</span>
              <button
                onClick={async () => {
                  const u = await resolveDocumentUrl(doc.url);
                  if (u) window.open(u, '_blank', 'noopener'); else show('Não foi possível abrir.', 'error');
                }}
                className="text-accent2 font-bold text-xs">Abrir</button>
            </li>
          ))}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Solicitar vínculo de responsável">
        <form onSubmit={requestLink} className="space-y-4">
          <Field label="E-mail do atleta" hint="O atleta recebe uma notificação e precisa confirmar o vínculo.">
            <Input type="email" required value={athleteEmail} onChange={(e) => setAthleteEmail(e.target.value)} placeholder="atleta@email.com" />
          </Field>
          <Field label="Vínculo">
            <Select value={relationship} onChange={(e) => setRelationship(e.target.value)}>
              <option>Mãe</option><option>Pai</option><option>Responsável legal</option><option>Tutor</option><option>Outro familiar</option>
            </Select>
          </Field>
          <Button type="submit" className="w-full">Enviar solicitação</Button>
        </form>
      </Modal>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
