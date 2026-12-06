import React, { useState } from 'react';
import { useAuth, upsertProfile } from '../lib/auth';
import { dbList, dbUpsert, uploadImage } from '../lib/db';
import { computeOverall, validationLevel } from '../lib/overall';
import { CATEGORIES, POSITIONS } from '../lib/data';
import { Avatar, Button, Card, Field, Input, Loading, PageHeader, Pill, Select, Textarea, Toast, useToast } from '../components/ui';
import { LineChart } from '../components/charts';
import type { Evaluation, OverallHistory, PlayerAttribute, PlayerProfile, ProfessionalProfile } from '../lib/types';

export function Perfil() {
  const { user, refresh } = useAuth();
  const { toast, show } = useToast();
  const [loading, setLoading] = useState(true);
  const [pp, setPp] = useState<PlayerProfile | null>(null);
  const [prof, setProf] = useState<ProfessionalProfile | null>(null);
  const [attrs, setAttrs] = useState<PlayerAttribute[]>([]);
  const [evals, setEvals] = useState<Evaluation[]>([]);
  const [overall, setOverall] = useState<OverallHistory[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    (async () => {
      if (!user) return;
      const [a, b, c, d, e] = await Promise.all([
        dbList<PlayerProfile>('player_profiles', { eq: { user_id: user.id } }),
        dbList<ProfessionalProfile>('professional_profiles', { eq: { user_id: user.id } }),
        dbList<PlayerAttribute>('player_attributes', { eq: { athlete_user_id: user.id } }),
        dbList<Evaluation>('evaluations', { eq: { athlete_user_id: user.id }, order: 'evaluation_date', ascending: false }),
        dbList<OverallHistory>('overall_history', { eq: { athlete_user_id: user.id }, order: 'created_at', ascending: true }),
      ]);
      setPp(a[0] ?? null); setProf(b[0] ?? null); setAttrs(c); setEvals(d); setOverall(e);
      setForm({
        full_name: user.full_name ?? '', city: user.city ?? '', state: user.state ?? '',
        nickname: a[0]?.nickname ?? '', position: a[0]?.primary_position ?? '', foot: a[0]?.dominant_foot ?? '',
        height: a[0]?.height_cm ? String(a[0].height_cm) : '', weight: a[0]?.weight_kg ? String(a[0].weight_kg) : '',
        category: a[0]?.category ?? '', number: a[0]?.shirt_number ? String(a[0].shirt_number) : '',
        bio: a[0]?.bio ?? '', specialty: b[0]?.specialty ?? '', region: b[0]?.region ?? '',
        experience: b[0]?.experience_years ? String(b[0].experience_years) : '', certifications: b[0]?.certifications ?? '',
      });
      setLoading(false);
    })();
  }, [user]);

  if (!user) return null;
  if (loading) return <Loading />;

  const set = (k: string, v: string) => setForm((s) => ({ ...s, [k]: v }));
  const calc = computeOverall(attrs, pp?.primary_position ?? null);
  const validation = validationLevel(evals);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertProfile({ id: user.id, full_name: form.full_name, city: form.city, state: form.state });
      await dbUpsert('player_profiles', {
        user_id: user.id, nickname: form.nickname || null, primary_position: form.position || null,
        dominant_foot: form.foot || null, height_cm: form.height ? Number(form.height) : null,
        weight_kg: form.weight ? Number(form.weight) : null, category: form.category || null,
        shirt_number: form.number ? Number(form.number) : null, bio: form.bio || null,
        discovery_enabled: pp?.discovery_enabled ?? false,
      });
      await dbUpsert('professional_profiles', {
        user_id: user.id, specialty: form.specialty || null, region: form.region || null,
        experience_years: form.experience ? Number(form.experience) : null, certifications: form.certifications || null,
      });
      await refresh();
      show('Perfil atualizado.');
    } catch (err) { show(err instanceof Error ? err.message : 'Erro ao salvar', 'error'); }
    setSaving(false);
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await uploadImage('avatars', file, `${user.id}/avatar-${Date.now()}.${file.name.split('.').pop()}`);
      await upsertProfile({ id: user.id, avatar_url: url });
      await refresh();
      show('Foto atualizada.');
    } catch (err) { show(err instanceof Error ? err.message : 'Erro no upload', 'error'); }
  };

  const toggleDiscovery = async () => {
    const next = !(pp?.discovery_enabled ?? false);
    await dbUpsert('player_profiles', { user_id: user.id, discovery_enabled: next });
    setPp((s) => (s ? { ...s, discovery_enabled: next } : s));
    show(next ? 'Perfil visível para olheiros.' : 'Perfil oculto para olheiros.');
  };

  return (
    <div>
      <PageHeader title="Meu perfil" subtitle="Suas informações esportivas e de privacidade." />
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="space-y-4">
          <Card className="p-5 text-center">
            <Avatar src={user.avatar_url} name={user.full_name ?? user.email} size={96} />
            <h2 className="font-extrabold text-lg mt-3">{pp?.nickname ?? user.full_name ?? user.email}</h2>
            <p className="text-muted text-sm capitalize">{user.role}</p>
            <label className="inline-block mt-3 text-sm font-bold text-accent2 cursor-pointer">
              Trocar foto
              <input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
            </label>
            <div className="mt-4 text-left space-y-2 text-sm">
              <p><span className="text-muted">Overall:</span> <strong className="num-cond text-xl">{calc.overall ?? '—'}</strong></p>
              <p><span className="text-muted">Validação:</span> <Pill tone={validation.level >= 2 ? 'success' : 'warn'}>{validation.label}</Pill></p>
              <p><span className="text-muted">Posição:</span> {pp?.primary_position ?? '—'}</p>
            </div>
          </Card>
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-2">Privacidade</h3>
            <p className="text-sm text-muted mb-3">Perfis são privados por padrão. Ative a descoberta para aparecer em buscas de olheiros (apenas dados esportivos, nunca contatos pessoais).</p>
            <Button variant="secondary" onClick={toggleDiscovery}>{pp?.discovery_enabled ? 'Ocultar dos olheiros' : 'Permitir descoberta'}</Button>
          </Card>
          <Card className="p-5">
            <h3 className="label-caps text-muted mb-2">Evolução do overall</h3>
            {overall.length ? <LineChart points={overall.map((o) => ({ x: o.created_at.slice(5, 10), y: Number(o.overall) }))} /> : <p className="text-muted text-sm">Sem histórico ainda.</p>}
          </Card>
        </div>

        <Card className="p-5 lg:col-span-2">
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nome completo"><Input value={form.full_name} onChange={(e) => set('full_name', e.target.value)} /></Field>
              <Field label="Nome esportivo"><Input value={form.nickname} onChange={(e) => set('nickname', e.target.value)} /></Field>
              <Field label="Cidade"><Input value={form.city} onChange={(e) => set('city', e.target.value)} /></Field>
              <Field label="Estado (UF)"><Input value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="SP" maxLength={2} /></Field>
              <Field label="Posição principal">
                <Select value={form.position} onChange={(e) => set('position', e.target.value)}>
                  <option value="">Selecione</option>{POSITIONS.map((p) => <option key={p}>{p}</option>)}
                </Select>
              </Field>
              <Field label="Pé dominante">
                <Select value={form.foot} onChange={(e) => set('foot', e.target.value)}>
                  <option value="">Selecione</option><option value="direito">Direito</option><option value="esquerdo">Esquerdo</option><option value="ambos">Ambos</option>
                </Select>
              </Field>
              <Field label="Altura (cm)"><Input type="number" value={form.height} onChange={(e) => set('height', e.target.value)} /></Field>
              <Field label="Peso (kg)"><Input type="number" step="0.1" value={form.weight} onChange={(e) => set('weight', e.target.value)} /></Field>
              <Field label="Categoria">
                <Select value={form.category} onChange={(e) => set('category', e.target.value)}>
                  <option value="">Selecione</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </Field>
              <Field label="Número da camisa"><Input type="number" value={form.number} onChange={(e) => set('number', e.target.value)} /></Field>
            </div>
            <Field label="Bio esportiva"><Textarea value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Sua trajetória, objetivos..." /></Field>
            {(user.role !== 'jogador') && (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Especialidade"><Input value={form.specialty} onChange={(e) => set('specialty', e.target.value)} /></Field>
                  <Field label="Região de atuação"><Input value={form.region} onChange={(e) => set('region', e.target.value)} /></Field>
                  <Field label="Anos de experiência"><Input type="number" value={form.experience} onChange={(e) => set('experience', e.target.value)} /></Field>
                </div>
                <Field label="Formação e certificações"><Textarea value={form.certifications} onChange={(e) => set('certifications', e.target.value)} /></Field>
              </>
            )}
            <Button type="submit" loading={saving}>Salvar perfil</Button>
          </form>
        </Card>
      </div>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
