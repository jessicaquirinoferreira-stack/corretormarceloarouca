import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  ASSET_IMAGES,
  DEFAULT_SITE_CONFIG,
  type LandingPage,
  type Lead,
  type LeadFormInput,
  type LeadStatus,
  type Property,
  type SiteConfig,
  type Testimonial,
  slugify,
} from '../types/domain';

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function clampString(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

// --- Site Config ---
export function subscribeSiteConfig(onData: (cfg: SiteConfig) => void): Unsubscribe {
  const ref = doc(db, 'siteConfig', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const raw = snap.data() as Partial<SiteConfig>;
        onData({
          ...DEFAULT_SITE_CONFIG,
          ...raw,
          sectionOrder:
            Array.isArray(raw.sectionOrder) && raw.sectionOrder.length > 0
              ? raw.sectionOrder
              : DEFAULT_SITE_CONFIG.sectionOrder,
          hiddenSections: Array.isArray(raw.hiddenSections) ? raw.hiddenSections : [],
        });
      } else {
        onData(DEFAULT_SITE_CONFIG);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, 'siteConfig/main');
    },
  );
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const path = 'siteConfig/main';
  try {
    const payload = {
      brokerName: clampString(config.brokerName, 100) || DEFAULT_SITE_CONFIG.brokerName,
      brokerTitle: clampString(config.brokerTitle, 120) || DEFAULT_SITE_CONFIG.brokerTitle,
      username: clampString(config.username, 80),
      roleTitle: clampString(config.roleTitle, 140),
      specialty: clampString(config.specialty, 180),
      headline: clampString(config.headline, 180) || DEFAULT_SITE_CONFIG.headline,
      subheadline: clampString(config.subheadline, 360),
      bio: clampString(config.bio, 1600),
      whatsapp: clampString(config.whatsapp, 24) || DEFAULT_SITE_CONFIG.whatsapp,
      whatsappDisplay: clampString(config.whatsappDisplay, 40),
      instagramUrl: clampString(config.instagramUrl, 240),
      creci: clampString(config.creci, 60),
      email: clampString(config.email, 160),
      address: clampString(config.address, 240),
      heroImageUrl: clampString(config.heroImageUrl, 500),
      portraitImageUrl: clampString(config.portraitImageUrl, 500),
      regionImageUrl: clampString(config.regionImageUrl, 500),
      accentColor: clampString(config.accentColor, 20) || '#9A7B4F',
      sectionOrder: config.sectionOrder.slice(0, 14),
      hiddenSections: config.hiddenSections.slice(0, 14),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'siteConfig', 'main'), payload, { merge: false });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Properties ---
export function subscribePublishedProperties(onData: (items: Property[]) => void): Unsubscribe {
  const q = query(collection(db, 'properties'), where('published', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const list: Property[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Property, 'id'>),
      }));
      list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'properties');
    },
  );
}

export function subscribeAllPropertiesAdmin(onData: (items: Property[]) => void): Unsubscribe {
  const q = query(collection(db, 'properties'), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list: Property[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Property, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'properties');
    },
  );
}

export async function getPublishedPropertyBySlug(slug: string): Promise<Property | null> {
  try {
    const q = query(
      collection(db, 'properties'),
      where('published', '==', true),
      where('slug', '==', slug),
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<Property, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `properties?slug=${slug}`);
  }
}

export async function saveProperty(
  input: Omit<Property, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
  existingCreatedAt?: unknown,
): Promise<string> {
  const id = existingId || generateId('prop');
  const path = `properties/${id}`;
  try {
    const safeSlug = slugify(input.slug || input.title) || id;
    const baseData = {
      slug: safeSlug,
      title: clampString(input.title, 160),
      subtitle: clampString(input.subtitle, 240),
      description: clampString(input.description, 6000),
      neighborhood: clampString(input.neighborhood, 120),
      city: clampString(input.city, 120),
      state: clampString(input.state || 'RJ', 40),
      price: Math.max(0, Number(input.price) || 0),
      category: input.category,
      propertyType: input.propertyType,
      status: input.status,
      areaSqm: Math.max(0, Number(input.areaSqm) || 0),
      bedrooms: Math.min(20, Math.max(0, Math.round(Number(input.bedrooms) || 0))),
      suites: Math.min(20, Math.max(0, Math.round(Number(input.suites) || 0))),
      bathrooms: Math.min(20, Math.max(0, Math.round(Number(input.bathrooms) || 0))),
      parkingSpaces: Math.min(20, Math.max(0, Math.round(Number(input.parkingSpaces) || 0))),
      coverImage: clampString(input.coverImage, 600),
      gallery: (input.gallery || []).map((g) => clampString(g, 600)).filter(Boolean).slice(0, 12),
      floorPlans: (input.floorPlans || []).map((f) => clampString(f, 600)).filter(Boolean).slice(0, 6),
      videoUrl: clampString(input.videoUrl, 400),
      features: (input.features || []).map((f) => clampString(f, 120)).filter(Boolean).slice(0, 20),
      featured: Boolean(input.featured),
      published: Boolean(input.published),
      viewsCount: Math.max(0, Math.round(Number(input.viewsCount) || 0)),
      updatedAt: serverTimestamp(),
    };

    if (existingId) {
      await updateDoc(doc(db, 'properties', existingId), baseData);
    } else {
      await setDoc(doc(db, 'properties', id), {
        ...baseData,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProperty(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'properties', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `properties/${id}`);
  }
}

// --- Landing Pages ---
export function subscribeAllLandingPagesAdmin(onData: (items: LandingPage[]) => void): Unsubscribe {
  const q = query(collection(db, 'landingPages'), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LandingPage, 'id'>),
        })),
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'landingPages');
    },
  );
}

export async function getPublishedLandingPageBySlug(slug: string): Promise<LandingPage | null> {
  try {
    const q = query(
      collection(db, 'landingPages'),
      where('published', '==', true),
      where('slug', '==', slug),
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<LandingPage, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `landingPages?slug=${slug}`);
  }
}

export async function saveLandingPage(
  input: Omit<LandingPage, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
  existingCreatedAt?: unknown,
): Promise<string> {
  const id = existingId || generateId('lp');
  const path = `landingPages/${id}`;
  try {
    const safeSlug = slugify(input.slug || input.title) || id;
    const payload = {
      slug: safeSlug,
      title: clampString(input.title, 160),
      subtitle: clampString(input.subtitle, 260),
      template: input.template,
      propertyId: clampString(input.propertyId, 128),
      heroImage: clampString(input.heroImage, 600),
      headline: clampString(input.headline, 200),
      subheadline: clampString(input.subheadline, 500),
      ctaText: clampString(input.ctaText, 80) || 'Falar com Marcelo Arouca',
      benefits: (input.benefits || []).map((b) => clampString(b, 160)).filter(Boolean).slice(0, 8),
      seoTitle: clampString(input.seoTitle, 120),
      seoDescription: clampString(input.seoDescription, 240),
      published: Boolean(input.published),
      visitsCount: Math.max(0, Math.round(Number(input.visitsCount) || 0)),
      updatedAt: serverTimestamp(),
    };

    if (existingId) {
      await updateDoc(doc(db, 'landingPages', existingId), payload);
    } else {
      await setDoc(doc(db, 'landingPages', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteLandingPage(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'landingPages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `landingPages/${id}`);
  }
}

// --- Leads ---
export async function submitPublicLead(
  form: LeadFormInput,
  source: string,
  propertyId?: string,
): Promise<string> {
  const id = generateId('lead');
  const path = `leads/${id}`;
  try {
    const payload = {
      name: clampString(form.name, 120),
      whatsapp: clampString(form.whatsapp, 30),
      email: clampString(form.email, 160),
      interest: form.interest,
      budgetRange: clampString(form.budgetRange, 80),
      message: clampString(form.message, 1200),
      source: clampString(source, 160) || 'site-publico',
      propertyId: clampString(propertyId, 128),
      lgpdConsent: true as const,
      status: 'Novo' as const,
      notes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'leads', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAllLeadsAdmin(onData: (items: Lead[]) => void): Unsubscribe {
  const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Lead, 'id'>),
        })),
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leads');
    },
  );
}

export async function updateLeadAdmin(
  lead: Lead,
  updates: { status: LeadStatus; notes: string },
): Promise<void> {
  const path = `leads/${lead.id}`;
  try {
    await updateDoc(doc(db, 'leads', lead.id), {
      status: updates.status,
      notes: clampString(updates.notes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLeadAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leads/${id}`);
  }
}

// --- Testimonials ---
export function subscribePublishedTestimonials(onData: (items: Testimonial[]) => void): Unsubscribe {
  const q = query(collection(db, 'testimonials'), where('published', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Testimonial, 'id'>),
        })),
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'testimonials');
    },
  );
}

export function subscribeAllTestimonialsAdmin(onData: (items: Testimonial[]) => void): Unsubscribe {
  const q = query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Testimonial, 'id'>),
        })),
      );
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'testimonials');
    },
  );
}

export async function saveTestimonial(
  input: Omit<Testimonial, 'id' | 'createdAt'>,
  existingId?: string,
  existingCreatedAt?: unknown,
): Promise<string> {
  const id = existingId || generateId('test');
  const path = `testimonials/${id}`;
  try {
    const payload = {
      clientName: clampString(input.clientName, 120),
      roleOrContext: clampString(input.roleOrContext, 140),
      propertyCategory: clampString(input.propertyCategory, 80),
      quote: clampString(input.quote, 800),
      published: Boolean(input.published),
    };
    if (existingId) {
      await updateDoc(doc(db, 'testimonials', existingId), payload);
    } else {
      await setDoc(doc(db, 'testimonials', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

// --- Optional Admin Model Templates (only invoked explicitly by Admin) ---
export async function createEditableTemplateShowcase(): Promise<void> {
  const models: Array<Omit<Property, 'id' | 'createdAt' | 'updatedAt'>> = [
    {
      slug: 'modelo-residencial-parque-verde-mcmv',
      title: 'Modelo: Residencial Parque Verde (Editável)',
      subtitle: 'Exemplo editável para Minha Casa Minha Vida com lazer completo',
      description:
        'Empreendimento modelo cadastrado para edição no painel administrativo. Substitua pelo seu empreendimento real Swell/MCMV com valores, metragem, localização e galeria definitivos.',
      neighborhood: 'Jacarepaguá',
      city: 'Rio de Janeiro',
      state: 'RJ',
      price: 265000,
      category: 'MCMV',
      propertyType: 'Apartamento',
      status: 'Lançamento',
      areaSqm: 48,
      bedrooms: 2,
      suites: 0,
      bathrooms: 1,
      parkingSpaces: 1,
      coverImage: ASSET_IMAGES.mcmv,
      gallery: [ASSET_IMAGES.mcmv, ASSET_IMAGES.living],
      floorPlans: [],
      videoUrl: '',
      features: ['Enquadrado no Minha Casa Minha Vida', 'Área de lazer com piscina', 'Varanda', 'Portaria 24h'],
      featured: true,
      published: true,
      viewsCount: 0,
    },
    {
      slug: 'modelo-horizon-vista-lancamento',
      title: 'Modelo: Horizon Vista Residence (Editável)',
      subtitle: 'Exemplo editável para lançamento de 2 e 3 quartos com suíte',
      description:
        'Modelo editável de lançamento residencial. Personalize no painel administrativo com a ficha técnica oficial, fotos da construtora, tabela de lançamento e condições de financiamento ou consórcio.',
      neighborhood: 'Barra Olímpica',
      city: 'Rio de Janeiro',
      state: 'RJ',
      price: 540000,
      category: 'Lançamento',
      propertyType: 'Apartamento',
      status: 'Em Obras',
      areaSqm: 74,
      bedrooms: 2,
      suites: 1,
      bathrooms: 2,
      parkingSpaces: 1,
      coverImage: ASSET_IMAGES.living,
      gallery: [ASSET_IMAGES.living, ASSET_IMAGES.terrace],
      floorPlans: [],
      videoUrl: '',
      features: ['Suíte master', 'Varanda gourmet', 'Possibilidade de consórcio', 'Academia equipada'],
      featured: true,
      published: true,
      viewsCount: 0,
    },
    {
      slug: 'modelo-terrace-garden-consorcio',
      title: 'Modelo: Terrace Garden Consórcio (Editável)',
      subtitle: 'Exemplo editável para aquisição planejada via consórcio imobiliário',
      description:
        'Modelo editável para oportunidades com compra planejada via carta de crédito de consórcio imobiliário sem juros bancários. Atualize com dados reais pelo painel.',
      neighborhood: 'Recreio dos Bandeirantes',
      city: 'Rio de Janeiro',
      state: 'RJ',
      price: 680000,
      category: 'Consórcio',
      propertyType: 'Apartamento',
      status: 'Pronto para Morar',
      areaSqm: 92,
      bedrooms: 3,
      suites: 1,
      bathrooms: 2,
      parkingSpaces: 2,
      coverImage: ASSET_IMAGES.terrace,
      gallery: [ASSET_IMAGES.terrace, ASSET_IMAGES.hero],
      floorPlans: [],
      videoUrl: '',
      features: ['Carta de crédito contemplável', 'Varanda ampla', '2 vagas de garagem', 'Lazer completo'],
      featured: true,
      published: true,
      viewsCount: 0,
    },
  ];

  for (const item of models) {
    await saveProperty(item);
  }
}
