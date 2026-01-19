
import { UsageRule } from './types';

export const DEFAULT_USAGE_RULES: UsageRule[] = [
  { description: "Usar a logo sobre fundos brancos ou neutros claros.", isCorrect: true },
  { description: "Manter a proporção original dos elementos.", isCorrect: true },
  { description: "Usar a versão negativa apenas sobre fundos escuros da paleta.", isCorrect: true },
  { description: "Distorcer a logomarca horizontal ou verticalmente.", isCorrect: false },
  { description: "Alterar as cores originais da paleta definida.", isCorrect: false },
  { description: "Remover elementos integrados da logo sem autorização.", isCorrect: false }
];

export const hexToRgb = (hex: string): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
};

export const hexToCmyk = (hex: string): string => {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;

  let k = 1 - Math.max(r, g, b);
  let c = (1 - r - k) / (1 - k) || 0;
  let m = (1 - g - k) / (1 - k) || 0;
  let y = (1 - b - k) / (1 - k) || 0;

  return `${Math.round(c * 100)}, ${Math.round(m * 100)}, ${Math.round(y * 100)}, ${Math.round(k * 100)}`;
};
