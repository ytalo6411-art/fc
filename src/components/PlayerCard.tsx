import React, { useRef } from 'react';
import { ALL_ATTRIBUTES } from '../lib/data';

export interface CardData {
  name: string;
  position: string | null;
  overall: number | null;
  attributes: Record<string, number>;
  validationLabel: string;
  crestUrl: string | null;
  photoUrl: string | null;
  badges: string[];
  modelBg: string;
  demo?: boolean;
}

const POS_COLOR: Record<string, string> = { goleiro: '#E6B04A', defensor: '#8FA9A0', meio: '#B8E36A', atacante: '#22C55E' };

export function PlayerCardSVG({ data }: { data: CardData }) {
  const group = data.position === 'Goleiro' ? 'goleiro'
    : ['Lateral direito', 'Lateral esquerdo', 'Zagueiro'].includes(data.position ?? '') ? 'defensor'
    : ['Ponta direita', 'Ponta esquerda', 'Atacante', 'Segundo atacante'].includes(data.position ?? '') ? 'atacante' : 'meio';
  const color = POS_COLOR[group];
  const top6 = Object.entries(data.attributes)
    .map(([code, value]) => ({ code, value, label: ALL_ATTRIBUTES.find((a) => a.code === code)?.label ?? code }))
    .sort((a, b) => b.value - a.value).slice(0, 6);
  const dark = !data.modelBg.includes('claro');
  const txt = dark ? '#F4F5EF' : '#151B18';
  const sub = dark ? '#9CA3A0' : '#5C6660';
  return (
    <svg viewBox="0 0 420 560" className="w-full max-w-[420px] mx-auto" role="img" aria-label={`Carta de ${data.name}`}>
      <image href={data.modelBg} x="0" y="0" width="420" height="560" preserveAspectRatio="xMidYMid slice" />
      <rect x="6" y="6" width="408" height="548" rx="18" fill="none" stroke={dark ? '#2B352F' : '#D8DCD3'} strokeWidth="2" />
      <rect x="0" y="20" width="6" height="520" rx="3" fill={color} />
      {/* overall + posição */}
      <text x="28" y="58" fontFamily="Archivo, Arial, sans-serif" fontWeight="800" fontSize="48" fill={dark ? '#16A34A' : '#0B3D2E'}>{data.overall ?? '—'}</text>
      <text x="30" y="80" fontFamily="Archivo, Arial, sans-serif" fontWeight="700" fontSize="14" letterSpacing="2" fill={color}>{(data.position ?? 'JOGADOR').toUpperCase()}</text>
      {/* escudo */}
      {data.crestUrl ? (
        <image href={data.crestUrl} x="326" y="18" width="62" height="62" preserveAspectRatio="xMidYMid meet" />
      ) : (
        <g><circle cx="357" cy="49" r="31" fill={dark ? '#202924' : '#FFFFFF'} stroke={dark ? '#2B352F' : '#D8DCD3'} strokeWidth="1.5" />
        <image href="/assets/brand/simbolo.svg" x="337" y="29" width="40" height="40" /></g>
      )}
      {/* foto */}
      {data.photoUrl ? (
        <image href={data.photoUrl} x="110" y="96" width="200" height="200" preserveAspectRatio="xMidYMid slice" />
      ) : (
        <g>
          <circle cx="210" cy="196" r="86" fill={dark ? '#202924' : '#E6E9E1'} />
          <circle cx="210" cy="168" r="34" fill={dark ? '#2B352F' : '#D8DCD3'} />
          <path d="M150 268c8-34 32-50 60-50s52 16 60 50z" fill={dark ? '#2B352F' : '#D8DCD3'} />
        </g>
      )}
      {/* selo de validação */}
      <g>
        <rect x="130" y="306" width="160" height="24" rx="12" fill={dark ? '#202924' : '#FFFFFF'} stroke={color} strokeWidth="1.5" />
        <text x="210" y="322" textAnchor="middle" fontFamily="Archivo, Arial, sans-serif" fontWeight="700" fontSize="11" letterSpacing="1.5" fill={color}>{data.validationLabel.toUpperCase()}</text>
      </g>
      {/* nome */}
      <text x="210" y="362" textAnchor="middle" fontFamily="Archivo, Arial, sans-serif" fontWeight="800" fontSize="26" fill={txt}>{data.name.toUpperCase()}</text>
      {/* atributos */}
      {top6.map((a, i) => {
        const y = 392 + i * 20;
        return (
          <g key={a.code}>
            <text x="40" y={y} fontFamily="Archivo, Arial, sans-serif" fontWeight="700" fontSize="13" fill={txt}>{a.value}</text>
            <text x="72" y={y} fontFamily="Archivo, Arial, sans-serif" fontSize="12" fill={sub}>{a.label.toUpperCase()}</text>
            <rect x="230" y={y - 10} width="150" height="8" rx="4" fill={dark ? '#2B352F' : '#E6E9E1'} />
            <rect x="230" y={y - 10} width={Math.max(0, Math.min(150, (a.value / 100) * 150))} height="8" rx="4" fill={color} />
          </g>
        );
      })}
      {/* emblemas */}
      {data.badges.slice(0, 3).map((b, i) => (
        <image key={i} href={b} x={150 + i * 44} y="512" width="36" height="36" preserveAspectRatio="xMidYMid meet" />
      ))}
      <text x="210" y="548" textAnchor="middle" fontFamily="Archivo, Arial, sans-serif" fontWeight="700" fontSize="10" letterSpacing="2" fill={sub}>BAIRRO FC</text>
      {data.demo && <text x="210" y="20" textAnchor="middle" fontSize="10" fill="#E6B04A" fontWeight="700">DADOS DEMONSTRATIVOS</text>}
    </svg>
  );
}

export function downloadCard(svgRef: React.RefObject<SVGSVGElement | null>, filename: string) {
  const svg = svgRef.current;
  if (!svg) return;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const str = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 840; canvas.height = 1120;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, 840, 1120);
    URL.revokeObjectURL(url);
    const a = document.createElement('a');
    a.download = filename;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };
  img.src = url;
}

export function CardPreview({ data }: { data: CardData }) {
  const ref = useRef<SVGSVGElement | null>(null);
  return (
    <div>
      <div ref={(el) => { if (el) { const svg = el.querySelector('svg'); if (svg) ref.current = svg as unknown as SVGSVGElement; } }}>
        <PlayerCardSVG data={data} />
      </div>
      <button
        className="mt-3 w-full min-h-[46px] rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent2"
        onClick={() => downloadCard(ref, `carta-${data.name.replace(/\s+/g, '-').toLowerCase()}.png`)}
      >
        Baixar carta (PNG)
      </button>
    </div>
  );
}
