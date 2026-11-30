import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitPublicLead } from '../lib/firestoreService';
import { MagneticWrap } from './MotionPrimitives';
import {
  buildWhatsAppLink,
  leadFormSchema,
  type LeadInterest,
} from '../types/domain';

interface LeadCaptureFormProps {
  source: string;
  propertyId?: string;
  propertyTitle?: string;
  defaultInterest?: LeadInterest;
  darkSurface?: boolean;
}

export function LeadCaptureForm({
  source,
  propertyId,
  propertyTitle,
  defaultInterest = 'Minha Casa Minha Vida',
  darkSurface = false,
}: LeadCaptureFormProps) {
  const { siteConfig } = useApp();
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState<LeadInterest>(defaultInterest);
  const [budgetRange, setBudgetRange] = useState('');
  const [message, setMessage] = useState(
    propertyTitle ? `Olá! Tenho interesse no empreendimento ${propertyTitle}.` : '',
  );
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [lastSubmitAt, setLastSubmitAt] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (honeypot.trim() !== '') {
      setSubmitted(true);
      return;
    }
    const now = Date.now();
    if (now - lastSubmitAt < 8000) {
      setErrorMsg('Aguarde alguns segundos antes de enviar outra solicitação.');
      return;
    }

    const parsed = leadFormSchema.safeParse({
      name,
      whatsapp,
      email,
      interest,
      budgetRange,
      message,
      lgpdConsent,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Verifique os campos preenchidos.');
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicLead(parsed.data, source, propertyId);
      setLastSubmitAt(now);
      setSubmitted(true);
    } catch {
      setErrorMsg('Não foi possível registrar seu contato agora. Tente pelo WhatsApp direto.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase = darkSurface
    ? 'w-full rounded-xl bg-white/6 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#D4B483] transition-colors'
    : 'w-full rounded-xl bg-white border border-black/12 px-4 py-3 text-sm text-[#14181F] placeholder:text-[#525866]/55 focus:outline-none focus:border-[#9A7B4F] transition-colors';

  const labelBase = darkSurface
    ? 'block text-xs font-medium text-white/75 mb-1.5'
    : 'block text-xs font-medium text-[#14181F]/80 mb-1.5';

  if (submitted) {
    const waUrl = buildWhatsAppLink(
      siteConfig.whatsapp,
      `Olá ${siteConfig.brokerName}, acabei de enviar meus dados no site (${name} · ${interest}). Gostaria de conversar.`,
    );

    return (
      <div
        className={`p-8 rounded-2xl border ${
          darkSurface ? 'bg-white/5 border-white/15 text-white' : 'bg-white border-black/10 text-[#14181F]'
        }`}
      >
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#126149] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-2xl font-semibold">
              Solicitação registrada com sucesso
            </h3>
            <p className={`text-sm mt-1 ${darkSurface ? 'text-white/70' : 'text-[#525866]'}`}>
              {siteConfig.brokerName} recebeu seu interesse e entrará em contato em breve.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#126149] text-white text-sm font-semibold hover:bg-[#0E4D3A] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Adiantar conversa no WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName('');
              setWhatsapp('');
              setEmail('');
              setMessage('');
            }}
            className={`px-4 py-3 text-xs font-medium underline underline-offset-4 ${
              darkSurface ? 'text-white/70 hover:text-white' : 'text-[#525866] hover:text-[#14181F]'
            }`}
          >
            Enviar outra mensagem
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelBase} htmlFor={`lead-name-${source}`}>
            Nome completo *
          </label>
          <input
            id={`lead-name-${source}`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className={inputBase}
          />
        </div>

        <div>
          <label className={labelBase} htmlFor={`lead-wa-${source}`}>
            WhatsApp com DDD *
          </label>
          <input
            id={`lead-wa-${source}`}
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="(21) 99999-9999"
            className={inputBase}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelBase} htmlFor={`lead-email-${source}`}>
            E-mail (opcional)
          </label>
          <input
            id={`lead-email-${source}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com"
            className={inputBase}
          />
        </div>

        <div>
          <label className={labelBase} htmlFor={`lead-interest-${source}`}>
            Objetivo principal *
          </label>
          <select
            id={`lead-interest-${source}`}
            value={interest}
            onChange={(e) => setInterest(e.target.value as LeadInterest)}
            className={inputBase}
          >
            <option value="Minha Casa Minha Vida" className="text-[#14181F]">
              Minha Casa Minha Vida
            </option>
            <option value="Consórcio Imobiliário" className="text-[#14181F]">
              Consórcio Imobiliário
            </option>
            <option value="Lançamento" className="text-[#14181F]">
              Lançamento
            </option>
            <option value="Visita ao Imóvel" className="text-[#14181F]">
              Visita ao Imóvel
            </option>
            <option value="Consultoria Geral" className="text-[#14181F]">
              Consultoria Geral
            </option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelBase} htmlFor={`lead-budget-${source}`}>
          Faixa de investimento ou renda familiar (opcional)
        </label>
        <select
          id={`lead-budget-${source}`}
          value={budgetRange}
          onChange={(e) => setBudgetRange(e.target.value)}
          className={inputBase}
        >
          <option value="" className="text-[#14181F]">
            Prefiro conversar sobre as opções
          </option>
          <option value="Até R$ 264.000 (Faixa MCMV)" className="text-[#14181F]">
            Até R$ 264.000 (Faixa MCMV)
          </option>
          <option value="R$ 264.000 a R$ 350.000" className="text-[#14181F]">
            R$ 264.000 a R$ 350.000
          </option>
          <option value="R$ 350.000 a R$ 600.000" className="text-[#14181F]">
            R$ 350.000 a R$ 600.000
          </option>
          <option value="Acima de R$ 600.000" className="text-[#14181F]">
            Acima de R$ 600.000
          </option>
          <option value="Carta de Crédito / Consórcio" className="text-[#14181F]">
            Carta de Crédito / Consórcio
          </option>
        </select>
      </div>

      <div>
        <label className={labelBase} htmlFor={`lead-msg-${source}`}>
          Mensagem (opcional)
        </label>
        <textarea
          id={`lead-msg-${source}`}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Conte em qual bairro busca ou tire sua dúvida sobre financiamento e consórcio..."
          className={inputBase}
        />
      </div>

      <label className="flex items-start gap-2.5 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={lgpdConsent}
          onChange={(e) => setLgpdConsent(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-[#126149] shrink-0"
        />
        <span className={`text-xs leading-relaxed ${darkSurface ? 'text-white/65' : 'text-[#525866]'}`}>
          Concordo em enviar meus dados para atendimento consultivo de {siteConfig.brokerName}, em
          conformidade com a LGPD.
        </span>
      </label>

      {errorMsg && (
        <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          {errorMsg}
        </p>
      )}

      <MagneticWrap strength={0.14}>
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#126149] text-white text-sm font-semibold hover:bg-[#0E4D3A] disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Enviando...' : 'Iniciar conversa consultiva'}
        </button>
      </MagneticWrap>
    </form>
  );
}
