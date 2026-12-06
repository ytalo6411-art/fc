import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { ROLES } from '../lib/data';
import { Button, Card, Field, Input, Logo, Select, Toast, useToast } from '../components/ui';
import { PublicFooter, PublicHeader } from '../components/layout';
import type { Role } from '../lib/types';

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div>
      <PublicHeader />
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="flex justify-center mb-6"><Logo size={72} /></div>
        <Card className="p-6">
          <h1 className="text-xl font-extrabold">{title}</h1>
          <p className="text-muted text-sm mt-1 mb-5">{subtitle}</p>
          {children}
        </Card>
      </div>
      <PublicFooter />
    </div>
  );
}

export function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast, show } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email.trim(), password);
    setLoading(false);
    if (error) { show(error, 'error'); return; }
    navigate('/app');
  };

  return (
    <AuthShell title="Entrar" subtitle="Acesse sua conta BAIRRO FC.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="E-mail"><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="email" /></Field>
        <Field label="Senha"><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" autoComplete="current-password" /></Field>
        <Button type="submit" loading={loading} className="w-full">Entrar</Button>
        <div className="flex justify-between text-sm">
          <Link to="/recuperar" className="text-accent2 font-semibold">Esqueci minha senha</Link>
          <Link to="/cadastro" className="text-accent2 font-semibold">Criar conta</Link>
        </div>
      </form>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </AuthShell>
  );
}

export function Cadastro() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { toast, show } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('jogador');
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { show('A senha deve ter ao menos 6 caracteres.', 'error'); return; }
    setLoading(true);
    const res = await signUp(email.trim(), password, name.trim(), role);
    setLoading(false);
    if (res.error) { show(res.error, 'error'); return; }
    if (res.needsConfirmation) { setConfirm(true); return; }
    navigate('/app/onboarding');
  };

  if (confirm) {
    return (
      <AuthShell title="Confirme seu e-mail" subtitle="Enviamos um link de confirmação para seu e-mail.">
        <p className="text-sm text-muted">Clique no link recebido para ativar sua conta e concluir o cadastro. Depois, faça login.</p>
        <Button className="w-full mt-5" onClick={() => navigate('/login')}>Ir para o login</Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Criar conta" subtitle="Escolha seu tipo de perfil. Os dados específicos são preenchidos depois, no onboarding.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Nome completo"><Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" autoComplete="name" /></Field>
        <Field label="E-mail"><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="email" /></Field>
        <Field label="Senha"><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" autoComplete="new-password" /></Field>
        <Field label="Tipo de perfil">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {Object.entries(ROLES).filter(([k]) => k !== 'admin').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <Button type="submit" loading={loading} className="w-full">Criar conta</Button>
        <p className="text-sm text-center text-muted">Já tem conta? <Link to="/login" className="text-accent2 font-semibold">Entrar</Link></p>
      </form>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </AuthShell>
  );
}

export function Recuperar() {
  const { resetPassword } = useAuth();
  const { toast, show } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email.trim());
    setLoading(false);
    if (error) { show(error, 'error'); return; }
    setSent(true);
  };

  return (
    <AuthShell title="Recuperar senha" subtitle="Enviaremos um link para redefinir sua senha.">
      {sent ? (
        <p className="text-sm">Se o e-mail estiver cadastrado, você receberá um link de redefinição em instantes. Verifique também a caixa de spam.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="E-mail"><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" /></Field>
          <Button type="submit" loading={loading} className="w-full">Enviar link</Button>
        </form>
      )}
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </AuthShell>
  );
}

export function Redefinir() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const { toast, show } = useToast();
  const [pw, setPw] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await updatePassword(pw);
    setLoading(false);
    if (error) { show(error, 'error'); return; }
    show('Senha atualizada. Faça login novamente.');
    window.setTimeout(() => navigate('/login'), 1200);
  };

  return (
    <AuthShell title="Nova senha" subtitle="Defina sua nova senha de acesso.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Nova senha"><Input type="password" required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Mínimo 6 caracteres" /></Field>
        <Button type="submit" loading={loading} className="w-full">Atualizar senha</Button>
      </form>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </AuthShell>
  );
}

export function ConfirmarEmail() {
  const navigate = useNavigate();
  return (
    <AuthShell title="E-mail confirmado" subtitle="Sua conta foi ativada com sucesso.">
      <img src="/assets/states/estado-sucesso.svg" alt="" className="w-40 mx-auto mb-4" />
      <Button className="w-full" onClick={() => navigate('/login')}>Fazer login</Button>
    </AuthShell>
  );
}
