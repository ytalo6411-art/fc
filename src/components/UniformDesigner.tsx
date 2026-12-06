import React, { useState } from 'react';
import { Field, Input, Select } from './ui';

export interface KitColors { primary: string; sleeve: string; accent: string; number: string; }
export interface KitState { model: string; colors: KitColors; number: string; name: string; sponsor: string; collar: string; sleeves: string; crest: boolean; }

export const DEFAULT_KIT: KitState = {
  model: 'classico',
  colors: { primary: '#0B3D2E', sleeve: '#0B3D2E', accent: '#22C55E', number: '#FFFFFF' },
  number: '10', name: '', sponsor: '', collar: 'v', sleeves: 'curta', crest: true,
};

const PRESETS = ['#0B3D2E', '#16A34A', '#22C55E', '#B8E36A', '#FFFFFF', '#151B18', '#E6B04A', '#DC4545', '#1D4ED8', '#7C3AED'];

function Shirt({ kit, side }: { kit: KitState; side: 'front' | 'back' }) {
  const { colors, model, collar, sleeves } = kit;
  const sleeveLen = sleeves === 'longa' ? 70 : 46;
  const collarPath = collar === 'v'
    ? 'M170 40 L210 78 L250 40 L250 52 L210 92 L170 52 Z'
    : 'M168 38 Q210 66 252 38 L252 50 Q210 80 168 50 Z';
  return (
    <svg viewBox="0 0 420 420" className="w-full max-w-[360px] mx-auto" role="img" aria-label={side === 'front' ? 'Camisa frente' : 'Camisa costas'}>
      {/* mangas */}
      <path d={`M96 66 L40 ${66 + sleeveLen} L96 ${110 + sleeveLen} L128 84 Z`} fill={colors.sleeve} stroke="#00000033" strokeWidth="2" />
      <path d={`M324 66 L380 ${66 + sleeveLen} L324 ${110 + sleeveLen} L292 84 Z`} fill={colors.sleeve} stroke="#00000033" strokeWidth="2" />
      {/* corpo */}
      <path d="M128 60 L168 38 L252 38 L292 60 L292 372 Q210 386 128 372 Z" fill={colors.primary} stroke="#00000033" strokeWidth="2" />
      {/* detalhes por modelo */}
      {model === 'faixas' && (
        <g>
          <rect x="128" y="150" width="164" height="26" fill={colors.accent} />
          <rect x="128" y="188" width="164" height="26" fill={colors.accent} opacity="0.7" />
          <rect x="128" y="226" width="164" height="26" fill={colors.accent} opacity="0.45" />
        </g>
      )}
      {model === 'raglan' && (
        <g>
          <path d="M128 60 L168 38 L186 38 L176 120 L128 120 Z" fill={colors.sleeve} />
          <path d="M292 60 L252 38 L234 38 L244 120 L292 120 Z" fill={colors.sleeve} />
        </g>
      )}
      {model === 'lateral' && (
        <g>
          <rect x="128" y="60" width="18" height="312" fill={colors.accent} />
          <rect x="274" y="60" width="18" height="312" fill={colors.accent} />
        </g>
      )}
      {/* gola */}
      <path d={collarPath} fill={colors.accent} />
      {side === 'front' ? (
        <g>
          {kit.crest && <image href="/assets/brand/simbolo.svg" x="146" y="104" width="34" height="34" />}
          {kit.sponsor && <text x="210" y="210" textAnchor="middle" fontFamily="Archivo, Arial" fontWeight="800" fontSize="22" fill={colors.number}>{kit.sponsor.toUpperCase()}</text>}
          <text x="210" y="392" textAnchor="middle" fontFamily="Archivo, Arial" fontWeight="700" fontSize="11" letterSpacing="2" fill={colors.number} opacity="0.7">BAIRRO FC</text>
        </g>
      ) : (
        <g>
          {kit.name && <text x="210" y="120" textAnchor="middle" fontFamily="Archivo, Arial" fontWeight="800" fontSize="26" letterSpacing="2" fill={colors.number}>{kit.name.toUpperCase()}</text>}
          <text x="210" y="260" textAnchor="middle" fontFamily="Barlow Semi Condensed, Arial" fontWeight="800" fontSize="110" fill={colors.number}>{kit.number || '—'}</text>
        </g>
      )}
    </svg>
  );
}

export function UniformDesigner({ kit, onChange }: { kit: KitState; onChange: (k: KitState) => void }) {
  const [side, setSide] = useState<'front' | 'back'>('front');
  const set = (patch: Partial<KitState>) => onChange({ ...kit, ...patch });
  const setColor = (k: keyof KitColors, v: string) => onChange({ ...kit, colors: { ...kit.colors, [k]: v } });

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <div className="flex gap-2 mb-3">
          <button onClick={() => setSide('front')} className={`flex-1 min-h-[42px] rounded-xl text-sm font-bold ${side === 'front' ? 'bg-accent text-white' : 'bg-surface2'}`}>Frente</button>
          <button onClick={() => setSide('back')} className={`flex-1 min-h-[42px] rounded-xl text-sm font-bold ${side === 'back' ? 'bg-accent text-white' : 'bg-surface2'}`}>Costas</button>
        </div>
        <Shirt kit={kit} side={side} />
        <p className="text-xs text-muted text-center mt-2">Composição vetorial por camadas — cores, número, nome, escudo e patrocinador são configuráveis e salvos no banco.</p>
      </div>
      <div className="space-y-4">
        <Field label="Modelo">
          <Select value={kit.model} onChange={(e) => set({ model: e.target.value })}>
            <option value="classico">Clássico</option><option value="raglan">Raglan</option>
            <option value="faixas">Faixas horizontais</option><option value="lateral">Listras laterais</option>
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          {(['primary', 'sleeve', 'accent', 'number'] as (keyof KitColors)[]).map((k) => (
            <Field key={k} label={{ primary: 'Cor principal', sleeve: 'Mangas', accent: 'Detalhe/gola', number: 'Número e texto' }[k]}>
              <div className="flex items-center gap-2">
                <input type="color" value={kit.colors[k]} onChange={(e) => setColor(k, e.target.value)} className="w-11 h-11 rounded-lg border border-line bg-field cursor-pointer" />
                <span className="text-xs text-muted uppercase">{kit.colors[k]}</span>
              </div>
            </Field>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((c) => (
            <button key={c} onClick={() => setColor('primary', c)} className="w-8 h-8 rounded-lg border border-line" style={{ background: c }} aria-label={`Cor ${c}`} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Número"><Input value={kit.number} onChange={(e) => set({ number: e.target.value.replace(/\D/g, '').slice(0, 2) })} placeholder="10" /></Field>
          <Field label="Nome nas costas"><Input value={kit.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ex.: MARIA" /></Field>
        </div>
        <Field label="Patrocinador (frente)"><Input value={kit.sponsor} onChange={(e) => set({ sponsor: e.target.value })} placeholder="Texto do patrocinador autorizado" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Gola">
            <Select value={kit.collar} onChange={(e) => set({ collar: e.target.value })}><option value="v">V</option><option value="redonda">Redonda</option></Select>
          </Field>
          <Field label="Mangas">
            <Select value={kit.sleeves} onChange={(e) => set({ sleeves: e.target.value })}><option value="curta">Curta</option><option value="longa">Longa</option></Select>
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={kit.crest} onChange={(e) => set({ crest: e.target.checked })} className="w-5 h-5 accent-[#16A34A]" />
          Aplicar escudo BAIRRO FC no peito
        </label>
      </div>
    </div>
  );
}
