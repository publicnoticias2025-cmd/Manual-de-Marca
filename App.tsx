import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { hexToRgb, hexToCmyk } from './constants';
import { BrandAnalysis } from './types';

const App: React.FC = () => {
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<BrandAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [appImages, setAppImages] = useState<(string | null)[]>([null, null, null, null]);
  const [isPdfReady, setIsPdfReady] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const appRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  const contactInfo = {
    email: "contato@drantoniofalcaocardio.com.br",
    phone: "+55 (81) 9 8877-1972"
  };

  // Verifica se todos os campos estão preenchidos para habilitar o PDF
  useEffect(() => {
    if (logoImage && analysis && appImages.every(img => img !== null)) {
      setIsPdfReady(true);
    } else {
      setIsPdfReady(false);
    }
  }, [logoImage, analysis, appImages]);

  const handleSavePdf = () => {
    if (!isPdfReady) {
      if (confirm("Alguns slots de imagem ainda estão vazios. Deseja gerar o PDF assim mesmo?")) {
        window.focus();
        setTimeout(() => window.print(), 500);
      }
      return;
    }
    
    window.focus();
    setTimeout(() => {
      window.print();
    }, 400);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setLogoImage(base64);
        analyzeLogo(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAppUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const newImages = [...appImages];
        newImages[index] = base64;
        setAppImages(newImages);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeLogo = async (base64Data: string) => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Content = base64Data.split(',')[1];

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { inlineData: { mimeType: 'image/png', data: base64Content } },
              {
                text: `Analise detalhadamente esta logomarca do médico Dr. Antônio Falcão. 
                Extraia as cores principais em formato HEX.
                Identifique a especialidade médica exata.
                Descreva o estilo visual e os elementos simbólicos.
                Retorne EXCLUSIVAMENTE um JSON neste formato:
                {
                  "doctorName": "Dr. Antônio Falcão",
                  "specialty": "string",
                  "colors": [{"name": "string", "hex": "string", "usage": "string"}],
                  "typography": {"primary": "string", "secondary": "string", "description": "string"},
                  "visualAnalysis": "string",
                  "elements": ["string"]
                }`
              }
            ],
          },
        ],
        config: { responseMimeType: "application/json" }
      });

      let data;
      try {
        const text = response.text || '{}';
        data = JSON.parse(text);
      } catch (e) {
        data = {};
      }
      
      const rawColors = data.colors && Array.isArray(data.colors) ? data.colors : [];
      const processedColors = rawColors.map((c: any) => {
        const hex = c && c.hex && c.hex.startsWith('#') ? c.hex : `#${(c && c.hex) || '0F1D36'}`;
        return {
          name: c.name || "Cor Primária",
          hex, 
          rgb: hexToRgb(hex), 
          cmyk: hexToCmyk(hex),
          usage: c.usage || "Aplicação institucional padrão.",
          textColor: parseInt(hex.replace('#', ''), 16) > 0xffffff / 1.5 ? 'text-black' : 'text-white'
        };
      });

      setAnalysis({ 
        doctorName: data.doctorName || "Dr. Antônio Falcão",
        specialty: data.specialty || "Cardiologia",
        colors: processedColors,
        elements: Array.isArray(data.elements) ? data.elements : ["Símbolo Médico"],
        typography: data.typography || { 
            primary: 'Playfair Display', 
            secondary: 'Montserrat', 
            description: 'Tipografia institucional de alta legibilidade.' 
        },
        visualAnalysis: data.visualAnalysis || "Design focado em equilíbrio, confiança e precisão clínica."
      });
    } catch (error) {
      console.error("Erro na análise:", error);
      alert("Falha ao analisar imagem. Tente um arquivo diferente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!logoImage || !analysis) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 font-sans-brand">
        <div className="max-w-xl w-full border border-slate-100 p-16 text-center reveal-anim">
          <div className="mb-12 inline-block">
             <div className="w-1 h-20 bg-slate-900 mx-auto"></div>
          </div>
          <h1 className="text-4xl font-serif-brand text-slate-900 mb-6 font-bold tracking-tight">MANUAL DE MARCA</h1>
          <p className="text-slate-400 mb-12 text-sm tracking-[0.2em] uppercase">Dr. Antônio Falcão • Identidade Visual</p>
          
          <input type="file" ref={fileInputRef} onChange={handleLogoUpload} className="hidden" accept="image/*" />
          
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isAnalyzing}
            className={`px-12 py-5 bg-slate-900 text-white font-bold tracking-[0.3em] uppercase text-[10px] transition-all hover:bg-black hover:tracking-[0.4em] disabled:bg-slate-200`}
          >
            {isAnalyzing ? "Sincronizando..." : "Iniciar Projeto"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Botão Salvar PDF com feedback visual */}
      <button
        type="button"
        onClick={handleSavePdf}
        className={`no-print fixed top-12 right-12 z-[100] px-8 py-4 shadow-2xl transition-all font-bold flex items-center gap-4 text-[10px] tracking-[0.3em] uppercase border ${
          isPdfReady 
          ? 'bg-[#0F1D36] text-white border-white/20 hover:bg-black' 
          : 'bg-white text-slate-400 border-slate-200 cursor-not-allowed'
        }`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        {isPdfReady ? "Salvar em PDF (8K)" : "Complete as fotos para o PDF"}
      </button>

      {/* PÁGINA 1: CAPA PREMIUM */}
      <section className="page-board">
        <div className="board-inner items-center text-center">
            <div className="flex-1 w-full flex items-center justify-center p-12">
                <img 
                  src={logoImage} 
                  alt="Logo Principal" 
                  className="w-auto h-full max-h-[60vh] object-contain reveal-anim" 
                />
            </div>
            <div className="mt-10 space-y-4">
                <h1 className="font-serif-brand text-7xl md:text-8xl font-bold tracking-tighter text-slate-900 leading-none">{analysis.doctorName}</h1>
                <p className="font-sans-brand tracking-[0.8em] text-xl text-slate-400 uppercase font-light">{analysis.specialty}</p>
                <div className="h-[1px] w-24 bg-slate-900 mx-auto mt-12 opacity-20"></div>
                <p className="pt-8 text-[9px] font-bold tracking-[0.5em] uppercase text-slate-300">Brand Identity Master Copy • {new Date().getFullYear()}</p>
            </div>
        </div>
      </section>

      {/* PÁGINA 2: ANÁLISE DO SÍMBOLO */}
      <section className="page-board">
        <div className="board-inner">
          <div className="grid grid-cols-12 gap-20 h-full items-center">
              <div className="col-span-5 space-y-12">
                  <div className="space-y-4">
                    <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-slate-300 block">Capítulo 01</span>
                    <h2 className="text-6xl font-serif-brand text-slate-900 leading-[0.9] font-bold">Conceito e <br/>Arquitetura.</h2>
                  </div>
                  <div className="w-12 h-[2px] bg-slate-900"></div>
                  <p className="text-2xl font-serif-brand text-slate-600 leading-relaxed italic">
                    "{analysis.visualAnalysis}"
                  </p>
                  <div className="space-y-4">
                      {(analysis.elements || []).map((el, i) => (
                          <div key={i} className="flex items-center gap-6 group">
                              <span className="text-[10px] font-mono text-slate-200 group-hover:text-slate-900 transition-colors">0{i+1}</span>
                              <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-800">{el}</span>
                          </div>
                      ))}
                  </div>
              </div>
              <div className="col-span-7 h-full flex items-center justify-center bg-slate-50 relative overflow-hidden">
                   <img src={logoImage} alt="Simbolo Analise" className="max-w-[80%] opacity-10 scale-[2.5] absolute" />
                   <div className="relative z-10 w-full p-20 flex items-center justify-center">
                      <img src={logoImage} alt="Logo Destaque" className="max-w-full drop-shadow-2xl" />
                   </div>
                   <div className="absolute bottom-10 right-10 text-[120px] font-serif-brand text-slate-200 opacity-20 font-bold leading-none">01</div>
              </div>
          </div>
        </div>
      </section>

      {/* PÁGINA 3: VIVÊNCIA VISUAL I */}
      <section className="page-board">
        <div className="board-inner">
          <div className="flex justify-between items-baseline mb-16 border-b border-slate-100 pb-8">
              <h2 className="text-4xl font-serif-brand text-slate-900 font-bold italic tracking-tight">Vivência Visual <span className="text-slate-300 font-normal ml-2">I</span></h2>
              <span className="text-[9px] font-bold tracking-[0.5em] text-slate-300 uppercase">Aplicações Reais em Ambiente Clínico</span>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-12">
              <div className="image-slot group" onClick={() => appRefs[0].current?.click()}>
                  {appImages[0] ? <img src={appImages[0]} alt="App 1" /> : (
                      <div className="text-center no-print p-10">
                          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-2">Ponto de Contato 01</p>
                          <p className="text-[11px] font-serif-brand italic text-slate-300">Clique para inserir registro</p>
                      </div>
                  )}
                  <input type="file" ref={appRefs[0]} onChange={(e) => handleAppUpload(0, e)} className="hidden" accept="image/*" />
              </div>
              <div className="image-slot group" onClick={() => appRefs[1].current?.click()}>
                  {appImages[1] ? <img src={appImages[1]} alt="App 2" /> : (
                      <div className="text-center no-print">
                          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-2">Ponto de Contato 02</p>
                      </div>
                  )}
                  <input type="file" ref={appRefs[1]} onChange={(e) => handleAppUpload(1, e)} className="hidden" accept="image/*" />
              </div>
          </div>
        </div>
      </section>

      {/* PÁGINA 4: VIVÊNCIA VISUAL II */}
      <section className="page-board">
        <div className="board-inner">
          <div className="flex justify-between items-baseline mb-16 border-b border-slate-100 pb-8">
              <h2 className="text-4xl font-serif-brand text-slate-900 font-bold italic tracking-tight">Vivência Visual <span className="text-slate-300 font-normal ml-2">II</span></h2>
              <span className="text-[9px] font-bold tracking-[0.5em] text-slate-300 uppercase">Papelaria e Mídias Digitais</span>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-12">
              <div className="image-slot group" onClick={() => appRefs[2].current?.click()}>
                  {appImages[2] ? <img src={appImages[2]} alt="App 3" /> : (
                      <div className="text-center no-print p-10">
                          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-2">Ponto de Contato 03</p>
                      </div>
                  )}
                  <input type="file" ref={appRefs[2]} onChange={(e) => handleAppUpload(2, e)} className="hidden" accept="image/*" />
              </div>
              <div className="image-slot group" onClick={() => appRefs[3].current?.click()}>
                  {appImages[3] ? <img src={appImages[3]} alt="App 4" /> : (
                      <div className="text-center no-print">
                          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-2">Ponto de Contato 04</p>
                      </div>
                  )}
                  <input type="file" ref={appRefs[3]} onChange={(e) => handleAppUpload(3, e)} className="hidden" accept="image/*" />
              </div>
          </div>
          <div className="mt-12 text-center">
              <p className="text-slate-200 font-serif-brand italic text-2xl">"Identidade é a materialização do propósito."</p>
          </div>
        </div>
      </section>

      {/* PÁGINA 5: DNA VISUAL (CORES E FONTES) */}
      <section className="page-board bg-[#0F1D36] text-white">
        <div className="board-inner">
          <div className="grid md:grid-cols-2 gap-24 h-full">
              <div className="flex flex-col justify-between">
                  <div>
                    <span className="text-blue-300/30 font-bold tracking-[0.5em] uppercase text-[10px] block mb-12">Capítulo 02 • Tipografia</span>
                    <div className="space-y-16">
                        <div>
                            <h4 className="text-[8px] uppercase tracking-[0.5em] text-blue-400 mb-6 font-bold">Família Primária</h4>
                            <p className="text-8xl font-serif-brand text-white mb-6 leading-none tracking-tighter">{analysis.typography.primary}</p>
                            <p className="text-white/40 text-sm leading-relaxed max-w-sm font-light uppercase tracking-widest">{analysis.typography.description}</p>
                        </div>
                        <div>
                            <h4 className="text-[8px] uppercase tracking-[0.5em] text-blue-400 mb-6 font-bold">Família Secundária</h4>
                            <p className="text-5xl font-sans-brand font-bold text-white mb-2 tracking-[0.2em] uppercase">{analysis.typography.secondary}</p>
                            <p className="text-[9px] text-white/20 uppercase tracking-[0.3em]">ABCDEFGHIJKLMNOPQRSTUVWXYZ • 0123456789</p>
                        </div>
                    </div>
                  </div>
              </div>
              <div className="flex flex-col justify-between">
                  <div>
                    <span className="text-blue-300/30 font-bold tracking-[0.5em] uppercase text-[10px] block mb-12">Capítulo 03 • Cromatismo</span>
                    <div className="grid grid-cols-1 gap-6">
                        {(analysis.colors || []).map((c, i) => (
                            <div key={i} className="flex gap-10 items-center p-8 bg-white/5 border border-white/10">
                                <div className="w-24 h-24 shadow-2xl flex-shrink-0" style={{ backgroundColor: c.hex }}></div>
                                <div className="flex-1">
                                    <h5 className="font-bold text-white text-xl uppercase tracking-widest mb-2">{c.name}</h5>
                                    <div className="grid grid-cols-2 gap-y-2 text-[10px] font-mono text-white/30 uppercase">
                                        <span>HEX: {c.hex}</span>
                                        <span>RGB: {c.rgb}</span>
                                        <span className="col-span-2">CMYK: {c.cmyk}</span>
                                    </div>
                                    <p className="text-[10px] text-white/50 mt-4 italic font-serif-brand">{c.usage}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                  </div>
              </div>
          </div>
        </div>
      </section>

      {/* PÁGINA 6: FECHAMENTO */}
      <footer className="page-board">
        <div className="board-inner items-center text-center">
            <div className="mb-24 opacity-10">
                <img src={logoImage} alt="Logo Minimal" className="h-12 w-auto grayscale" />
            </div>
            <h2 className="text-[100px] font-serif-brand mb-4 text-slate-900 font-bold tracking-tighter leading-none">{analysis.doctorName}</h2>
            <p className="text-slate-400 font-bold tracking-[1.2em] text-2xl uppercase font-light mb-40">{analysis.specialty}</p>
            
            <div className="grid grid-cols-12 gap-16 text-left max-w-6xl w-full border-t border-slate-100 pt-20">
                <div className="col-span-8">
                    <span className="text-[10px] uppercase tracking-[0.5em] text-slate-900 mb-8 font-bold block">Contatos Oficiais</span>
                    <p className="text-4xl font-serif-brand text-slate-900 mb-4 tracking-tight">{contactInfo.email}</p>
                    <p className="text-2xl text-slate-400 font-light">{contactInfo.phone}</p>
                </div>
                <div className="col-span-4 text-right flex flex-col justify-end items-end">
                    <div className="w-12 h-1 bg-slate-900 mb-8"></div>
                    <p className="text-[10px] text-slate-200 font-mono tracking-widest uppercase">Master Design Manual v8.0</p>
                    <p className="text-[9px] text-slate-300 mt-2 font-sans-brand uppercase tracking-tighter">Copyright © {new Date().getFullYear()} Dr. Antônio Falcão. <br/>All Rights Reserved.</p>
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;