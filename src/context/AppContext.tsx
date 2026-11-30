import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  subscribePublishedProperties,
  subscribePublishedTestimonials,
  subscribeSiteConfig,
} from '../lib/firestoreService';
import {
  DEFAULT_SITE_CONFIG,
  type Property,
  type SiteConfig,
  type Testimonial,
} from '../types/domain';

export const AUTHORIZED_ADMIN_EMAIL = 'admin@x.com';

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  mustChangePassword: boolean;
  siteConfig: SiteConfig;
  properties: Property[];
  testimonials: Testimonial[];
  loadingContent: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  completePasswordUpdate: (newPassword: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function isAuthorizedAdminUser(nextUser: User | null): boolean {
  if (!nextUser) return false;
  const emailMatches = nextUser.email?.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL;
  const hasPasswordProvider = nextUser.providerData.some(
    (provider) => provider.providerId === 'password',
  );
  return emailMatches && hasPasswordProvider;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [properties, setProperties] = useState<Property[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loadingContent, setLoadingContent] = useState(true);

  useEffect(() => {
    const unsubConfig = subscribeSiteConfig((cfg) => {
      setSiteConfig(cfg);
    });
    const unsubProps = subscribePublishedProperties((items) => {
      setProperties(items);
      setLoadingContent(false);
    });
    const unsubTests = subscribePublishedTestimonials((items) => {
      setTestimonials(items);
    });

    return () => {
      unsubConfig();
      unsubProps();
      unsubTests();
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setIsAdmin(isAuthorizedAdminUser(nextUser));
      setAuthReady(true);
    });

    return () => unsub();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail !== AUTHORIZED_ADMIN_EMAIL) {
      throw new Error('unauthorized-admin-email');
    }
    if (auth.currentUser && !isAuthorizedAdminUser(auth.currentUser)) {
      await signOut(auth);
    }
    await signInWithEmailAndPassword(auth, cleanEmail, password);
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  const completePasswordUpdate = async (newPassword: string) => {
    if (!auth.currentUser) throw new Error('Usuário não autenticado.');
    await updatePassword(auth.currentUser, newPassword);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        mustChangePassword: false,
        siteConfig,
        properties,
        testimonials,
        loadingContent,
        signInWithEmail,
        signOutUser,
        completePasswordUpdate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAF8] text-[#14181F] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-black/10 p-8">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
              Aviso do Sistema
            </p>
            <h1 className="font-display text-3xl font-semibold mb-3">
              Não foi possível concluir esta ação
            </h1>
            <p className="text-sm text-[#525866] leading-relaxed mb-6">
              Ocorreu uma falha de permissão ou conexão com o banco de dados. Recarregue a página ou
              verifique sua sessão administrativa.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#14181F] text-white text-sm font-medium hover:bg-black transition-colors"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
