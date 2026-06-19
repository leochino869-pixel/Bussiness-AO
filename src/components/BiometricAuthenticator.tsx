import React, { useState, useEffect } from "react";
import { Shield, Fingerprint, ScanEye, CheckCircle2, AlertTriangle, KeyRound } from "lucide-react";

interface BiometricAuthenticatorProps {
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
  title: string;
  subtitle: string;
}

export default function BiometricAuthenticator({
  isOpen,
  onSuccess,
  onClose,
  title,
  subtitle
}: BiometricAuthenticatorProps) {
  const [authMethod, setAuthMethod] = useState<"fingerprint" | "faceid">("fingerprint");
  const [scanState, setScanState] = useState<"idle" | "scanning" | "success" | "failed">("idle");
  const [pinMode, setPinMode] = useState(false);
  const [pinValue, setPinValue] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isOpen) {
      setScanState("idle");
      setPinMode(false);
      setPinValue("");
      setErrorMessage("");
    }
  }, [isOpen]);

  const startScan = () => {
    if (scanState === "scanning") return;
    setScanState("scanning");
    setErrorMessage("");

    // Simulate scanning duration
    setTimeout(() => {
      // 85% success rate or customized
      const success = Math.random() > 0.15;
      if (success) {
        setScanState("success");
        setTimeout(() => {
          onSuccess();
        }, 1200);
      } else {
        setScanState("failed");
        setErrorMessage("Erro de correspondência biométrica. Sensor obstruído ou rosto parcialmente coberto.");
      }
    }, 2000);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinValue === "1234" || pinValue === "0000" || pinValue.length >= 4) {
      setScanState("success");
      setErrorMessage("");
      setTimeout(() => {
        onSuccess();
      }, 1000);
    } else {
      setErrorMessage("Código PIN incorreto. Tente novamente ou use 1234.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center font-sans">
      {/* Dark overlay backdrop */}
      <div 
        className="absolute inset-0 bg-black/85 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />

      {/* Authenticator Modal Dialog Box */}
      <div className="relative bg-[#0d0e14] border border-brand-gold/30 rounded-3xl p-7 max-w-sm w-full mx-4 shadow-2xl text-center space-y-6 text-white overflow-hidden animate-fade-in">
        {/* Decorative ambient gold top line */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C5A028] to-transparent" />

        {/* Brand visual header badge */}
        <div className="mx-auto w-fit flex items-center gap-1.5 bg-[#12131a] px-3 py-1 rounded-full border border-white/5 text-[9px] uppercase tracking-widest text-[#C5A028] font-bold font-mono">
          <Shield className="w-3.5 h-3.5" />
          <span>Biometria Segura AO</span>
        </div>

        {/* Text descriptions */}
        <div className="space-y-1.5">
          <h3 className="font-display font-black text-base text-white leading-snug">{title}</h3>
          <p className="text-[11px] text-gray-400 max-w-xs mx-auto leading-relaxed">{subtitle}</p>
        </div>

        {/* Scanner Hardware Simulation Engine */}
        {!pinMode ? (
          <div className="py-2.5 flex flex-col items-center justify-center space-y-5">
            {/* Main Interactive Scan Graphic */}
            <div 
              onClick={startScan}
              className={`relative w-28 h-28 rounded-full border flex items-center justify-center cursor-pointer transition-all duration-300 transform active:scale-95 group ${
                scanState === "scanning" 
                  ? "border-[#C5A028] bg-[#002366]/20 shadow-[0_0_20px_rgba(197,160,40,0.2)] animate-pulse" 
                  : scanState === "success"
                  ? "border-emerald-500 bg-emerald-950/20 shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                  : scanState === "failed"
                  ? "border-red-500 bg-red-950/20 shadow-[0_0_20px_rgba(239,68,68,0.3)] animate-bounce"
                  : "border-white/10 bg-white/5 hover:border-[#C5A028]/60 hover:bg-[#002366]/10"
              }`}
            >
              {/* Pulsing circular signal waves */}
              {scanState === "scanning" && (
                <span className="absolute inset-2 border border-[#C5A028]/40 rounded-full animate-ping" />
              )}

              {/* Scanned Light beam bar helper */}
              {scanState === "scanning" && (
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C5A028] to-transparent animate-scan-beam" />
              )}

              {/* Icon rendering mapping states */}
              {scanState === "success" ? (
                <CheckCircle2 className="w-12 h-12 text-emerald-400" />
              ) : authMethod === "fingerprint" ? (
                <Fingerprint className={`w-12 h-12 transition-colors ${
                  scanState === "scanning" ? "text-brand-gold" : scanState === "failed" ? "text-red-400" : "text-gray-300 group-hover:text-brand-gold"
                }`} />
              ) : (
                <ScanEye className={`w-12 h-12 transition-colors ${
                  scanState === "scanning" ? "text-brand-gold" : scanState === "failed" ? "text-red-400" : "text-gray-300 group-hover:text-brand-gold"
                }`} />
              )}
            </div>

            {/* Tap notice label */}
            <p className="text-[10px] text-gray-500 font-medium">
              {scanState === "scanning"
                ? "A ler assinatura digital criptografada..."
                : scanState === "success"
                ? "Autenticação efetuada com sucesso!"
                : scanState === "failed"
                ? "Falha no emparelhamento!"
                : "Clique no círculo acima para simular a leitura"}
            </p>

            {/* Error Message if failed */}
            {errorMessage && (
              <div className="flex items-center gap-1.5 bg-red-950/30 border border-red-500/20 rounded-xl px-3 py-2 text-[10px] text-red-400 max-w-xs mx-auto animate-fade-in leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Toggle Switch between Fingerprint & FaceID */}
            <div className="flex gap-2.5 justify-center font-mono text-[9px] text-gray-400 border border-white/5 bg-black/40 p-1 rounded-xl">
              <button
                onClick={() => { setAuthMethod("fingerprint"); setErrorMessage(""); }}
                className={`px-2.5 py-1 rounded-lg transition-all ${authMethod === "fingerprint" ? "bg-[#002366] text-white font-bold" : "hover:text-white"}`}
              >
                TouchID Digital
              </button>
              <button
                onClick={() => { setAuthMethod("faceid"); setErrorMessage(""); }}
                className={`px-2.5 py-1 rounded-lg transition-all ${authMethod === "faceid" ? "bg-[#002366] text-white font-bold" : "hover:text-white"}`}
              >
                FaceID Facial
              </button>
            </div>
          </div>
        ) : (
          /* Secure PIN fallback mode */
          <form onSubmit={handlePinSubmit} className="space-y-4 py-2 font-sans">
            <div className="space-y-2">
              <label className="text-gray-400 text-[10.5px] block">Introduza o seu PIN numérico de segurança (padrão: 1234)</label>
              <input
                type="password"
                maxLength={6}
                required
                placeholder="• • • •"
                value={pinValue}
                onChange={(e) => setPinValue(e.target.value.replace(/\D/g, ""))}
                className="w-32 mx-auto tracking-[1em] text-center bg-black/50 border border-white/10 rounded-xl py-2.5 font-mono text-base text-white focus:outline-none focus:border-brand-gold"
              />
            </div>

            {errorMessage && (
              <p className="text-[10px] text-red-400">{errorMessage}</p>
            )}

            <button
              type="submit"
              className="w-full bg-[#002366] hover:bg-brand-blue-dark text-white border border-brand-gold/30 rounded-xl py-2 text-[11px] font-bold uppercase tracking-wider"
            >
              Confirmar PIN
            </button>
          </form>
        )}

        {/* Fallback switcher and close actions */}
        <div className="pt-3 border-t border-white/10 flex justify-between items-center text-[10px] font-mono text-gray-500">
          <button 
            type="button"
            onClick={() => {
              setPinMode(!pinMode);
              setErrorMessage("");
            }} 
            className="hover:text-brand-gold text-[9px] flex items-center gap-1 transition-all"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{pinMode ? "Voltar à Biometria" : "Usar PIN de Segurança"}</span>
          </button>

          <button 
            type="button" 
            onClick={onClose} 
            className="hover:text-white underline"
          >
            Cancelar
          </button>
        </div>

      </div>
    </div>
  );
}
