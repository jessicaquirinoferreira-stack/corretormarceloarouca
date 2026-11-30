import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from '../components/BrandLogo';

export function AdminLoginPage() {
  const {
    user,
    authReady,
    isAdmin,
    siteConfig,
    signInWithEmail,
    signOutUser,
  } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (authReady && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authReady, user, isAdmin, navigate]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('unauthorized-admin-email')) {
        setErrorMsg('Acesso restrito. Somente o usuário administrativo autorizado pode acessar o painel.');
      } else if (msg.includes('operation-not-allowed')) {
        setErrorMsg('O provedor E-mail/Senha precisa estar ativado no Firebase Authentication.');
      } else if (msg.includes('too-many-requests')) {
        setErrorMsg('Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.');
      } else {
        setErrorMsg('E-mail ou senha inválidos. Verifique suas credenciais e tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0D1014] text-white flex items-center justify-center">
        <p className="text-sm text-white/60">Verificando sessão...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1014] text-white flex flex-col justify-between p-6 sm:p-10">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-white/65 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para {siteConfig.brokerName}
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto bg-[#14181F] rounded-3xl border border-white/12 p-8 sm:p-10 space-y-6 my-10">
        <div className="space-y-3 border-b border-white/10 pb-5">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#D4B483]">
            Área Administrativa Interna
          </p>
          <BrandLogo variant="light" brokerName={siteConfig.brokerName} size="md" />
          <p className="text-xs text-white/60">
            Gestão de empreendimentos, landing pages, leads e identidade do site.
          </p>
        </div>

        {user && !isAdmin && (
          <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-400/30 text-xs text-amber-100 flex items-center justify-between gap-3">
            <span className="leading-relaxed">
              Sessão ativa (<span className="font-mono">{user.email}</span>) não autorizada para o painel.
            </span>
            <button
              type="button"
              onClick={signOutUser}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 text-[11px] font-medium hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              Sair
            </button>
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label className="block text-xs text-white/75 mb-1.5" htmlFor="admin-email">
              Login administrativo
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@x.com"
              className="w-full rounded-xl bg-white/6 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#D4B483]"
            />
          </div>

          <div>
            <label className="block text-xs text-white/75 mb-1.5" htmlFor="admin-pass">
              Senha
            </label>
            <div className="relative">
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-white/6 border border-white/15 pl-3.5 pr-11 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#D4B483]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs rounded-xl text-red-300 bg-red-950/50 border border-red-400/30 p-3 leading-relaxed">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#126149] text-white text-sm font-semibold hover:bg-[#0E4D3A] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Autenticando...' : 'Entrar no painel'}
          </button>
        </form>
      </div>

      <div className="max-w-md w-full mx-auto text-center text-[11px] text-white/40">
        Ambiente protegido por Firebase Authentication &amp; Cloud Firestore
      </div>
    </div>
  );
}
