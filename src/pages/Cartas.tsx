import React, { useMemo, useRef, useState } from 'react';
import { useAuth } from '../lib/auth';
import { dbList } from '../lib/db';
import { computeOverall, validationLevel } from '../lib/overall';
import { CARD_MODELS } from '../lib/data';
import { CardPreview, type CardData } from '../components/PlayerCard';
import { Button, Card, EmptyState, ErrorState, Field, Input, Loading, PageHeader, Select, Toast, useToast, useAsync } from '../components/ui';
import type { Badge, Evaluation, PlayerAttribute, PlayerBadge, PlayerProfile, Profile, ProfessionalProfile } from '../lib/types';

const BGS = CARD_MODELS.map((m) => ({ id: m.id, label: m.label, url: m.bg }));

const COACH_MODELS = [
  { id: 'treinador', label: 'Treinador — verde institucional' },
  { id: 'preparador', label: 'Preparador físico' },
  { id: 'analista', label: 'Analista' },
];

export function Cartas() {
  const { user } = useAuth();
  const { toast, show } = useToast();
  const [bg, setBg] = useState(BGS[0].url);
  const [model, setModel] = useState('jogador');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [mode, setMode] = useState<'upload' | 'camera'>('upload');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streaming, setStreaming] = useState(false);

  const state = useAsync(async () => {
    if (!user) return null;
    const [attrs, evals, playerBadges, badges, profiles, pProfiles, proProfiles] = await Promise.all([
      dbList<PlayerAttribute>('player_attributes', { eq: { athlete_user_id: user.id } }),
      dbList<Evaluation>('evaluations', { eq: { athlete_user_id: user.id } }),
      dbList<PlayerBadge>('player_badges', { eq: { athlete_user_id: user.id } }),
      dbList<Badge>('badges'),
      dbList<Profile>('profiles'),
      dbList<PlayerProfile>('player_profiles'),
      dbList<ProfessionalProfile>('professional_profiles'),
    ]);
    return { attrs, evals, playerBadges, badges, profiles, pProfiles, proProfiles };
  }, [user?.id]);

  const isCoach = user && ['treinador', 'preparador', 'analista', 'academia', 'clube'].includes(user.role);

  const cardData: CardData | null = useMemo(() => {
    if (!state.data || !user) return null;
    const d = state.data;
    if (model === 'jogador' || user.role === 'jogador') {
      const pp = d.pProfiles.find((p) => p.user_id === user.id);
      const res = computeOverall(d.attrs, pp?.primary_position ?? null);
      const val = validationLevel(d.evals);
      const attrMap: Record<string, number> = {};
      const latest = new Map<string, PlayerAttribute>();
      for (const a of [...d.attrs].sort((x, y) => x.created_at.localeCompare(y.created_at))) latest.set(a.attribute_code, a);
      for (const a of latest.values()) attrMap[a.attribute_code] = Number(a.value);
      const badgeNames = d.playerBadges.map((pb) => d.badges.find((b) => b.id === pb.badge_id)?.name).filter(Boolean) as string[];
      return {
        name: user.full_name ?? user.email,
        position: pp?.primary_position ?? null,
        overall: res.overall,
        attributes: attrMap,
        validationLabel: val.level >= 3 ? 'VERIFICADO' : val.level === 2 ? 'VALIDAÇÃO 2' : val.level === 1 ? 'VALIDAÇÃO 1' : 'NÃO VALIDADO',
        crestUrl: '/assets/brand/simbolo.svg',
        photoUrl: photoUrl ?? user.avatar_url,
        badges: badgeNames.slice(0, 3),
        modelBg: bg,
        demo,
      };
    }
    const pro = d.proProfiles.find((p) => p.user_id === user.id);
    const spec = pro?.specialty ?? (user.role === 'treinador' ? 'Treinador' : user.role === 'preparador' ? 'Preparador físico' : user.role === 'analista' ? 'Analista' : 'Profissional');
    return {
      name: user.full_name ?? user.email,
      position: spec,
      overall: null,
      attributes: {},
      validationLabel: 'PROFISSIONAL',
      crestUrl: '/assets/brand/simbolo.svg',
      photoUrl: photoUrl ?? user.avatar_url,
      badges: [],
      modelBg: bg,
      demo,
    };
  }, [state.data, user, bg, photoUrl, demo, model]);

  if (state.loading) return <Loading />;
  if (state.error || !state.data) return <ErrorState message={state.error ?? 'Erro'} onRetry={state.reload} />;
  if (!user || !cardData) return <EmptyState title="Sem dados" text="Faça login para gerar sua carta." />;

  const hasData = state.data.attrs.length > 0 || isCoach;

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => setPhotoUrl(String(r.result));
    r.readAsDataURL(file);
  };

  const startCamera = async () => {
    setMode('camera');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStreaming(true);
      if (videoRef.current) { videoRef.current.srcObject = s; await videoRef.current.play(); }
    } catch { show('Câmera indisponível ou negada. Use o envio de arquivo.', 'error'); setMode('upload'); }
  };

  const capture = () => {
    const v = videoRef.current;
    if (!v) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d')?.drawImage(v, 0, 0);
    setPhotoUrl(c.toDataURL('image/jpeg', 0.85));
    stopCamera();
  };

  const stopCamera = () => {
    const s = videoRef.current?.srcObject as MediaStream | null;
    s?.getTracks().forEach((t) => t.stop());
    setStreaming(false);
  };

  return (
    <div>
      <PageHeader title="Cartas" subtitle="Gere sua carta esportiva com dados reais do perfil e exporte em PNG." />
      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
        <Card className="p-4 space-y-4">
          {!hasData && <p className="text-amber text-sm font-semibold">Você ainda não tem atributos registrados — a carta será gerada com os dados disponíveis e marcada como demonstrativa.</p>}
          <Field label="Tipo de carta">
            <Select value={model} onChange={(e) => setModel(e.target.value)}>
              <option value="jogador">Atleta</option>
              {isCoach && COACH_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </Select>
          </Field>
          <Field label="Fundo">
            <Select value={bg} onChange={(e) => setBg(e.target.value)}>
              {BGS.map((b) => <option key={b.id} value={b.url}>{b.label}</option>)}
            </Select>
          </Field>
          <Field label="Foto">
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => document.getElementById('photo-input')?.click()}>Arquivo</Button>
              <Button variant="secondary" onClick={startCamera} icon="perfil">Câmera</Button>
              {photoUrl && <Button variant="ghost" onClick={() => setPhotoUrl(null)}>Remover</Button>}
            </div>
            <input id="photo-input" type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
          </Field>
          {mode === 'camera' && streaming && (
            <div>
              <video ref={videoRef} playsInline className="w-full rounded-xl" />
              <Button className="w-full mt-2" onClick={capture}>Capturar foto</Button>
            </div>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={demo} onChange={(e) => setDemo(e.target.checked)} className="w-5 h-5 accent-[#16A34A]" />
            Marcar carta como demonstrativa
          </label>
          {!hasData && <p className="text-xs text-muted">Nenhum atributo ou conquista será exibido que não esteja registrado no banco.</p>}
        </Card>
        <div className="space-y-4">
          <CardPreview data={cardData} />
          <p className="text-xs text-muted text-center">A carta usa apenas atributos, emblemas e validação registrados no banco. Marcadores demonstrativos ficam indicados na própria carta.</p>
        </div>
      </div>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
    </div>
  );
}
