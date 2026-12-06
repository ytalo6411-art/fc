import React, { useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbList, dbUpdate } from '../lib/db';
import { ROLES } from '../lib/data';
import { Button, Card, Field, Input, PageHeader, Pill, Select, Toast, useToast, useAsync, Loading, ErrorState } from '../components/ui';
import type { PlayerProfile, ProfessionalProfile } from '../lib/types';

type Theme = 'dark' | 'light';

function getTheme(): Theme {
  return (document.documentElement.getAttribute('data-theme') as Theme) ?? 'dark';
}

export function Configuracoes() {
  const { user, signOut, updatePassword, localMode } = useAuth();
  const { toast, show } = useToast();
  const [theme, setThemeState] = useState<Theme>(getTheme());
  const [pw, setPw] = useState({ next: '', confirm: '' });
  const [savingPw, setSavingPw] = useState(false);
  const [discovery, setDiscovery] = useState<boolean | null>(null);

  const state = useAsync(async () => {
    if (!user) return null;
    if (user.role === 'jogador') {
      const rows = await dbList<PlayerProfile>('player_profiles');
      return { pp: rows.find((p) => p.user_id === user.id) ?? null };
    }
    return { pp: null };
  }, [user?.id]);

  const applyTheme = (t: Theme) => {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('bfc_theme', t);
    setThemeState(t);
  };

  const savePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 6) { show('A nova senha precisa de ao menos 6 caracteres.', 'error'); return; }
    if (pw.next !== pw.confirm) { show('As senhas não conferem.', 'error'); return; }
    setSavingPw(true);
    const { error } = await updatePassword(pw.next);
    setSavingPw(false);
    if (error) show(error, 'error');
    else { show('Senha atualizada.'); setPw({ next: '', confirm: '' }); }
  };

  const toggleDiscovery = async (v: boolean) => {
    if (!user || !state.data?.pp) return;
    try {
      await dbUpdate('player_profiles', user.id, { discovery_enabled: v });
      setDiscovery(v);
      show(v ? 'Perfil visível para olheiros e clubes.' : 'Perfil oculto da descoberta.');
    } catch (err) { show(err instanceof Error ? err.message : 'Erro', 'error'); }
  };

  if (state.loading) return <Loading />;
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />;

  const initialDiscovery = state.data?.pp?.discovery_enabled ?? false;

  return (
    <div>
      <PageHeader title="Configurações" subtitle="Aparência, segurança da conta e privacidade." />
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Card className="p-5">
          <p className="label text-muted mb-3">Aparência</p>
          <div className="flex gap-2">
            <button onClick={() => applyTheme('dark')} className={`px-4 py-3 rounded-xl text-sm font-bold ${theme === 'dark' ? 'bg-accent text-white' : 'bg-surface2'}`}>Tema escuro (principal)</button>
            <button onClick={() => applyTheme('light')} className={`px-4 py-3 rounded-xl text-sm font-bold ${theme === 'light' ? 'bg-accent text-white' : 'bg-surface2'}`}>Tema claro</button>
          </div>
          <p className="text-xs text-muted mt-2">A preferência fica salva neste dispositivo.</p>
        </Card>

        <Card className="p-5">
          <p className="label text-muted mb-3">Conta</p>
          {user && (
            <ul className="text-sm space-y-1.5 mb-4">
              <li><span className="text-muted">E-mail:</span> {user.email}</li>
              <li><span className="text-muted">Nome:</span> {user.full_name ?? '—'}</li>
              <li className="flex items-center gap-2"><span className="text-muted">Papel:</span> {ROLES[user.role] ?? user.role} <Pill tone={user.is_admin ? 'warn' : 'neutral'}>{user.is_admin ? 'admin' : 'usuário'}</Pill></li>
              <li><span className="text-muted">Modo de dados:</span> {localMode ? 'local (sem credenciais Supabase)' : 'Supabase (persistente)'}</li>
            </ul>
          )}
          <form onSubmit={savePw} className="space-y-3">
            <Field label="Nova senha"><Input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} minLength={6} /></Field>
            <Field label="Confirmar nova senha"><Input type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
            <Button type="submit" loading={savingPw}>Atualizar senha</Button>
          </form>
        </Card>

        {user?.role === 'jogador' && (
          <Card className="p-5">
            <p className="label text-muted mb-3">Privacidade e descoberta</p>
            <p className="text-sm text-muted mb-3">Por padrão seu perfil é privado. Ao ativar a descoberta, olheiros e clubes podem encontrá-lo nos filtros — sem expor contatos pessoais. Menores: fotos e dados seguem as autorizações de responsável.</p>
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={discovery ?? initialDiscovery} onChange={(e) => toggleDiscovery(e.target.checked)} className="w-5 h-5 accent-[#16A34A]" />
              Permitir descoberta do perfil (olheiros e clubes)
            </label>
          </Card>
        )}

        <Card className="p-5">
          <p className="label text-muted mb-3">Aplicativo</p>
          <p className="text-sm text-muted mb-3">Instale o BAIRRO FC no seu Android: use o menu do navegador → “Adicionar à tela inicial”. O app funciona como PWA com cache dos arquivos essenciais e tela de estado sem conexão.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => { void navigator.serviceWorker?.getRegistration().then((r) => show(r ? 'Aplicativo instalado/atualizado neste dispositivo.' : 'Service worker ainda não ativo neste navegador.')); }}>
              Verificar instalação
            </Button>
            <Button variant="danger" onClick={() => signOut()}>Encerrar sessão</Button>
          </div>
        </Card>

        <Card className="p-5">
          <p className="label text-muted mb-3">LGPD e dados</p>
          <ul className="text-sm text-muted space-y-1.5">
            <li>• Perfis privados por padrão; contatos controlados por solicitação.</li>
            <li>• Vínculos de responsável confirmados e revogáveis a qualquer momento.</li>
            <li>• Acessos sensíveis ficam registrados em auditoria (área administrativa).</li>
            <li>• Dados esportivos permanecem com o atleta ao mudar de academia (histórico portátil).</li>
          </ul>
        </Card>
      </div>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
