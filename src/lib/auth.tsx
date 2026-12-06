import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, SUPABASE_CONFIGURED } from './supabase';
import { dbGet, dbInsert, dbList, dbUpsert } from './db';
import type { Profile, Role } from './types';

interface AuthCtx {
  user: Profile | null;
  loading: boolean;
  localMode: boolean;
  signUp: (email: string, password: string, fullName: string, role: Role) => Promise<{ needsConfirmation: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
}

const Ctx = createContext<AuthCtx | null>(null);

async function hashPw(pw: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bfc::' + pw));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function localUsers(): Record<string, { id: string; email: string; pw: string; full_name: string; role: Role }> {
  try { return JSON.parse(localStorage.getItem('bfc_local_users') ?? '{}'); } catch { return {}; }
}
function localSaveUsers(u: ReturnType<typeof localUsers>) { localStorage.setItem('bfc_local_users', JSON.stringify(u)); }

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (id: string) => {
    try {
      const p = await dbGet<Profile>('profiles', id);
      setUser(p ?? null);
    } catch { setUser(null); }
  }, []);

  useEffect(() => {
    (async () => {
      if (SUPABASE_CONFIGURED && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) await loadProfile(data.session.user.id);
        const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) await loadProfile(session.user.id); else setUser(null);
        });
        setLoading(false);
        return () => listener.subscription.unsubscribe();
      }
      const sid = localStorage.getItem('bfc_local_session');
      if (sid) await loadProfile(sid);
      setLoading(false);
    })();
  }, [loadProfile]);

  const refresh = useCallback(async () => { if (user) await loadProfile(user.id); }, [user, loadProfile]);

  const signUp = useCallback(async (email: string, password: string, fullName: string, role: Role) => {
    if (SUPABASE_CONFIGURED && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: fullName, role }, emailRedirectTo: `${window.location.origin}/confirmar-email` },
      });
      if (error) return { needsConfirmation: false, error: error.message };
      return { needsConfirmation: !data.session };
    }
    const users = localUsers();
    if (users[email]) return { needsConfirmation: false, error: 'Este e-mail já está cadastrado.' };
    const id = crypto.randomUUID();
    users[email] = { id, email, pw: await hashPw(password), full_name: fullName, role };
    localSaveUsers(users);
    await dbInsert('profiles', { id, email, full_name: fullName, role, onboarding_done: false, is_admin: false });
    localStorage.setItem('bfc_local_session', id);
    await loadProfile(id);
    return { needsConfirmation: false };
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (SUPABASE_CONFIGURED && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      return {};
    }
    const u = localUsers()[email];
    if (!u || u.pw !== (await hashPw(password))) return { error: 'E-mail ou senha incorretos.' };
    localStorage.setItem('bfc_local_session', u.id);
    await loadProfile(u.id);
    return {};
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    if (SUPABASE_CONFIGURED && supabase) await supabase.auth.signOut();
    localStorage.removeItem('bfc_local_session');
    setUser(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (SUPABASE_CONFIGURED && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/redefinir` });
      return error ? { error: error.message } : {};
    }
    return {};
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    if (SUPABASE_CONFIGURED && supabase) {
      const { error } = await supabase.auth.updateUser({ password });
      return error ? { error: error.message } : {};
    }
    const users = localUsers();
    const entry = Object.values(users).find((u) => u.id === user?.id);
    if (entry) { entry.pw = await hashPw(password); localSaveUsers(users); }
    return {};
  }, [user]);

  return (
    <Ctx.Provider value={{ user, loading, localMode: !SUPABASE_CONFIGURED, signUp, signIn, signOut, refresh, resetPassword, updatePassword }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth fora do AuthProvider');
  return ctx;
}

export async function ensureProfileExtras(userId: string) {
  const [pp, profs] = await Promise.all([
    dbList('player_profiles', { eq: { user_id: userId } }),
    dbList('professional_profiles', { eq: { user_id: userId } }),
  ]);
  if (!pp.length) await dbInsert('player_profiles', { user_id: userId, secondary_positions: [], discovery_enabled: false });
  if (!profs.length) await dbInsert('professional_profiles', { user_id: userId, categories: [], positions_of_interest: [], analysis_types: [] });
}

export async function completeOnboarding(userId: string) {
  await dbUpsert('profiles', { id: userId, onboarding_done: true });
}
