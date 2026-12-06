import React, { useEffect, useState } from 'react';

export function Icon({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) {
  return (
    <svg className={`bfc-icon ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <use href={`/assets/icons/sprite.svg#ic-${name}`} />
    </svg>
  );
}

export function Logo({ size = 40, horizontal = false }: { size?: number; horizontal?: boolean }) {
  if (horizontal) return <img src="/assets/brand/logo-horizontal.svg" alt="BAIRRO FC" style={{ height: size, width: 'auto' }} />;
  return <img src="/assets/brand/simbolo.svg" alt="BAIRRO FC" style={{ height: size, width: size }} />;
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; loading?: boolean; icon?: string };
export function Button({ variant = 'primary', loading, icon, children, className = '', ...rest }: BtnProps) {
  const styles: Record<string, string> = {
    primary: 'bg-accent text-white hover:bg-accent2 disabled:bg-surface2 disabled:text-muted',
    secondary: 'border border-accent text-accent hover:bg-accent hover:text-white disabled:opacity-50',
    danger: 'bg-danger text-white hover:opacity-90 disabled:opacity-50',
    ghost: 'text-tx hover:bg-surface2 disabled:opacity-50',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl text-sm font-semibold transition-colors ${styles[variant]} ${className}`}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : icon ? <Icon name={icon} size={18} /> : null}
      {children}
    </button>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-surface border border-line rounded-2xl ${className}`}>{children}</div>;
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label-caps text-muted block mb-1.5">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted mt-1 block">{hint}</span>}
    </label>
  );
}

const inputCls = 'w-full min-h-[46px] rounded-xl bg-field border border-line px-3.5 text-sm text-tx placeholder:text-muted focus:outline-none focus:border-accent2 focus:ring-2 focus:ring-accent2/30 transition';
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ''}`} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputCls} py-3 ${props.className ?? ''}`} />;
}
export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputCls} ${props.className ?? ''}`}>{children}</select>;
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-surface border border-line rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto scroll-thin fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-line sticky top-0 bg-surface z-10">
          <h3 className="font-bold">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-surface2" aria-label="Fechar"><Icon name="configuracoes" size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Toast({ msg, kind = 'success' }: { msg: string; kind?: 'success' | 'error' }) {
  return (
    <div className={`fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-3 rounded-xl text-sm font-semibold shadow-lg fade-up ${kind === 'success' ? 'bg-accent text-white' : 'bg-danger text-white'}`}>
      {msg}
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState<{ msg: string; kind: 'success' | 'error' } | null>(null);
  const show = (msg: string, kind: 'success' | 'error' = 'success') => {
    setToast({ msg, kind });
    window.setTimeout(() => setToast(null), 3200);
  };
  return { toast, show };
}

export function EmptyState({ icon = 'inicio', title, text, action }: { icon?: string; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-4">
      <img src="/assets/states/estado-vazio.svg" alt="" className="w-40 mb-4 opacity-90" />
      <div className="flex items-center gap-2 font-bold"><Icon name={icon} size={20} />{title}</div>
      {text && <p className="text-muted text-sm mt-1 max-w-sm">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loading({ label = 'Carregando...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <img src="/assets/states/estado-carregamento.svg" alt="" className="w-36" />
      <div className="spinner" />
      <p className="text-muted text-sm">{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center text-center py-10 px-4">
      <img src="/assets/states/estado-erro.svg" alt="" className="w-40 mb-4" />
      <p className="font-bold text-danger">Algo não saiu como esperado</p>
      <p className="text-muted text-sm mt-1 max-w-sm">{message}</p>
      {onRetry && <Button variant="secondary" className="mt-4" onClick={onRetry}>Tentar novamente</Button>}
    </div>
  );
}

export function Avatar({ src, name, size = 44 }: { src: string | null; name: string; size?: number }) {
  if (src) return <img src={src} alt={name} className="rounded-full object-cover flex-none" style={{ width: size, height: size }} />;
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="rounded-full bg-brand text-white flex items-center justify-center font-bold flex-none" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials || '?'}
    </div>
  );
}

export function Pill({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'success' | 'warn' | 'error' | 'info' | 'neutral' }) {
  const colors: Record<string, string> = {
    success: 'bg-accent/15 text-accent2 border-accent/40',
    warn: 'bg-amber/15 text-amber border-amber/40',
    error: 'bg-danger/15 text-danger border-danger/40',
    info: 'bg-accent/10 text-accent2 border-line',
    neutral: 'bg-surface2 text-muted border-line',
  };
  const dots: Record<string, string> = { success: 'bg-accent2', warn: 'bg-amber', error: 'bg-danger', info: 'bg-accent2', neutral: 'bg-muted' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wide ${colors[tone]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[tone]}`} />{children}
    </span>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold">{title}</h1>
        {subtitle && <p className="text-muted text-sm mt-0.5">{subtitle}</p>}
      </div>
      {action && <div className="flex gap-2 flex-wrap">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, icon }: { label: string; value: string | number; icon: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-muted"><Icon name={icon} size={16} /><span className="label-caps">{label}</span></div>
      <div className="num-cond text-3xl mt-1">{value}</div>
    </Card>
  );
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = React.useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await fn()); } catch (e) { setError(e instanceof Error ? e.message : 'Erro ao carregar'); }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}

export function fmtDate(d: string | null | undefined): string {
  if (!d) return '—';
  const dt = new Date(d.length <= 10 ? d + 'T00:00:00' : d);
  return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
export function fmtDateTime(d: string | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
