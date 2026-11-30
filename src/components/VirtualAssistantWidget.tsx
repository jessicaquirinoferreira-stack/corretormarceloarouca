import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Instagram, MessageCircle, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSET_IMAGES, buildWhatsAppLink } from '../types/domain';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  includeSocials?: boolean;
}

const QUICK_TOPICS = [
  'Como funciona o Minha Casa Minha Vida?',
  'Como funciona o Consórcio Imobiliário?',
  'Posso usar meu FGTS na entrada?',
  'Quais são as redes sociais do Marcelo?',
];

export function VirtualAssistantWidget() {
  const { siteConfig } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Olá! Eu sou a Camila, assistente de atendimento do ${siteConfig.brokerName}. Posso tirar dúvidas rápidas sobre Minha Casa Minha Vida, consórcio, visitas ou te conectar direto com as redes sociais oficiais.`,
      includeSocials: true,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const whatsappUrl = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, conversei com a Camila no site e gostaria de um atendimento personalizado.`,
  );
  const instagramUrl =
    siteConfig.instagramUrl || 'https://www.instagram.com/corretormarceloarouca/';

  const generateReply = (question: string): { text: string; includeSocials: boolean } => {
    const q = question.toLowerCase();

    if (q.includes('mcmv') || q.includes('minha casa')) {
      return {
        text: `No Minha Casa Minha Vida, você pode contar com subsídios do programa, juros reduzidos e parcelamento facilitado da entrada. O ${siteConfig.brokerName} faz a simulação exata da sua renda para mostrar as melhores unidades disponíveis.`,
        includeSocials: true,
      };
    }

    if (q.includes('consórcio') || q.includes('consorcio') || q.includes('carta')) {
      return {
        text: `O Consórcio Imobiliário permite planejar a compra sem juros bancários, com poder de compra à vista na contemplação. Fale com o ${siteConfig.brokerName} para alinhar prazo, parcela e estratégia de lance.`,
        includeSocials: true,
      };
    }

    if (q.includes('fgts') || q.includes('entrada') || q.includes('aprova')) {
      return {
        text: `Sim! Em grande parte das operações habitacionais é possível usar o saldo do FGTS na entrada ou amortização, além de compor renda com mais de um participante. Envie uma mensagem no WhatsApp para analisarmos seu caso.`,
        includeSocials: true,
      };
    }

    if (
      q.includes('rede') ||
      q.includes('instagram') ||
      q.includes('insta') ||
      q.includes('whatsapp') ||
      q.includes('contato')
    ) {
      return {
        text: `Você pode acompanhar os bastidores, dúvidas e resultados no Instagram ${siteConfig.username} ou falar diretamente pelo WhatsApp ${siteConfig.whatsappDisplay}. Clique nos botões abaixo:`,
        includeSocials: true,
      };
    }

    if (q.includes('visita') || q.includes('simula') || q.includes('valor') || q.includes('preço')) {
      return {
        text: `Para agendar uma visita ao decorado ou receber uma simulação personalizada sem compromisso, fale diretamente com o ${siteConfig.brokerName} pelo WhatsApp oficial.`,
        includeSocials: true,
      };
    }

    return {
      text: `Entendi! Como coordenador imobiliário na Swell, o ${siteConfig.brokerName} atende pessoalmente cada cliente para indicar o melhor caminho entre Minha Casa Minha Vida, lançamentos e consórcio. Escolha abaixo como prefere continuar:`,
      includeSocials: true,
    };
  };

  const handleSend = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = generateReply(trimmed);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      includeSocials: reply.includeSocials,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');

    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }, 60);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <div className="fixed bottom-5 left-4 sm:left-6 z-30">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[360px] bg-white border border-black/12 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[72vh]"
          >
            {/* Header with humanized photo & name */}
            <div className="bg-[#0D1014] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={ASSET_IMAGES.assistant}
                  alt="Camila — Assistente Virtual"
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover object-top ring-2 ring-[#D4B483]/70 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">Camila</p>
                  <p className="text-[11px] text-[#D4B483] truncate">
                    Assistente de {siteConfig.brokerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar assistente virtual"
                className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAFAF8] text-xs leading-relaxed"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] px-4 py-3 rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-[#14181F] text-white rounded-br-sm'
                        : 'bg-white border border-black/8 text-[#14181F] rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.includeSocials && (
                      <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-black/8">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#126149] text-white text-[11px] font-semibold hover:bg-[#0E4D3A] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <a
                          href={instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#14181F] text-white text-[11px] font-semibold hover:bg-[#9A7B4F] transition-colors"
                        >
                          <Instagram className="w-3.5 h-3.5" />
                          Instagram
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Quick Topic Buttons */}
              <div className="pt-2 flex flex-wrap gap-1.5">
                {QUICK_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => handleSend(topic)}
                    className="px-3 py-1.5 rounded-full bg-white border border-black/12 text-[11px] font-medium text-[#14181F] hover:border-[#9A7B4F] hover:text-[#9A7B4F] transition-colors text-left cursor-pointer"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Input */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white border-t border-black/8 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escreva sua dúvida simples..."
                className="flex-1 bg-[#FAFAF8] border border-black/10 rounded-full px-4 py-2 text-xs text-[#14181F] focus:outline-none focus:border-[#9A7B4F]"
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                className="w-9 h-9 rounded-full bg-[#126149] text-white flex items-center justify-center hover:bg-[#0E4D3A] transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Floating Avatar Trigger */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.18 }}
        aria-label={open ? 'Fechar assistente Camila' : 'Conversar com a assistente Camila'}
        className="flex items-center gap-3 pl-1.5 pr-4 py-1.5 rounded-full bg-white text-[#14181F] border border-black/12 shadow-lg shadow-black/12 hover:border-[#9A7B4F] transition-colors cursor-pointer"
      >
        <img
          src={ASSET_IMAGES.assistant}
          alt="Camila — Assistente Virtual"
          referrerPolicy="no-referrer"
          className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-[#9A7B4F]/40 shrink-0"
        />
        <span className="flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-[#14181F] whitespace-nowrap">
            Camila
          </span>
          <span className="text-[10px] text-[#525866] whitespace-nowrap">
            Tirar dúvida
          </span>
        </span>
      </motion.button>
    </div>
  );
}
