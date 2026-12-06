import { ALL_ATTRIBUTES, DEFAULT_WEIGHTS, POSITION_GROUP } from './data';
import type { PlayerAttribute } from './types';

export interface OverallResult {
  overall: number | null;
  group: string;
  used: { code: string; label: string; value: number; weight: number }[];
  missing: string[];
  explanation: string;
  version: string;
}

export function computeOverall(
  attrs: PlayerAttribute[],
  position: string | null,
  weights: Record<string, Record<string, number>> = DEFAULT_WEIGHTS,
  version = '1.0',
): OverallResult {
  const group = POSITION_GROUP[position ?? ''] ?? 'meio';
  const w = weights[group] ?? DEFAULT_WEIGHTS[group];
  const latest = new Map<string, PlayerAttribute>();
  for (const a of [...attrs].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    latest.set(a.attribute_code, a);
  }
  const used: OverallResult['used'] = [];
  const missing: string[] = [];
  let sum = 0; let wsum = 0;
  for (const [code, weight] of Object.entries(w)) {
    const a = latest.get(code);
    const meta = ALL_ATTRIBUTES.find((x) => x.code === code);
    if (a) { used.push({ code, label: meta?.label ?? code, value: Number(a.value), weight }); sum += Number(a.value) * weight; wsum += weight; }
    else missing.push(meta?.label ?? code);
  }
  if (used.length < 3 || wsum === 0) {
    return {
      overall: null, group, used, missing, version,
      explanation: `Dados insuficientes para calcular o overall (mínimo de 3 atributos do grupo "${group}"). Atributos disponíveis: ${used.length}. Faltam: ${missing.join(', ') || 'nenhum'}.`,
    };
  }
  const overall = Math.round((sum / wsum) * 10) / 10;
  const parts = used.map((u) => `${u.label} ${u.value}×${u.weight}`).join(' + ');
  return {
    overall, group, used, missing, version,
    explanation: `Overall ${overall} = média ponderada (${parts}) ÷ soma dos pesos (${wsum.toFixed(2)}). Pesos do grupo "${group}", versão ${version}. Atributos sem registro foram ignorados.`,
  };
}

export function validationLevel(evaluations: { level: number }[]): { level: number; label: string } {
  const max = evaluations.reduce((m, e) => Math.max(m, e.level), 0);
  if (max >= 3) return { level: 3, label: 'Profissional (supervisionada)' };
  if (max === 2) return { level: 2, label: 'Intermediária (estruturada)' };
  if (max === 1) return { level: 1, label: 'Iniciante (autodeclarada)' };
  return { level: 0, label: 'Sem avaliações' };
}

export function ageFromBirth(birth: string | null): number | null {
  if (!birth) return null;
  const d = new Date(birth + 'T00:00:00');
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) age--;
  return age;
}
