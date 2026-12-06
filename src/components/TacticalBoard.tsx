import React, { useCallback, useRef, useState } from 'react';
import { FORMATIONS } from '../lib/data';
import type { BoardElement } from '../lib/types';
import { Button, Icon, Select } from './ui';

const MARKER_TYPES = [
  { id: 'jogador', label: 'Jogador', color: '#22C55E' },
  { id: 'goleiro', label: 'Goleiro', color: '#E6B04A' },
  { id: 'adversario', label: 'Adversário', color: '#DC4545' },
  { id: 'bola', label: 'Bola', color: '#FFFFFF' },
  { id: 'cone', label: 'Cone', color: '#E6B04A' },
  { id: 'barreira', label: 'Barreira', color: '#9CA3A0' },
  { id: 'mini-gol', label: 'Mini-gol', color: '#FFFFFF' },
  { id: 'zona', label: 'Zona', color: '#B8E36A' },
];

const ARROW_STYLES = [
  { id: 'passe', label: 'Passe', color: '#FFFFFF', dash: '' },
  { id: 'deslocamento', label: 'Deslocamento', color: '#B8E36A', dash: '8 6' },
  { id: 'conducao', label: 'Condução', color: '#E6B04A', dash: '2 6' },
  { id: 'pressao', label: 'Pressão', color: '#DC4545', dash: '' },
  { id: 'posicionamento', label: 'Posicionamento', color: '#9CA3A0', dash: '2 4' },
];

function uid() { return Math.random().toString(36).slice(2, 9); }

interface Props {
  elements: BoardElement[];
  formation: string;
  onChange: (elements: BoardElement[], formation: string) => void;
}

export function TacticalBoard({ elements, formation, onChange }: Props) {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [arrowMode, setArrowMode] = useState(false);
  const [arrowStyle, setArrowStyle] = useState('passe');
  const [arrowStart, setArrowStart] = useState<{ x: number; y: number } | null>(null);
  const [history, setHistory] = useState<BoardElement[][]>([elements]);
  const [hIndex, setHIndex] = useState(0);
  const dragRef = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const commit = useCallback((next: BoardElement[]) => {
    const trimmed = history.slice(0, hIndex + 1);
    trimmed.push(next);
    setHistory(trimmed.slice(-40));
    setHIndex(trimmed.length - 1);
    onChange(next, formation);
  }, [history, hIndex, formation, onChange]);

  const undo = () => { if (hIndex > 0) { const i = hIndex - 1; setHIndex(i); onChange(history[i], formation); } };
  const redo = () => { if (hIndex < history.length - 1) { const i = hIndex + 1; setHIndex(i); onChange(history[i], formation); } };

  const toPct = (e: React.PointerEvent) => {
    const rect = fieldRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)),
    };
  };

  const onFieldPointer = (e: React.PointerEvent) => {
    if (arrowMode) {
      const p = toPct(e);
      if (!arrowStart) { setArrowStart(p); return; }
      commit([...elements, { id: uid(), type: 'seta', x: arrowStart.x, y: arrowStart.y, x2: p.x, y2: p.y, style: arrowStyle }]);
      setArrowStart(null);
      return;
    }
    if (dragRef.current) return;
    setSelected(null);
  };

  const onMarkerDown = (e: React.PointerEvent, el: BoardElement) => {
    e.stopPropagation();
    setSelected(el.id);
    const p = toPct(e);
    dragRef.current = { id: el.id, dx: el.x - p.x, dy: el.y - p.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onMarkerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const p = toPct(e);
    const next = elements.map((el) => el.id === dragRef.current!.id
      ? { ...el, x: Math.max(0, Math.min(100, p.x + dragRef.current!.dx)), y: Math.max(0, Math.min(100, p.y + dragRef.current!.dy)) }
      : el);
    onChange(next, formation);
  };

  const onMarkerUp = () => {
    if (dragRef.current) {
      const final = elements;
      dragRef.current = null;
      commit(final);
    }
  };

  const addMarker = (type: string) => {
    commit([...elements, { id: uid(), type, x: 50 + Math.random() * 10 - 5, y: 50 + Math.random() * 10 - 5, label: type === 'jogador' ? String(elements.filter((e) => e.type === 'jogador').length + 1) : undefined }]);
  };

  const loadFormation = (name: string) => {
    if (!name) return;
    const preset = FORMATIONS[name];
    if (!preset) return;
    const next: BoardElement[] = preset.map((p) => ({ id: uid(), type: p.kind, x: p.x, y: p.y, label: p.label }));
    commit(next);
  };

  const removeSelected = () => {
    if (!selected) return;
    commit(elements.filter((e) => e.id !== selected));
    setSelected(null);
  };

  const clear = () => commit([]);

  const exportPng = async () => {
    const img = new Image();
    img.src = '/assets/tactical/campo-completo.svg';
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 1050; canvas.height = 716;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const el of elements) {
      const x = (el.x / 100) * canvas.width, y = (el.y / 100) * canvas.height;
      if (el.type === 'seta') {
        const st = ARROW_STYLES.find((s) => s.id === el.style) ?? ARROW_STYLES[0];
        ctx.strokeStyle = st.color; ctx.lineWidth = 4;
        ctx.setLineDash(st.dash ? st.dash.split(' ').map(Number) : []);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(((el.x2 ?? x) / 100) * canvas.width, ((el.y2 ?? y) / 100) * canvas.height); ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const mt = MARKER_TYPES.find((m) => m.id === el.type);
        ctx.fillStyle = mt?.color ?? '#fff';
        ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0B3D2E'; ctx.lineWidth = 3; ctx.stroke();
        if (el.label) { ctx.fillStyle = '#0B3D2E'; ctx.font = 'bold 20px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(el.label, x, y); }
      }
    }
    const a = document.createElement('a');
    a.download = 'prancheta-bairro-fc.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3 items-center">
        <Select value={formation} onChange={(e) => loadFormation(e.target.value)} className="w-auto">
          <option value="">Formação...</option>
          {Object.keys(FORMATIONS).map((f) => <option key={f} value={f}>{f}</option>)}
        </Select>
        <Button variant="secondary" onClick={() => setArrowMode(!arrowMode)} icon="estrategia">
          {arrowMode ? 'Clique no campo (início)' : 'Nova seta'}
        </Button>
        {arrowMode && (
          <Select value={arrowStyle} onChange={(e) => setArrowStyle(e.target.value)} className="w-auto">
            {ARROW_STYLES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </Select>
        )}
        <Button variant="ghost" onClick={undo} disabled={hIndex === 0}>Desfazer</Button>
        <Button variant="ghost" onClick={redo} disabled={hIndex >= history.length - 1}>Refazer</Button>
        <Button variant="ghost" onClick={removeSelected} disabled={!selected}>Excluir</Button>
        <Button variant="ghost" onClick={clear}>Limpar</Button>
        <Button variant="secondary" onClick={exportPng} icon="documentos">Exportar PNG</Button>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {MARKER_TYPES.map((m) => (
          <button key={m.id} onClick={() => addMarker(m.id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-surface text-xs font-bold hover:border-accent2">
            <span className="w-3 h-3 rounded-full border border-black/30" style={{ background: m.color }} />{m.label}
          </button>
        ))}
      </div>

      <div
        ref={fieldRef}
        className="relative w-full select-none touch-none rounded-2xl overflow-hidden border border-line"
        style={{ aspectRatio: '880 / 600', cursor: arrowMode ? 'crosshair' : 'default' }}
        onPointerDown={onFieldPointer}
        onPointerMove={onMarkerMove}
        onPointerUp={onMarkerUp}
      >
        <img src="/assets/tactical/campo-completo.svg" alt="Campo de futebol 105x68m" className="absolute inset-0 w-full h-full object-cover pointer-events-none" draggable={false} />
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          {elements.filter((e) => e.type === 'seta').map((el) => {
            const st = ARROW_STYLES.find((s) => s.id === el.style) ?? ARROW_STYLES[0];
            return (
              <g key={el.id} onPointerDown={(e) => { e.stopPropagation(); setSelected(el.id); }} style={{ pointerEvents: 'auto', cursor: 'pointer' }}>
                <line x1={el.x} y1={el.y} x2={el.x2} y2={el.y2} stroke={st.color} strokeWidth={selected === el.id ? 1.4 : 0.8}
                  strokeDasharray={st.dash} vectorEffect="non-scaling-stroke" />
                <circle cx={el.x2} cy={el.y2} r="1.2" fill={st.color} />
              </g>
            );
          })}
          {arrowStart && <circle cx={arrowStart.x} cy={arrowStart.y} r="1.5" fill="#B8E36A" />}
        </svg>
        {elements.filter((e) => e.type !== 'seta').map((el) => {
          const mt = MARKER_TYPES.find((m) => m.id === el.type);
          const isZone = el.type === 'zona';
          return (
            <div key={el.id}
              className="absolute flex items-center justify-center font-extrabold cursor-grab active:cursor-grabbing"
              style={{
                left: `${el.x}%`, top: `${el.y}%`, transform: 'translate(-50%,-50%)',
                width: isZone ? 56 : 30, height: isZone ? 56 : 30,
                borderRadius: isZone ? 12 : '50%',
                background: isZone ? 'rgba(184,227,106,0.25)' : (mt?.color ?? '#fff'),
                border: `${selected === el.id ? 3 : 2}px solid ${selected === el.id ? '#B8E36A' : '#0B3D2E'}`,
                color: '#0B3D2E', fontSize: 13, touchAction: 'none',
              }}
              onPointerDown={(e) => onMarkerDown(e, el)}
            >
              {el.label ?? ''}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted mt-2 flex items-center gap-1.5"><Icon name="prancheta" size={14} /> Arraste os marcadores para posicionar. Linguagem das setas: passe (branco), deslocamento (verde-claro tracejado), condução (âmbar), pressão (vermelho), posicionamento (pontilhado).</p>
    </div>
  );
}
