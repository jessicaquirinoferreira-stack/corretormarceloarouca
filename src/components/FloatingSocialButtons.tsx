import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppLink } from '../types/domain';

/**
 * Right-side floating official Instagram & WhatsApp action buttons.
 */
export function FloatingSocialButtons() {
  const { siteConfig } = useApp();

  const whatsappUrl = buildWhatsAppLink(
    siteConfig.whatsapp,
    `Olá ${siteConfig.brokerName}, vim pelo seu site oficial e gostaria de conversar sobre imóveis.`,
  );

  const instagramUrl =
    siteConfig.instagramUrl || 'https://www.instagram.com/corretormarceloarouca/';

  return (
    <div
      aria-label="Atalhos oficiais de redes sociais"
      className="fixed bottom-5 right-4 sm:right-6 z-30 flex flex-col items-end gap-3"
    >
      {/* Official Instagram Button */}
      <motion.a
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Instagram oficial ${siteConfig.username || '@corretormarceloarouca'}`}
        title="Instagram oficial @corretormarceloarouca"
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.18 }}
        className="group relative w-12 h-12 sm:w-13 sm:h-13 rounded-full flex items-center justify-center shadow-lg shadow-black/20 ring-1 ring-white/25 overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
        }}
      >
        {/* Official Instagram glyph */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-6 h-6 text-white"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="4.1" stroke="currentColor" strokeWidth="2" />
          <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" />
        </svg>
      </motion.a>

      {/* Official WhatsApp Button */}
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp oficial ${siteConfig.whatsappDisplay}`}
        title={`Conversar no WhatsApp (${siteConfig.whatsappDisplay})`}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.18 }}
        className="group relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white flex items-center justify-center shadow-lg shadow-[#25D366]/30 ring-1 ring-white/25 transition-colors"
      >
        {/* Official WhatsApp glyph */}
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          className="w-6 h-6"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M16.01 3.2C8.94 3.2 3.2 8.94 3.2 16.01c0 2.26.59 4.46 1.71 6.4L3.09 29l6.77-1.78a12.76 12.76 0 0 0 6.15 1.57h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.01 3.2Zm0 23.43h-.01a10.6 10.6 0 0 1-5.41-1.48l-.39-.23-4.02 1.05 1.07-3.92-.25-.4a10.6 10.6 0 0 1-1.63-5.64c0-5.86 4.77-10.63 10.64-10.63 2.84 0 5.51 1.11 7.52 3.12a10.56 10.56 0 0 1 3.11 7.51c0 5.87-4.77 10.62-10.63 10.62Zm5.83-7.96c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.15 3.09 1.31 3.3.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
        </svg>
      </motion.a>
    </div>
  );
}
