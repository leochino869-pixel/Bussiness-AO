import React, { useState, useRef, useEffect } from "react";
import { 
  ArrowLeft, ShieldCheck, FileText, Camera, Video, Upload, CheckCircle2, 
  AlertTriangle, Eye, Loader2, Sparkles, RefreshCw, Smartphone, Check, Clock, ShieldAlert, Play, StopCircle, Globe
} from "lucide-react";

interface AccountVerificationProps {
  setView: (view: any) => void;
}

type DocType = "BI" | "Passport" | "License";

export default function AccountVerification({ setView }: AccountVerificationProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1); // Step 1: Type & Guideline, Step 2: Doc Upload, Step 3: Face Video, Step 4: Review & Submit
  const [docType, setDocType] = useState<DocType>("BI");
  
  // Document state
  const [docFront, setDocFront] = useState<File | null>(null);
  const [docFrontPreview, setDocFrontPreview] = useState<string | null>(null);
  const [docBack, setDocBack] = useState<File | null>(null);
  const [docBackPreview, setDocBackPreview] = useState<string | null>(null);
  const [scanningDoc, setScanningDoc] = useState(false);
  const [docParsedData, setDocParsedData] = useState<any>(null);

  // Video state
  const [recording, setRecording] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [faceInstructionsIdx, setFaceInstructionsIdx] = useState(0);
  const [biometricAnalyzed, setBiometricAnalyzed] = useState(false);
  const [submittingKyc, setSubmittingKyc] = useState(false);
  const [kycCompleted, setKycCompleted] = useState(false);

  // Video interval ref
  const timerRef = useRef<any>(null);

  const faceInstructions = [
    "Olhe fixamente para a câmara e pisque os olhos duas vezes.",
    "Rode a cabeça lentamente para a direita.",
    "Rode a cabeça lentamente para a esquerda.",
    "Aproxime ligeiramente o rosto do ecrã e sorria.",
  ];

  useEffect(() => {
    if (recording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 12) {
            handleStopRecording();
            return 12;
          }
          // Cycle instructions every 3 seconds
          if (prev > 0 && prev % 3 === 0) {
            setFaceInstructionsIdx(p => (p + 1) % faceInstructions.length);
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [recording]);

  const handleStartRecording = () => {
    setVideoFile(null);
    setVideoPreviewUrl(null);
    setRecording(true);
    setRecordingSeconds(0);
    setFaceInstructionsIdx(0);
  };

  const handleStopRecording = () => {
    setRecording(false);
    // Create a mock video blob URL to simulate recorded face video
    setVideoPreviewUrl("https://assets.mixkit.co/videos/preview/mixkit-man-looking-at-his-smartphone-with-attention-41586-large.mp4");
    // Generate mock video file
    setVideoFile(new File(["mock-video-binary-data"], "video_selfie_kyc.mp4", { type: "video/mp4" }));
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>, side: "front" | "back") => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (side === "front") {
          setDocFront(file);
          setDocFrontPreview(reader.result as string);
        } else {
          setDocBack(file);
          setDocBackPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const simulateDocParsing = () => {
    if (!docFront) return;
    setScanningDoc(true);
    setTimeout(() => {
      setScanningDoc(false);
      // Populate mock intelligent OCR reading
      if (docType === "BI") {
        setDocParsedData({
          fullName: "Manuel Gonçalves",
          docNumber: "000593021LA044",
          birthDate: "14/05/1992",
          expiryDate: "12/09/2031",
          issuingCountry: "República de Angola (MININT)",
          matchScore: 98,
        });
      } else if (docType === "Passport") {
        setDocParsedData({
          fullName: "Manuel Gonçalves",
          docNumber: "N-10492044",
          birthDate: "14/05/1992",
          expiryDate: "20/02/2034",
          issuingCountry: "República de Angola (DNV)",
          matchScore: 99,
        });
      } else {
        setDocParsedData({
          fullName: "Manuel Gonçalves",
          docNumber: "AO-DL-7738209",
          birthDate: "14/05/1992",
          expiryDate: "18/11/2029",
          issuingCountry: "República de Angola (DTSER)",
          matchScore: 95,
        });
      }
      setStep(3); // Go to Video step
    }, 2500);
  };

  const submitKycApplication = () => {
    setSubmittingKyc(true);
    setTimeout(() => {
      setSubmittingKyc(false);
      setKycCompleted(true);
    }, 3500);
  };

  return (
    <div id="account_verification_panel" className="bg-[#050505] text-white py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 animate-fade-in font-sans text-xs">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <button
            onClick={() => setView("client-dashboard")}
            className="group flex items-center gap-1.5 text-xs text-gray-400 hover:text-brand-gold transition-colors font-mono font-bold mb-3 uppercase tracking-wider cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Voltar ao Painel
          </button>
          
          <span className="text-[10px] text-brand-gold font-display font-semibold tracking-widest uppercase flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-gold" />
            CONFORMIDADE REGULAMENTAR BNA & INSTITUIÇÕES FINANCEIRAS
          </span>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight mt-1">
            Verificação de Identidade <span className="text-brand-gold italic">(KYC Premium)</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Verifique a sua conta com documentos oficiais e vídeo biometria para elevar o seu limite operacional e garantir transações instantâneas.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] bg-white/5 border border-white/10 px-4 py-2 rounded-xl shrink-0 font-mono">
          <Clock className="w-3.5 h-3.5 text-[#C5A028] animate-pulse" />
          <span>Aprovação média: ~ 5 Minutos</span>
        </div>
      </div>

      {kycCompleted ? (
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-8 max-w-xl mx-auto text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 animate-pulse">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-display font-bold text-lg text-white">Documentação Submetida para Auditoria Digital</h3>
            <p className="text-gray-400 max-w-sm mx-auto text-[11px] leading-relaxed">
              O nosso sistema automatizado de inteligência artificial de conformidade da BUSINESS AO e a nossa equipa operacional receberam os seus dados com criptografia militar.
            </p>
          </div>

          <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl text-left space-y-3 font-mono text-[11px]">
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-gray-500">Utilizador:</span>
              <strong className="text-white">Manuel Gonçalves</strong>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-gray-500">Documento Classificado:</span>
              <strong className="text-white">
                {docType === "BI" ? "Bilhete de Identidade (Angola)" : docType === "Passport" ? "Passaporte Oficial" : "Carta de Condução"}
              </strong>
            </div>
            <div className="flex justify-between border-b border-white/5 pb-2">
              <span className="text-gray-500">Código de Processo:</span>
              <strong className="text-[#C5A028]">AO-KYC-930219-SEC</strong>
            </div>
            <div className="flex justify-between text-xs pt-1">
              <span className="text-gray-500">Estado de Enlace:</span>
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> Em Processamento Automático
              </span>
            </div>
          </div>

          <button
            onClick={() => setView("client-dashboard")}
            className="px-6 py-3 bg-[#C5A028] hover:bg-[#A3821C] text-black font-semibold uppercase tracking-wider text-[11px] rounded-xl transition-all w-full cursor-pointer"
          >
            Voltar à Minha Conta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Progress Navigator (Left / Col span 1) */}
          <div className="space-y-4">
            
            <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 space-y-4 shadow-xl">
              <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider block">Etapas de Carga</span>
              
              <div className="space-y-4 relative">
                
                {/* Step 1 marker */}
                <div className="flex gap-3 items-start relative z-10">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border transition-colors ${
                    step === 1 ? "bg-brand-gold text-black border-brand-gold" : step > 1 ? "bg-green-600 text-white border-green-600" : "bg-black text-gray-400 border-white/10"
                  }`}>
                    {step > 1 ? <Check className="w-3.5 h-3.5" /> : "1"}
                  </div>
                  <div>
                    <h4 className={`font-bold text-[11px] ${step === 1 ? "text-brand-gold" : "text-white"}`}>Classificação do Documento</h4>
                    <p className="text-[10px] text-gray-500">Selecione o tipo de documento oficial.</p>
                  </div>
                </div>

                {/* Step 2 marker */}
                <div className="flex gap-3 items-start relative z-10">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border transition-colors ${
                    step === 2 ? "bg-brand-gold text-black border-brand-gold" : step > 2 ? "bg-green-600 text-white border-green-600" : "bg-black text-gray-400 border-white/10"
                  }`}>
                    {step > 2 ? <Check className="w-3.5 h-3.5" /> : "2"}
                  </div>
                  <div>
                    <h4 className={`font-bold text-[11px] ${step === 2 ? "text-brand-gold" : step > 2 ? "text-white" : "text-gray-400"}`}>Carga e Scan Inteligente</h4>
                    <p className="text-[10px] text-gray-500">Fotos da frente e verso em alta definição.</p>
                  </div>
                </div>

                {/* Step 3 marker */}
                <div className="flex gap-3 items-start relative z-10">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border transition-colors ${
                    step === 3 ? "bg-brand-gold text-black border-brand-gold" : step > 3 ? "bg-green-600 text-white border-green-600" : "bg-black text-gray-400 border-white/10"
                  }`}>
                    {step > 3 ? <Check className="w-3.5 h-3.5" /> : "3"}
                  </div>
                  <div>
                    <h4 className={`font-bold text-[11px] ${step === 3 ? "text-brand-gold" : step > 3 ? "text-white" : "text-gray-400"}`}>Biometria Facial Vídeo</h4>
                    <p className="text-[10px] text-gray-500">Pequeno selfie vídeo para provar vida.</p>
                  </div>
                </div>

                {/* Step 4 marker */}
                <div className="flex gap-3 items-start relative z-10">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border transition-colors ${
                    step === 4 ? "bg-brand-gold text-black border-brand-gold" : "bg-black text-gray-400 border-white/10"
                  }`}>
                    4
                  </div>
                  <div>
                    <h4 className={`font-bold text-[11px] ${step === 4 ? "text-brand-gold" : "text-gray-400"}`}>Homologação</h4>
                    <p className="text-[10px] text-gray-500">Confirmação final e envio seguro.</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Instruction Warning block */}
            <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 text-gray-400 space-y-3.5 leading-relaxed">
              <h4 className="font-display font-bold text-white flex items-center gap-1.5 uppercase text-[#C5A028] text-[10px]">
                <ShieldAlert className="w-3.5 h-3.5 text-[#C5A028]" />
                Instruções Relevantes
              </h4>
              <div className="space-y-2 text-[10px]">
                <p>
                  <strong className="text-white">Iluminação Adequada:</strong> Escolha um ambiente claro para fotografar o documento e realizar o vídeo facial.
                </p>
                <p>
                  <strong className="text-white">Documentação Ativa:</strong> Certifique-se de que os seus documentos não se encontram expirados ou danificados de forma ilegível.
                </p>
                <p>
                  <strong className="text-white">Conformidade Legal:</strong> Os dados fornecidos servirão exclusivamente para autenticação robusta em estreita conformidade com as regras de KYC angolanas.
                </p>
              </div>
            </div>

          </div>

          {/* Main Wizard Arena (Right / Col span 3) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* STEP 1: SELECT TYPE AND INSTRUCTIONS */}
            {step === 1 && (
              <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-xl space-y-6">
                <div className="space-y-1">
                  <span className="text-[10px] text-brand-gold font-mono uppercase tracking-widest">ETAPA 1 DE 4</span>
                  <h3 className="font-display font-bold text-lg text-white">Escolha o Tipo de Documentação Oficial</h3>
                  <p className="text-gray-400">
                    Por favor, selecione um dos documentos válidos abaixo emitidos pelo Governo de Angola ou pela autoridade do seu país de origem.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* BI */}
                  <div 
                    onClick={() => setDocType("BI")}
                    className={`p-5 rounded-xl border cursor-pointer transition-all space-y-3 relative overflow-hidden flex flex-col justify-between ${
                      docType === "BI" 
                        ? "bg-[#002366]/20 border-brand-gold shadow-lg" 
                        : "bg-white/[0.01] border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-lg bg-brand-gold/10 text-brand-gold flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                      </div>
                      <h4 className="font-display font-bold text-sm text-white">Bilhete de Identidade (BI)</h4>
                      <p className="text-gray-400 text-[10px] leading-relaxed">
                        Documento angolano padrão com NIF unificado de cidadania nacional.
                      </p>
                    </div>
                    {docType === "BI" && <span className="absolute top-2 right-2 text-[9px] bg-[#C5A028] text-black font-bold font-mono px-1.5 py-0.5 rounded uppercase">Selecionado</span>}
                  </div>

                  {/* Passport */}
                  <div 
                    onClick={() => setDocType("Passport")}
                    className={`p-5 rounded-xl border cursor-pointer transition-all space-y-3 relative overflow-hidden flex flex-col justify-between ${
                      docType === "Passport" 
                        ? "bg-[#002366]/20 border-brand-gold shadow-lg" 
                        : "bg-white/[0.01] border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-lg bg-brand-gold/10 text-brand-gold flex items-center justify-center">
                        <Globe className="w-5 h-5" />
                      </div>
                      <h4 className="font-display font-bold text-sm text-white">Passaporte Internacional</h4>
                      <p className="text-gray-400 text-[10px] leading-relaxed">
                        Recomendado para membros internacionais e transações além-fronteiras.
                      </p>
                    </div>
                    {docType === "Passport" && <span className="absolute top-2 right-2 text-[9px] bg-[#C5A028] text-black font-bold font-mono px-1.5 py-0.5 rounded uppercase">Selecionado</span>}
                  </div>

                  {/* Driver's License */}
                  <div 
                    onClick={() => setDocType("License")}
                    className={`p-5 rounded-xl border cursor-pointer transition-all space-y-3 relative overflow-hidden flex flex-col justify-between ${
                      docType === "License" 
                        ? "bg-[#002366]/20 border-brand-gold shadow-lg" 
                        : "bg-white/[0.01] border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-lg bg-brand-gold/10 text-brand-gold flex items-center justify-center">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <h4 className="font-display font-bold text-sm text-white">Carta de Condução</h4>
                      <p className="text-gray-400 text-[10px] leading-relaxed">
                        Documento provisório nacional completo com digitalização OCR instantânea.
                      </p>
                    </div>
                    {docType === "License" && <span className="absolute top-2 right-2 text-[9px] bg-[#C5A028] text-black font-bold font-mono px-1.5 py-0.5 rounded uppercase">Selecionado</span>}
                  </div>

                </div>

                <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-2 text-gray-300">
                  <h4 className="font-bold text-white uppercase font-mono text-[10px] text-[#C5A028]">Requisitos Essenciais para o Documento:</h4>
                  <ul className="list-disc pl-5 space-y-1 text-[10px] text-gray-400">
                    <li>O documento deve estar bem focado, sem reflexos de luz e com todo o texto legível.</li>
                    <li>O nome completo no documento deve coincidir com o nome da conta (<strong>Manuel Gonçalves</strong>).</li>
                    <li>Extensões aceites: JPG, PNG ou ficheiro PDF (Máximo 10MB).</li>
                  </ul>
                </div>

                <div className="flex justify-end pt-4 border-t border-white/5">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-3 bg-[#C5A028] hover:bg-[#A3821C] text-black font-semibold uppercase tracking-wider text-[11px] rounded-xl transition-all cursor-pointer flex items-center gap-1"
                  >
                    Continuar para Carga
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: DOCUMENT UPLOAD & PARSING */}
            {step === 2 && (
              <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-xl space-y-6 animate-fade-in">
                <div className="space-y-1">
                  <span className="text-[10px] text-brand-gold font-mono uppercase tracking-widest">ETAPA 2 DE 4 • ENVIAR DOCUMENTO</span>
                  <h3 className="font-display font-medium text-lg text-white">Digitalização Digital de Conformidade</h3>
                  <p className="text-gray-400">
                    Efetue a carga da fotografia da sua <strong>{docType === "BI" ? "Frente e Verso do BI" : docType === "Passport" ? "Página Principal do Passaporte" : "Carta de Condução"}</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Front Upload Box */}
                  <div className="space-y-2">
                    <label className="text-gray-300 font-bold block">Frente do Documento *</label>
                    <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-brand-gold/40 transition-all bg-black/40 relative min-h-[180px] flex flex-col justify-center items-center">
                      {docFrontPreview ? (
                        <div className="w-full space-y-3">
                          <img 
                            src={docFrontPreview} 
                            alt="Front document thumb" 
                            className="max-h-28 mx-auto rounded-lg object-contain border border-white/10" 
                            referrerPolicy="no-referrer"
                          />
                          <p className="text-gray-500 text-[10px] truncate">{docFront?.name}</p>
                          <button
                            type="button"
                            onClick={() => { setDocFront(null); setDocFrontPreview(null); }}
                            className="text-red-400 font-mono text-[9px] hover:underline"
                          >
                            Remover Ficheiro
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer space-y-3 block w-full">
                          <Upload className="w-8 h-8 text-gray-500 mx-auto animate-pulse" />
                          <div className="text-[11px] text-gray-300 font-sans">
                            Clique para carregar ou arraste a <span className="text-brand-gold font-bold">Foto da Frente</span>
                          </div>
                          <span className="text-[9px] text-gray-500 block">PNG, JPG ou PDF</span>
                          <input 
                            type="file" 
                            accept="image/*,application/pdf" 
                            className="hidden" 
                            onChange={(e) => handleDocUpload(e, "front")}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Back Upload Box (Needed only for BI and License, typical travel passport only needs 1 page) */}
                  <div className="space-y-2">
                    <label className="text-gray-300 font-bold block">
                      {docType === "Passport" ? "Página de Assinatura (Verso Alternativo)" : "Verso do Documento *"}
                    </label>
                    <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-brand-gold/40 transition-all bg-black/40 relative min-h-[180px] flex flex-col justify-center items-center">
                      {docBackPreview ? (
                        <div className="w-full space-y-3">
                          <img 
                            src={docBackPreview} 
                            alt="Back document thumb" 
                            className="max-h-28 mx-auto rounded-lg object-contain border border-white/10"
                            referrerPolicy="no-referrer"
                          />
                          <p className="text-gray-500 text-[10px] truncate">{docBack?.name}</p>
                          <button
                            type="button"
                            onClick={() => { setDocBack(null); setDocBackPreview(null); }}
                            className="text-red-400 font-mono text-[9px] hover:underline"
                          >
                            Remover Ficheiro
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer space-y-3 block w-full">
                          <Upload className="w-8 h-8 text-gray-500 mx-auto animate-pulse" />
                          <div className="text-[11px] text-gray-300 font-sans">
                            Clique para carregar ou arraste a <span className="text-brand-gold font-bold">Foto do Verso</span>
                          </div>
                          <span className="text-[9px] text-gray-500 block">PNG, JPG ou PDF (Opcional para passaporte)</span>
                          <input 
                            type="file" 
                            accept="image/*,application/pdf" 
                            className="hidden" 
                            onChange={(e) => handleDocUpload(e, "back")}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                </div>

                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <button
                    onClick={() => setStep(1)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-lg transition-all"
                  >
                    Retroceder
                  </button>

                  <button
                    onClick={simulateDocParsing}
                    disabled={!docFront || scanningDoc}
                    className={`px-6 py-3 font-semibold uppercase tracking-wider text-[11px] rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                      (!docFront || scanningDoc) 
                        ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/5" 
                        : "bg-[#C5A028] hover:bg-[#A3821C] text-black"
                    }`}
                  >
                    {scanningDoc ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Executar Scan de Criptografia OCR...
                      </>
                    ) : (
                      "Certificar e Prosseguir"
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: FACE VIDEO (VÍDEO SELFIE BIOMÉTRICO) */}
            {step === 3 && (
              <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-xl space-y-6 animate-fade-in">
                <div className="space-y-1">
                  <span className="text-[10px] text-brand-gold font-mono uppercase tracking-widest">ETAPA 3 DE 4 • BIOMETRIA DE ROSTO</span>
                  <h3 className="font-display font-medium text-lg text-white">Verificação de Vídeo Facial de Segurança</h3>
                  <p className="text-gray-400">
                    Para certificar que é de facto o próprio titular do Bilhete de Identidade, recolha um ensaio rápido de 10 segundos a olhar para a câmara do telemóvel ou ecrã de computador.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Camera Arena */}
                  <div className="space-y-3">
                    <span className="text-[10px] text-gray-450 uppercase font-mono block">Terminal de Captura de Vídeo</span>
                    
                    <div className="bg-black rounded-2xl border border-white/10 overflow-hidden relative aspect-video flex flex-col items-center justify-center min-h-[220px]">
                      
                      {recording ? (
                        <>
                          {/* Recording animation indicator */}
                          <div className="absolute top-4 left-4 bg-red-650 text-white font-mono font-bold text-[9px] uppercase px-2 py-0.5 rounded-full flex items-center gap-1 z-20 shadow animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-red-400"></span>
                            Gravação e Enlace Ativo: 00:{recordingSeconds < 10 ? "0" + recordingSeconds : recordingSeconds}
                          </div>

                          <div className="absolute top-4 right-4 bg-black/60 text-emerald-400 font-mono font-bold text-[9px] uppercase px-2 py-0.5 rounded border border-emerald-500/20 z-20">
                            Fidelidade: HIGH (AUTO)
                          </div>

                          {/* Pulsing Face Oval Boundary Overlay */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-15">
                            <div className="w-40 h-52 rounded-full border-4 border-dashed border-brand-gold/60 animate-pulse flex items-center justify-center">
                              <span className="text-[9px] font-mono text-brand-gold/80 bg-black/80 px-2 py-0.5 rounded uppercase">Posicione Rosto</span>
                            </div>
                          </div>

                          {/* Mock webcam stream feed image */}
                          <img 
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600" 
                            alt="Mock webcam facial data" 
                            className="w-full h-full object-cover opacity-60 filter grayscale"
                            referrerPolicy="no-referrer"
                          />

                          {/* Action prompt bottom overlay */}
                          <div className="absolute bottom-3 left-3 right-3 bg-[#0F111A]/95 border border-brand-gold/30 p-2.5 rounded-xl z-25 text-center shadow-lg">
                            <span className="text-brand-gold font-mono uppercase text-[9px] block font-bold tracking-widest mb-0.5">Comandos de Vida</span>
                            <p className="text-white text-xs font-semibold">{faceInstructions[faceInstructionsIdx]}</p>
                          </div>
                        </>
                      ) : videoPreviewUrl ? (
                        <div className="w-full h-full relative">
                          <div className="absolute top-4 left-4 bg-green-500/10 text-green-400 font-mono font-bold text-[9px] uppercase px-2.5 py-0.5 rounded-md border border-green-500/20 z-20 flex items-center gap-1 shadow">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                            FACIAL OK (12 Segundos)
                          </div>

                          {/* Show simulated video thumbnail */}
                          <img 
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600" 
                            alt="Recorded face video confirmation"
                            className="w-full h-full object-cover filter brightness-75"
                            referrerPolicy="no-referrer"
                          />
                          
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                            <div className="text-center p-3">
                              <p className="font-bold text-white text-xs mb-1">Vídeo Capturado com Sucesso</p>
                              <button
                                type="button"
                                onClick={handleStartRecording}
                                className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white font-mono text-[9px] rounded-lg border border-white/10 cursor-pointer"
                              >
                                Gravar Novamente
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 text-center space-y-4">
                          <div className="w-12 h-12 bg-zinc-900 border border-white/15 text-gray-400 flex items-center justify-center rounded-2xl mx-auto shadow-inner">
                            <Video className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-gray-300 font-bold">Câmara De Rosto Pronto</p>
                            <p className="text-gray-550 text-[10px] mt-0.5">Fará um selfie vídeo dinâmico de 10-12 segundos orientando a sua cabeça.</p>
                          </div>
                          <button
                            type="button"
                            onClick={handleStartRecording}
                            className="px-5 py-2.5 bg-brand-gold hover:bg-[#A3821C] text-black font-semibold text-[10px] rounded-xl flex items-center gap-1.5 mx-auto transition-all cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 text-black" />
                            Ativar Gravação de Teste
                          </button>
                        </div>
                      )}

                    </div>
                  </div>

                  {/* Facial validation guidance column */}
                  <div className="space-y-4 flex flex-col justify-between">
                    <div className="bg-[#111] p-4 rounded-xl border border-white/5 space-y-3.5">
                      <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider text-[#C5A028]">Enquadramento Biométrico Automatizado:</h4>
                      
                      <div className="space-y-2 text-[10px] text-gray-400">
                        <div className="flex gap-2 items-start">
                          <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                          <span>Não utilize chapéu, boné ou óculos de sol escuros durante a gravação.</span>
                        </div>
                        <div className="flex gap-2 items-start">
                          <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                          <span>Mantenha as suas mãos livres e afaste-se de decorações traseiras com muito movimento.</span>
                        </div>
                        <div className="flex gap-2 items-start">
                          <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                          <span>O software irá detetar micro-bloqueios para confirmar que o vídeo é autêntico e de alta resolução.</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-955/15 border border-amber-500/20 text-amber-300 text-[11px] flex gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                      <div>
                        Para auditorias rápidas em Angola, o vídeo capta a face dinâmica e valida as marcas bio-métricas. Encriptação segura ponta-a-ponta.
                      </div>
                    </div>
                  </div>

                </div>

                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <button
                    onClick={() => setStep(2)}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-lg transition-all"
                  >
                    Retroceder
                  </button>

                  <button
                    onClick={() => setStep(4)}
                    disabled={!videoFile}
                    className={`px-6 py-3 font-semibold uppercase tracking-wider text-[11px] rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                      !videoFile 
                        ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/5" 
                        : "bg-[#C5A028] hover:bg-[#A3821C] text-black"
                    }`}
                  >
                    Continuar para Homologação
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW AND SUBMIT */}
            {step === 4 && (
              <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-xl space-y-6 animate-fade-in">
                <div className="space-y-1">
                  <span className="text-[10px] text-brand-gold font-mono uppercase tracking-widest">ETAPA 4 DE 4 • REVISÃO FINAL</span>
                  <h3 className="font-display font-medium text-lg text-white">Declarar Conformidade de Assinatura</h3>
                  <p className="text-gray-400">
                    Por favor, reveja os metadados extraídos automaticamente pelo digitalizador de IA para garantir a integridade absoluta dos dados.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Extracted Metadata */}
                  <div className="bg-black/60 p-5 rounded-xl border border-white/5 space-y-4">
                    <h4 className="text-xs font-bold text-white border-b border-white/5 pb-2 uppercase font-mono text-[#C5A028]">
                      Dados OCR Detetados:
                    </h4>

                    {docParsedData ? (
                      <div className="space-y-3 t-xs font-mono text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-gray-550">Nome do Cidadão:</span>
                          <strong className="text-white font-sans">{docParsedData.fullName}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-550">Nº do Documento:</span>
                          <strong className="text-white">{docParsedData.docNumber}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-550">Data Nascimento:</span>
                          <strong className="text-white">{docParsedData.birthDate}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-550">Data Expiração:</span>
                          <strong className="text-white">{docParsedData.expiryDate}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-550">Origem de Emissão:</span>
                          <strong className="text-white">{docParsedData.issuingCountry}</strong>
                        </div>
                        <div className="flex justify-between border-t border-white/5 pt-2">
                          <span className="text-gray-550">Taxa de Confiança OCR:</span>
                          <strong className="text-green-400">{docParsedData.matchScore}% Confiável</strong>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 font-mono text-[10px]">Não foi possível extrair dados automáticos.</p>
                    )}
                  </div>

                  {/* Summary files list */}
                  <div className="bg-black/60 p-5 rounded-xl border border-white/5 space-y-4">
                    <h4 className="text-xs font-bold text-white border-b border-white/5 pb-2 uppercase font-mono text-[#C5A028]">
                      Arquivos Conectados:
                    </h4>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center gap-2 text-gray-300">
                        <Check className="w-4 h-4 text-green-400 shrink-0" />
                        <span>Frente: <code className="bg-white/5 text-[10px] px-1 rounded text-white font-mono">{docFront?.name || "documento_frente.jpg"}</code></span>
                      </div>
                      
                      {docBack && (
                        <div className="flex items-center gap-2 text-gray-300">
                          <Check className="w-4 h-4 text-green-400 shrink-0" />
                          <span>Verso: <code className="bg-white/5 text-[10px] px-1 rounded text-white font-mono">{docBack.name}</code></span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-gray-300">
                        <Check className="w-4 h-4 text-green-400 shrink-0" />
                        <span>Vídeo-Selfie de Prova de Vida: <code className="bg-white/5 text-[10px] px-1 rounded text-white font-mono">video_selfie_kyc.mp4</code></span>
                      </div>
                    </div>
                  </div>

                </div>

                <div className="p-4 bg-green-950/10 border border-green-550/20 rounded-xl flex gap-3 text-[11px] text-green-300">
                  <ShieldCheck className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-sans block">Assinatura Eletrónica Completa</strong>
                    Ao clicar no botão de submissão abaixo, declara para todos os efeitos de conformidade que as informações introduzidas acima e os ficheiros de imagem e vídeo anexados correspondem ao seu estatuto real civil.
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <button
                    onClick={() => setStep(3)}
                    disabled={submittingKyc}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-lg transition-all"
                  >
                    Retroceder
                  </button>

                  <button
                    onClick={submitKycApplication}
                    disabled={submittingKyc}
                    className="px-6 py-3 bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-wider text-[11px] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {submittingKyc ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        A Enviar Enlace Seguro Bilateral...
                      </>
                    ) : (
                      "Confirmar & Submeter Dados KYC"
                    )}
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
