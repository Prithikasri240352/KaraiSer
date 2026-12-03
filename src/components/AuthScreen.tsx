import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { KaraiSerLogo } from './KaraiSerLogo';
import { EASE_EXPO_OUT } from './MotionPrimitives';

type AuthMode = 'login' | 'signup' | 'forgot';

const MODE_TABS: { id: AuthMode; label: string }[] = [
  { id: 'login',  label: 'Sign In' },
  { id: 'signup', label: 'Sign Up' },
  { id: 'forgot', label: 'Forgot'  },
];

export const AuthScreen: React.FC = () => {
  const { rememberedEmail, login, signup, requestPasswordReset, completePasswordReset } = useAuth();
  const prefersReduced = useReducedMotion();

  const [mode, setMode]                     = useState<AuthMode>('login');
  const [identifier, setIdentifier]         = useState(rememberedEmail || 'operator@karaiser.in');
  const [password, setPassword]             = useState('');
  const [fullName, setFullName]             = useState('');
  const [role, setRole]                     = useState('District Operations Officer');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe]         = useState(true);
  const [showPassword, setShowPassword]     = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resetEmail, setResetEmail]         = useState(rememberedEmail || 'operator@karaiser.in');
  const [resetCodeSent, setResetCodeSent]   = useState<string | null>(null);
  const [enteredResetCode, setEnteredResetCode] = useState('');
  const [newPassword, setNewPassword]       = useState('');

  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState<string | null>(null);
  const [successMsg, setSuccessMsg]         = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccessMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login({ identifier, password, rememberMe });
      if (!res.ok) setError(res.error ?? 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoSignIn = async () => {
    setIdentifier('operator@karaiser.in');
    setPassword('karaiser2026');
    setError(null);
    setLoading(true);
    try {
      await login({ identifier: 'operator@karaiser.in', password: 'karaiser2026', rememberMe });
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      const res = await signup({ fullName, email: identifier, role, password, rememberMe });
      if (!res.ok) setError(res.error ?? 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const res = requestPasswordReset(resetEmail);
    if (!res.ok) { setError(res.error ?? 'Could not locate operator account.'); return; }
    setResetCodeSent(res.code ?? null);
    setSuccessMsg(`Recovery code for ${res.email}: ${res.code} — enter below.`);
  };

  const handleCompleteReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = completePasswordReset({ identifier: resetEmail, code: enteredResetCode, newPassword });
    if (!res.ok) { setError(res.error ?? 'Password reset failed.'); return; }
    setResetCodeSent(null);
    setEnteredResetCode('');
    setNewPassword('');
    setMode('login');
    setIdentifier(resetEmail);
    setPassword('');
    setSuccessMsg('Password updated. Sign in with your new credentials.');
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white relative overflow-hidden flex flex-col">

      {/* ── Flood Rescue Image — left atmospheric panel ── */}
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.1, ease: EASE_EXPO_OUT }}
        className="pointer-events-none select-none absolute inset-0 z-0"
        aria-hidden="true"
      >
        {/* Full-bleed base layer — dark overlay */}
        <div className="absolute inset-0 bg-[#0d0d0d]/70 z-10" />

        {/* The flood rescue image — covers left 65% of screen */}
        <div className="absolute inset-y-0 left-0 w-full lg:w-[65%] overflow-hidden z-0">
          <img
            src="/assets/flood-rescue.jpg"
            alt=""
            className="w-full h-full object-cover object-center ks-float-slow"
            style={{
              opacity: 0.28,
              filter: 'grayscale(20%) contrast(1.1) brightness(0.85)',
              maskImage: 'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 55%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 55%, transparent 100%)',
            }}
          />
          {/* Orange tint overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, rgba(249,115,22,0.08) 0%, transparent 60%)',
            }}
          />
        </div>

        {/* Grid texture */}
        <div className="absolute inset-0 ks-arch-grid z-5 opacity-40" />

        {/* Orange ambient glow top-left */}
        <div
          className="absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full z-5 ks-ambient-drift"
          style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.07) 0%, transparent 70%)' }}
        />
      </motion.div>

      {/* ── Zonar-style geometric orange corner accent ── */}
      <div
        className="pointer-events-none absolute top-0 right-0 w-24 h-24 z-20 hidden lg:block"
        aria-hidden="true"
        style={{ background: 'linear-gradient(225deg, #f97316 0%, #ea580c 100%)', clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }}
      />

      {/* ── Ghost counter — Zonar 01/04 motif ── */}
      <div
        className="pointer-events-none absolute bottom-6 left-6 z-10 hidden lg:block select-none"
        aria-hidden="true"
      >
        <span className="font-display font-black text-[8rem] leading-none tracking-tight"
          style={{ color: 'rgba(249,115,22,0.05)' }}>01</span>
      </div>

      {/* ── Top Navigation Bar ── */}
      <motion.header
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_EXPO_OUT }}
        className="relative z-30 h-16 px-5 sm:px-10 border-b border-white/[0.06] bg-[#0d0d0d]/80 backdrop-blur-md flex items-center justify-between"
      >
        <KaraiSerLogo subtitle="Chennai District" />

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="hidden md:flex items-center gap-5 font-mono text-[11px] tracking-[0.14em] text-[#525252]">
            <span>13.0827° N</span>
            <span className="text-[#f97316]">·</span>
            <span>80.2707° E</span>
            <span className="h-3 w-px bg-white/10" />
            <span className="text-[#a3a3a3] uppercase tracking-[0.18em]">Flood Command</span>
          </div>
          {/* Zonar-style labeled badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 border border-[#f97316]/40 bg-[#f97316]/8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#f97316] animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#f97316]">Operator Portal</span>
          </div>
        </div>
      </motion.header>

      {/* ── Main Split Layout ── */}
      <main className="relative z-20 flex-1 max-w-[1360px] w-full mx-auto px-5 sm:px-10 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">

        {/* ── LEFT: Editorial Hero Panel ── */}
        <motion.section
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: EASE_EXPO_OUT }}
          className="lg:col-span-6 space-y-8"
        >
          {/* Zonar-style section counter */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-[#f97316] text-sm font-semibold tracking-[0.1em]">01</span>
            <span className="text-[#525252] font-mono text-sm">/</span>
            <span className="font-mono text-[#525252] text-sm tracking-[0.1em]">05</span>
            <span className="ml-2 h-px flex-1 max-w-[80px]" style={{ background: 'linear-gradient(to right, #f97316, transparent)' }} />
          </div>

          {/* Large editorial headline — portfolio slide style */}
          <div className="space-y-3">
            <div className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#a3a3a3]">
              Chennai District · Adaptive Relocation Architecture
            </div>
            <h1 className="font-display font-black text-5xl sm:text-6xl xl:text-[72px] leading-[0.95] tracking-tight uppercase text-white">
              KARAI
              <span className="block text-[#f97316]">SER</span>
            </h1>
            <div className="font-display font-bold text-xl sm:text-2xl uppercase tracking-[0.06em] text-[#a3a3a3]">
              Flood Intelligence
              <span className="text-white"> System</span>
            </div>
          </div>

          <p className="text-sm text-[#737373] leading-relaxed max-w-md">
            Structured Red Zone identification, scientific shelter carrying capacity,
            incremental D* Lite evacuation routing, and offline cryptographic pass
            verification across Chennai District.
          </p>

          {/* White card — portfolio slide white section style */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: EASE_EXPO_OUT }}
            className="bg-white p-5 sm:p-6 relative overflow-hidden"
            style={{ borderRadius: '2px' }}
          >
            {/* Orange corner accent — portfolio slide motif */}
            <div
              className="absolute top-0 right-0 w-12 h-12"
              style={{ background: '#f97316', clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }}
              aria-hidden="true"
            />

            <div className="flex items-center justify-between mb-5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#525252]">
                System Architecture
              </div>
              <div className="font-mono text-[11px] text-[#a3a3a3]">01 — 03</div>
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="hidden sm:block absolute top-4 left-[14%] right-[14%] h-px bg-black/10" aria-hidden="true" />

              {[
                { n: '01', title: 'Red Zone Matrix', desc: '7-factor flood hazard & priority scoring engine.' },
                { n: '02', title: 'Safe Capacity',   desc: 'A* / D* Lite routing & zero-overcapacity MCMF.' },
                { n: '03', title: 'Offline QR Pass', desc: 'Ed25519 pass signing & duplicate-safe sync.' },
              ].map((item) => (
                <div key={item.n} className="relative group">
                  <div className="w-8 h-8 bg-[#0d0d0d] text-white font-mono text-xs font-bold flex items-center justify-center relative z-10 transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#f97316]"
                    style={{ borderRadius: '2px' }}>
                    {item.n}
                  </div>
                  <div className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#0d0d0d] mt-2.5">
                    {item.title}
                  </div>
                  <p className="text-xs text-[#737373] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Zonar-style stats row */}
          <div className="flex items-center gap-6 pt-2">
            {[
              { val: '8+', label: 'Districts' },
              { val: '500+', label: 'Habitations' },
              { val: '24/7', label: 'Monitoring' },
            ].map((s) => (
              <div key={s.label} className="ks-orange-bar">
                <div className="font-display font-black text-2xl text-white leading-none">{s.val}</div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#525252] mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── RIGHT: Auth Glass Card ── */}
        <section className="lg:col-span-6 flex justify-center lg:justify-end">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE_EXPO_OUT }}
            className="w-full max-w-[460px] relative"
            style={{
              background: 'rgba(14,14,14,0.92)',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              border: '1px solid rgba(249,115,22,0.22)',
              borderRadius: '2px',
              boxShadow: '0 32px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.03)',
            }}
          >
            {/* Orange top-border accent line */}
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#f97316] via-[#fb923c] to-transparent" />

            <div className="p-6 sm:p-8">
              {/* Card header */}
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#f97316] mb-1">
                    {mode === 'login' ? '01 · Sign In' : mode === 'signup' ? '02 · Register' : '03 · Recovery'}
                  </div>
                  <h2 className="font-display font-black text-2xl uppercase tracking-tight text-white">
                    {mode === 'login' ? 'Operator Login' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
                  </h2>
                </div>
                <KaraiSerLogo compact size="md" className={loading ? 'animate-pulse' : ''} />
              </div>

              {/* Mode switcher — Zonar segmented style */}
              <div className="grid grid-cols-3 border border-white/[0.08] bg-black/60 p-1 mb-6"
                style={{ borderRadius: '2px' }}>
                {MODE_TABS.map((tab) => {
                  const isActive = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchMode(tab.id)}
                      className={`relative py-2 font-display font-bold text-xs tracking-[0.1em] uppercase transition-colors ${
                        isActive ? 'text-white' : 'text-[#525252] hover:text-[#a3a3a3]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                          className="absolute inset-0 bg-[#f97316]"
                          style={{ borderRadius: '1px' }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Alerts */}
              <AnimatePresence mode="sync">
                {error && (
                  <motion.div
                    key="auth-error"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: EASE_EXPO_OUT }}
                    className="mb-4 p-3 border border-red-500/30 bg-red-950/40 text-xs text-red-300"
                    style={{ borderRadius: '2px' }}
                  >
                    {error}
                  </motion.div>
                )}
                {successMsg && (
                  <motion.div
                    key="auth-success"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: EASE_EXPO_OUT }}
                    className="mb-4 p-3 border border-emerald-500/30 bg-emerald-950/40 text-xs text-emerald-300 flex items-start gap-2"
                    style={{ borderRadius: '2px' }}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── FORMS ── */}
              <AnimatePresence mode="wait" initial={false}>

                {/* LOGIN */}
                {mode === 'login' && (
                  <motion.form
                    key="form-login"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                    onSubmit={handleLoginSubmit}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1.5">
                        Email or Username
                      </label>
                      <div className="relative ks-field-group">
                        <Mail className="w-4 h-4 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text" required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="operator@karaiser.in"
                          className="ks-input w-full pl-9 pr-3 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                          Password
                        </label>
                        <button type="button" onClick={() => switchMode('forgot')}
                          className="font-mono text-[10px] text-[#f97316] hover:text-[#fb923c] uppercase tracking-[0.1em] transition-colors">
                          Forgot?
                        </button>
                      </div>
                      <div className="relative ks-field-group">
                        <Lock className="w-4 h-4 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type={showPassword ? 'text' : 'password'} required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter password"
                          className="ks-input w-full pl-9 pr-10 py-2.5 text-sm"
                        />
                        <button type="button" onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#525252] hover:text-[#f97316] transition-colors">
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-[#737373] cursor-pointer select-none">
                      <input type="checkbox" checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-3.5 h-3.5 accent-[#f97316] rounded-none" />
                      Remember me on this workstation
                    </label>

                    <button type="submit" disabled={loading}
                      className="group ks-btn-primary w-full py-3 px-4 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                      {loading ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Authenticating...</span>
                        </>
                      ) : (
                        <>
                          <span>Sign In</span>
                          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                    {/* Demo login section */}
                    <div className="pt-4 border-t border-white/[0.06] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#525252]">
                          Demo: <span className="text-[#f97316]">operator@karaiser.in</span>
                          {' / '}
                          <span className="text-[#f97316]">karaiser2026</span>
                        </span>
                        <button type="button" onClick={handleQuickDemoSignIn} disabled={loading}
                          className="ks-btn-orange-outline px-3 py-1 text-[10px] flex items-center gap-1 disabled:opacity-50">
                          <Zap className="w-3 h-3" />
                          <span>Demo</span>
                        </button>
                      </div>
                      <p className="font-mono text-[11px] text-[#525252] text-center">
                        New operator?{' '}
                        <button type="button" onClick={() => switchMode('signup')}
                          className="text-[#f97316] hover:text-[#fb923c] font-semibold transition-colors">
                          Create an account
                        </button>
                      </p>
                    </div>
                  </motion.form>
                )}

                {/* SIGNUP */}
                {mode === 'signup' && (
                  <motion.form
                    key="form-signup"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                    onSubmit={handleSignupSubmit}
                    className="space-y-3.5"
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1">
                          Full Name
                        </label>
                        <div className="relative ks-field-group">
                          <User className="w-3.5 h-3.5 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                          <input type="text" required value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Priya Venkatesh"
                            className="ks-input w-full pl-8 pr-3 py-2 text-xs" />
                        </div>
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1">
                          Role
                        </label>
                        <div className="relative ks-field-group">
                          <ShieldCheck className="w-3.5 h-3.5 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                          <input type="text" value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="Shelter Officer"
                            className="ks-input w-full pl-8 pr-3 py-2 text-xs" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1">
                        Work Email
                      </label>
                      <div className="relative ks-field-group">
                        <Mail className="w-3.5 h-3.5 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                        <input type="email" required value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="name@karaiser.in"
                          className="ks-input w-full pl-8 pr-3 py-2 text-xs" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1">
                          Password
                        </label>
                        <div className="relative ks-field-group">
                          <Lock className="w-3.5 h-3.5 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                          <input type={showPassword ? 'text' : 'password'} required minLength={6}
                            value={password} onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min 6 chars"
                            className="ks-input w-full pl-8 pr-8 py-2 text-xs" />
                          <button type="button" onClick={() => setShowPassword((v) => !v)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#f97316] transition-colors">
                            {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1">
                          Confirm
                        </label>
                        <div className="relative ks-field-group">
                          <Lock className="w-3.5 h-3.5 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                          <input type={showConfirmPassword ? 'text' : 'password'} required minLength={6}
                            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repeat"
                            className="ks-input w-full pl-8 pr-8 py-2 text-xs" />
                          <button type="button" onClick={() => setShowConfirmPassword((v) => !v)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#f97316] transition-colors">
                            {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs text-[#737373] cursor-pointer">
                      <input type="checkbox" checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-3.5 h-3.5 accent-[#f97316]" />
                      Keep me signed in on this device
                    </label>

                    <button type="submit" disabled={loading}
                      className="group ks-btn-primary w-full py-3 px-4 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                      {loading ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Creating Account...</span>
                        </>
                      ) : (
                        <>
                          <span>Register &amp; Enter</span>
                          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                    <p className="font-mono text-[11px] text-[#525252] text-center pt-2">
                      Already registered?{' '}
                      <button type="button" onClick={() => switchMode('login')}
                        className="text-[#f97316] hover:text-[#fb923c] font-semibold transition-colors">
                        Sign in
                      </button>
                    </p>
                  </motion.form>
                )}

                {/* FORGOT */}
                {mode === 'forgot' && (
                  <motion.div
                    key="form-forgot"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                    className="space-y-4"
                  >
                    {!resetCodeSent ? (
                      <form onSubmit={handleRequestReset} className="space-y-4">
                        <p className="font-mono text-xs text-[#737373]">
                          Enter your registered operator email to generate a local recovery code.
                        </p>
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1.5">
                            Registered Email
                          </label>
                          <div className="relative ks-field-group">
                            <Mail className="w-4 h-4 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                            <input type="email" required value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              placeholder="operator@karaiser.in"
                              className="ks-input w-full pl-9 pr-3 py-2.5 text-sm" />
                          </div>
                        </div>
                        <button type="submit"
                          className="ks-btn-primary w-full py-3 px-4 text-sm flex items-center justify-center gap-2">
                          <span>Generate Recovery Code</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleCompleteReset} className="space-y-4">
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1.5">
                            Recovery Code
                          </label>
                          <input type="text" required value={enteredResetCode}
                            onChange={(e) => setEnteredResetCode(e.target.value)}
                            placeholder="Enter code"
                            className="ks-input w-full px-3 py-2.5 text-sm font-mono tracking-widest" />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373] mb-1.5">
                            New Password
                          </label>
                          <div className="relative ks-field-group">
                            <Lock className="w-4 h-4 ks-field-icon absolute left-3 top-1/2 -translate-y-1/2" />
                            <input type="password" required minLength={6}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Min 6 chars"
                              className="ks-input w-full pl-9 pr-3 py-2.5 text-sm" />
                          </div>
                        </div>
                        <button type="submit"
                          className="ks-btn-primary w-full py-3 px-4 text-sm flex items-center justify-center gap-2">
                          <span>Reset Password</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </form>
                    )}

                    <p className="font-mono text-[11px] text-[#525252] text-center">
                      <button type="button" onClick={() => switchMode('login')}
                        className="text-[#f97316] hover:text-[#fb923c] font-semibold transition-colors">
                        ← Back to Sign In
                      </button>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </section>
      </main>

      {/* ── Footer bar — Zonar bottom strip ── */}
      <footer className="relative z-20 h-10 px-5 sm:px-10 border-t border-white/[0.05] bg-black/50 flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#2a2a2a]">
          KaraiSer © 2026
        </span>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#2a2a2a]">
            Chennai Flood Command
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#f97316] animate-pulse" />
        </div>
      </footer>
    </div>
  );
};
