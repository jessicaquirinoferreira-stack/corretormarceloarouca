# WEB_DESIGNER_SKILLS.md — Padrão Editorial Internacional & Arquitetura Visual

## 1. Filosofia e Referências Internacionais (EUA & Europa)
Este projeto foi arquitetado segundo o padrão **WEB DESIGNER AI PRO**, combinando referências de imobiliárias americanas e internacionais líderes de mercado com estúdios de design premiados:

- **Compass & Sotheby's International Realty**: Restraint de galeria, alto contraste arquitetônico, tipografia editorial de prestígio, fotografia em tela cheia com profundidade por parallax.
- **SERHANT. & The Agency RE**: Branding pessoal forte, conexão direta com redes sociais oficiais, jornada emocional orientada à conversa consultiva.
- **Awwwards SOTD / Locomotive / Studio Freight**: Abertura cinematográfica livre de 6 segundos com desenho vetorial arquitetônico e caligrafia progressiva do nome.

## 2. Tipografia, Formas & Sistema Cromático (60-30-10)
- **Display Editorial**: `Cormorant Garamond` (500, 600, 700, itálico 500).
- **Corpo e Navegação**: `Plus Jakarta Sans` (400, 500, 600, 700).
- **Métricas & Tabelas**: `JetBrains Mono` com `tabular-nums`.
- **Botões e Controles Interativos**: Botões arredondados (`rounded-full`) com retorno tátil magnético (`MagneticWrap`) e resposta ≤ 200ms.
- **Cartões e Superfícies**: Cantos arquitetônicos suaves (`rounded-2xl` / `rounded-3xl`) com bordas hairline (`1px`) sem aninhamento excessivo.
- **Logo Exclusiva (`BrandLogo`)**: Monograma vetorial SVG (`M + A` sob cobertura arquitetônica em bronze `#9A7B4F` / `#D4B483`) com fundo 100% transparente e legibilidade garantida em superfícies claras e escuras.

## 3. Bibliotecas & Efeitos Implementados (`Motion` + React Bits + Magic UI + Aceternity UI)
- **`CinematicIntro` (6 segundos)**: Traçado arquitetônico realista de residência contemporânea desenhado diretamente no espaço aberto (sem caixas, quadrados ou círculos) + escrita progressiva do nome `Marcelo Arouca` com fade cinematográfico e opção de rever a introdução.
- **`SpotlightCard` (Aceternity UI / React Bits)**: Iluminação radial dinâmica acompanhando o cursor do mouse.
- **`BorderBeamCard` (Magic UI)**: Feixe luminoso contínuo percorrendo o perímetro do buscador de imóveis.
- **`MagneticWrap` (React Bits / Aceternity UI)**: Atração magnética suave baseada em física de mola (`useSpring`) nos botões principais.
- **`SplitRevealText` & `BlurTextReveal` (React Bits / Magic UI)**: Revelação palavra por palavra com desfoque para nitidez e curva `cubic-bezier(0.16, 1, 0.3, 1)`.
- **`ScrollProgressBar` & `SubtleParallax` (Motion)**: Barra superior contínua de leitura e parallax multi-camada em GPU.
- **`EditorialMarquee` (Magic UI)**: Faixa editorial contínua com posicionamento e especialidades.
- **`FloatingSocialButtons` & `VirtualAssistantWidget`**: Botões oficiais flutuantes de Instagram e WhatsApp à direita e assistente virtual humanizada (**Camila**) à esquerda com dúvidas rápidas e redirecionamento social.
