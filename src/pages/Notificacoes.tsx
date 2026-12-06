import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { dbList, dbUpdate } from '../lib/db';
import { Button, Card, EmptyState, ErrorState, Loading, PageHeader, Pill, Toast, useToast, useAsync, fmtDateTime } from '../components/ui';
import type { NotificationRow } from '../lib/types';

const TYPE_ICON: Record<string, string> = {
  avaliacao: 'avaliacoes', conquista: 'emblemas', agenda: 'agenda', scouting: 'olheiros',
  convite: 'equipe', partida: 'partidas', treino: 'treinamentos', info: 'notificacoes',
};

export function Notificacoes() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [onlyUnread, setOnlyUnread] = useState(false);

  const state = useAsync(async () => {
    if (!user) return [];
    return dbList<NotificationRow>('notifications', { eq: { user_id: user.id }, order: 'created_at', ascending: false });
  }, [user?.id]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;

  const rows = onlyUnread ? (state.data ?? []).filter((n) => !n.is_read) : (state.data ?? []);

  const markRead = async (n: NotificationRow) => {
    await dbUpdate('notifications', n.id, { is_read: !n.is_read });
    state.reload();
  };
  const markAll = async () => {
    for (const n of (state.data ?? []).filter((x) => !x.is_read)) await dbUpdate('notifications', n.id, { is_read: true });
    show('Todas marcadas como lidas.');
    state.reload();
  };

  return (
    <div>
      <PageHeader title="Notificações" subtitle="Avisos internos da plataforma: avaliações, convites, agenda e scouting."
        action={(state.data ?? []).some((n) => !n.is_read) ? <Button variant="secondary" onClick={markAll}>Marcar todas como lidas</Button> : undefined} />
      <label className="flex items-center gap-2 text-sm font-semibold mb-4">
        <input type="checkbox" checked={onlyUnread} onChange={(e) => setOnlyUnread(e.target.checked)} className="w-5 h-5 accent-[#16A34A]" />
        Somente não lidas
      </label>
      {rows.length === 0 ? <EmptyState icon="notificacoes" title="Tudo em dia" text="Nenhuma notificação por aqui." /> : (
        <ul className="space-y-2">
          {rows.map((n) => (
            <li key={n.id}>
              <Card className={`p-4 flex items-start gap-3 ${n.is_read ? 'opacity-70' : 'border-l-4 border-accent2'}`}>
                <div className="w-9 h-9 rounded-xl bg-surface2 grid place-items-center shrink-0">
                  <span className="text-accent2 font-bold text-sm">{n.is_read ? '✓' : '●'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-sm">{n.title}</p>
                    <Pill tone={n.is_read ? 'neutral' : 'info'}>{n.is_read ? 'lida' : 'nova'}</Pill>
                  </div>
                  {n.body && <p className="text-sm text-muted mt-0.5">{n.body}</p>}
                  <p className="text-xs text-muted mt-1">{fmtDateTime(n.created_at)}</p>
                </div>
                <Button variant="ghost" onClick={() => markRead(n)} className="text-xs shrink-0">{n.is_read ? 'Marcar não lida' : 'Marcar lida'}</Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 text-xs text-muted">
        Avisos por e-mail/push: a arquitetura de notificações está preparada (tabela + tipagem), mas integrações externas só entram em produção quando configuradas — nada é simulado aqui. <Link to="/app/configuracoes" className="underline">Configurações</Link>
      </div>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
