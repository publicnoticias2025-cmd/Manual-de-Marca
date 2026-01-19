
export interface ColorInfo {
  name: string;
  hex: string;
  rgb: string;
  cmyk: string;
  usage: string;
  textColor: 'text-white' | 'text-black';
}

export interface BrandAnalysis {
  colors: ColorInfo[];
  typography: {
    primary: string;
    secondary: string;
    description: string;
  };
  visualAnalysis: string;
  elements: string[];
  doctorName: string;
  specialty: string;
}

export interface UsageRule {
  description: string;
  isCorrect: boolean;
}
