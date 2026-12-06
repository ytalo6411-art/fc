import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, completeOnboarding, ensureProfileExtras, upsertProfile } from '../lib/auth';
import { dbInsert, dbList, dbUpdate, dbUpsert, uploadImage } from '../lib/db';
import { CATEGORIES, POSITIONS } from '../lib/data';
import { Button, Card, Field, Input, Logo, Select, Textarea, Toast, useToast } from '../components/ui';

export function Onboarding() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const { toast, show } = useToast();
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});

  if (!user) return null;
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ensureProfileExtras(user.id);
      if (user.role === 'jogador') {
        await dbUpsert('player_profiles', {
          user_id: user.id, nickname: f.nickname || null, birth_date: f.birth_date || null,
          primary_position: f.position || null, dominant_foot: f.foot || null,
          height_cm: f.height ? Number(f.height) : null, category: f.category || null,
          city: f.city || user.city || null,
        });
      } else if (user.role === 'academia' || user.role === 'clube') {
        const existing = await dbList('academies', { eq: { owner_user_id: user.id } });
        const payload = {
          owner_user_id: user.id, name: f.name || user.full_name || 'Minha instituição',
          description: f.description || null, city: f.city || null, address: f.address || null,
          responsible_name: f.responsible || null, contact_email: f.contact_email || user.email,
          contact_phone: f.contact_phone || null,
          categories: f.categories ? f.categories.split(',').map((s) => s.trim()).filter(Boolean) : [],
        };
        if (existing.length) await dbUpdate('academies', (existing[0] as { id: string }).id, payload);
        else await dbInsert('academies', payload);
      } else {
        await dbUpsert('professional_profiles', {
          user_id: user.id, specialty: f.specialty || null, region: f.region || null,
          experience_years: f.experience ? Number(f.experience) : null,
          certifications: f.certifications || null,
          categories: f.categories ? f.categories.split(',').map((s) => s.trim()).filter(Boolean) : [],
        });
      }
      await upsertProfile({ id: user.id, city: f.city || user.city, onboarding_done: true });
      await completeOnboarding(user.id);
      await refresh();
      navigate('/app');
    } catch (err) {
      show(err instanceof Error ? err.message : 'Erro ao salvar', 'error');
    }
    setLoading(false);
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file || !user) return;
    try {
      const url = await uploadImage('avatars', file, `${user.id}/avatar-${Date.now()}.${file.name.split('.').pop()}`);
      await upsertProfile({ id: user.id, avatar_url: url });
      await refresh();
      show('Foto atualizada.');
    } catch (err) { show(err instanceof Error ? err.message : 'Erro no upload', 'error'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-lg p-6">
        <div className="flex justify-center mb-4"><Logo size={60} /></div>
        <h1 className="text-xl font-extrabold text-center">Complete seu perfil</h1>
        <p className="text-muted text-sm text-center mt-1 mb-5">Perfil: <strong className="capitalize">{user.role}</strong>. Você pode editar tudo depois em Meu perfil.</p>

        <div className="flex items-center gap-3 mb-5">
          {user.avatar_url && <img src={user.avatar_url} alt="" className="w-14 h-14 rounded-full object-cover" />}
          <label className="text-sm font-semibold text-accent2 cursor-pointer">
            {user.avatar_url ? 'Trocar foto' : 'Adicionar foto'}
            <input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
          </label>
        </div>

        <form onSubmit={save} className="space-y-4">
          {user.role === 'jogador' && (
            <>
              <Field label="Nome esportivo"><Input value={f.nickname ?? ''} onChange={(e) => set('nickname', e.target.value)} placeholder="Como você quer ser chamado" /></Field>
              <Field label="Data de nascimento"><Input type="date" value={f.birth_date ?? ''} onChange={(e) => set('birth_date', e.target.value)} /></Field>
              <Field label="Posição principal">
                <Select value={f.position ?? ''} onChange={(e) => set('position', e.target.value)}>
                  <option value="">Selecione</option>{POSITIONS.map((p) => <option key={p}>{p}</option>)}
                </Select>
              </Field>
              <Field label="Pé dominante">
                <Select value={f.foot ?? ''} onChange={(e) => set('foot', e.target.value)}>
                  <option value="">Selecione</option><option value="direito">Direito</option><option value="esquerdo">Esquerdo</option><option value="ambos">Ambos</option>
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Altura (cm)"><Input type="number" value={f.height ?? ''} onChange={(e) => set('height', e.target.value)} placeholder="170" /></Field>
                <Field label="Categoria">
                  <Select value={f.category ?? ''} onChange={(e) => set('category', e.target.value)}>
                    <option value="">Selecione</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </Field>
              </div>
              <Field label="Cidade"><Input value={f.city ?? ''} onChange={(e) => set('city', e.target.value)} placeholder="Sua cidade" /></Field>
            </>
          )}
          {(user.role === 'academia' || user.role === 'clube') && (
            <>
              <Field label="Nome da instituição"><Input required value={f.name ?? ''} onChange={(e) => set('name', e.target.value)} placeholder="Nome da academia/clube" /></Field>
              <Field label="Descrição"><Textarea value={f.description ?? ''} onChange={(e) => set('description', e.target.value)} placeholder="Apresente sua instituição" /></Field>
              <Field label="Cidade"><Input value={f.city ?? ''} onChange={(e) => set('city', e.target.value)} placeholder="Cidade" /></Field>
              <Field label="Endereço institucional"><Input value={f.address ?? ''} onChange={(e) => set('address', e.target.value)} placeholder="Endereço" /></Field>
              <Field label="Categorias (separadas por vírgula)"><Input value={f.categories ?? ''} onChange={(e) => set('categories', e.target.value)} placeholder="Sub-13, Sub-15, Adulto" /></Field>
              <Field label="Responsável pela instituição"><Input value={f.responsible ?? ''} onChange={(e) => set('responsible', e.target.value)} placeholder="Nome do responsável" /></Field>
              <Field label="E-mail institucional"><Input type="email" value={f.contact_email ?? ''} onChange={(e) => set('contact_email', e.target.value)} placeholder="contato@instituicao.com" /></Field>
              <Field label="Telefone institucional"><Input value={f.contact_phone ?? ''} onChange={(e) => set('contact_phone', e.target.value)} placeholder="(19) 99999-9999" /></Field>
            </>
          )}
          {!['jogador', 'academia', 'clube'].includes(user.role) && (
            <>
              <Field label="Especialidade"><Input value={f.specialty ?? ''} onChange={(e) => set('specialty', e.target.value)} placeholder="Ex.: Treinamento de base, preparação física, análise tática" /></Field>
              <Field label="Região de atuação"><Input value={f.region ?? ''} onChange={(e) => set('region', e.target.value)} placeholder="Cidade/Região" /></Field>
              <Field label="Anos de experiência"><Input type="number" value={f.experience ?? ''} onChange={(e) => set('experience', e.target.value)} placeholder="5" /></Field>
              <Field label="Formação e certificações"><Textarea value={f.certifications ?? ''} onChange={(e) => set('certifications', e.target.value)} placeholder="Cursos, licenças, formação" /></Field>
              <Field label="Categorias atendidas (vírgula)"><Input value={f.categories ?? ''} onChange={(e) => set('categories', e.target.value)} placeholder="Sub-13, Sub-15" /></Field>
              <Field label="Cidade"><Input value={f.city ?? ''} onChange={(e) => set('city', e.target.value)} placeholder="Sua cidade" /></Field>
            </>
          )}
          <Button type="submit" loading={loading} className="w-full">Salvar e entrar</Button>
        </form>
      </Card>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
