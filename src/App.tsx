import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Building2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  RotateCcw,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { AuthScreen } from './components/AuthScreen';
import { BrandedLoader } from './components/BrandedLoader';
import { KaraiSerLogo } from './components/KaraiSerLogo';
import { AnimatedCounter, EASE_EXPO_OUT, SectionTransition } from './components/MotionPrimitives';
import { AazhisentraProvider, useAazhisentra } from './context/AazhisentraContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DEMO_DATA_DISCLAIMER } from './data/chennaiData';
import { CommandCentre } from './sections/CommandCentre';
import { EmergencyOperations } from './sections/EmergencyOperations';
import { HazardIntelligence } from './sections/HazardIntelligence';
import { RelocationAssessment } from './sections/RelocationAssessment';
import { ShelterEvacuation } from './sections/ShelterEvacuation';
import { NavSection } from './types/aazhisentra';

/* ─────────────────────────────────────────────────────────────
   NAV ITEMS — unchanged (only visual styling updated below)
───────────────────────────────────────────────────────────── */
const NAV_ITEMS: {
  id: NavSection;
  index: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'command-centre',       index: '01', label: 'Command Centre',       subtitle: 'District Overview & GIS',    icon: Activity      },
  { id: 'hazard-intelligence',  index: '02', label: 'Hazard Intelligence',  subtitle: 'Red Zone Scoring',           icon: AlertOctagon  },
  { id: 'relocation-assessment',index: '03', label: 'Relocation Assessment',subtitle: 'Vulnerability & Priority',   icon: Users         },
  { id: 'shelter-evacuation',   index: '04', label: 'Shelter & Evacuation', subtitle: 'Capacity, A*/D* & MCMF',    icon: Building2     },
  { id: 'emergency-operations', index: '05', label: 'Emergency Operations', subtitle: 'Offline QR & Reports',      icon: Radio         },
];

/* ─────────────────────────────────────────────────────────────
   DASHBOARD SHELL
   PPT design: black sidebar (#111111), orange active indicator,
   Zonar-style numbered nav, white headings, orange accents
───────────────────────────────────────────────────────────── */
const DashboardShell: React.FC = () => {
  const { activeSection, setActiveSection, habitations, resetAllDemoData } = useAazhisentra();
  const { session, logout } = useAuth();
  const [mobileMenuOpen,   setMobileMenuOpen]   = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const activeNav    = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];
  const redZoneCount = habitations.filter((h) => h.isRedZone).length;

  const handleNavClick = (id: NavSection) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-[#e5e5e5] flex relative overflow-x-clip ks-arch-grid">

      {/* Orange ambient top glow */}
      <div
        className="pointer-events-none fixed top-0 left-0 w-full h-[1px] z-50 opacity-60"
        style={{ background: 'linear-gradient(to right, #f97316, transparent 50%)' }}
        aria-hidden="true"
      />

      {/* Mobile backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── SIDEBAR — PPT black + orange Zonar rail ── */}
      <aside
        className={`no-print fixed lg:static inset-y-0 left-0 z-50 shrink-0 bg-[#111111] text-[#e5e5e5] flex flex-col transition-[width,transform] duration-250 ease-out lg:translate-x-0 shadow-[1px_0_0_rgba(249,115,22,0.15),4px_0_24px_rgba(0,0,0,0.6)] border-r border-white/[0.04] ${
          sidebarCollapsed ? 'lg:w-[72px] w-64' : 'w-64'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Sidebar header */}
        <div
          className={`h-16 bg-[#0d0d0d] border-b border-white/[0.05] flex items-center shrink-0 ${
            sidebarCollapsed ? 'lg:justify-center px-3 justify-between' : 'justify-between px-4'
          }`}
        >
          <KaraiSerLogo compact={sidebarCollapsed} size="sm" subtitle={sidebarCollapsed ? undefined : 'Flood Intelligence'} />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 text-[#525252] hover:text-[#f97316] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav items */}
        <nav
          className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto overflow-x-hidden"
          aria-label="Primary Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon     = item.icon;
            const isActive = item.id === activeSection;
            return (
              <button
                key={item.id}
                type="button"
                title={sidebarCollapsed ? `${item.index} ${item.label}` : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`group relative w-full text-left py-3 flex items-center transition-all duration-150 ${
                  sidebarCollapsed ? 'lg:justify-center lg:px-2 px-3 gap-3' : 'px-3 gap-3'
                } ${
                  isActive
                    ? 'text-white'
                    : 'text-[#525252] hover:text-[#a3a3a3] hover:bg-white/[0.03]'
                }`}
                style={{ borderRadius: '2px' }}
              >
                {/* Active bg + left orange bar */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-step"
                    transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                    className="absolute inset-0 bg-[#f97316]/10 border border-[#f97316]/20"
                    style={{ borderRadius: '2px' }}
                    aria-hidden="true"
                  />
                )}
                {/* Orange left indicator bar */}
                {isActive && (
                  <div
                    className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#f97316]"
                    style={{ borderRadius: '0 2px 2px 0' }}
                    aria-hidden="true"
                  />
                )}

                {/* Index number — Zonar motif */}
                {!sidebarCollapsed && (
                  <span
                    className={`relative z-10 font-mono text-[11px] font-semibold tabular-nums w-6 shrink-0 ${
                      isActive ? 'text-[#f97316]' : 'text-[#333333]'
                    }`}
                  >
                    {item.index}
                  </span>
                )}

                <Icon
                  className={`relative z-10 w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110 ${
                    isActive ? 'text-[#f97316]' : 'text-[#404040]'
                  }`}
                />

                {!sidebarCollapsed && (
                  <div className="relative z-10 min-w-0">
                    <div className={`text-xs font-semibold truncate font-display uppercase tracking-[0.04em] ${
                      isActive ? 'text-white' : ''
                    }`}>
                      {item.label}
                    </div>
                    <div className={`text-[11px] truncate font-mono ${
                      isActive ? 'text-[#f97316]/70' : 'text-[#404040]'
                    }`}>
                      {item.subtitle}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="p-3 border-t border-white/[0.05] bg-[#0d0d0d] space-y-3 text-xs">
          {!sidebarCollapsed && (
            <div className="space-y-1.5 px-1">
              <div className="flex items-center justify-between text-[#404040]">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Study Area</span>
                <span className="text-[#a3a3a3] font-semibold text-[11px]">Chennai District</span>
              </div>
              <div className="flex items-center justify-between text-[#404040]">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Red Zones</span>
                <span className={`font-mono tabular-nums font-bold text-[11px] ${
                  redZoneCount > 0 ? 'text-[#f97316]' : 'text-emerald-500'
                }`}>
                  <AnimatedCounter value={redZoneCount} /> / {habitations.length}
                </span>
              </div>
            </div>
          )}

          {/* Orange divider line */}
          {!sidebarCollapsed && (
            <div className="h-px" style={{ background: 'linear-gradient(to right, #f97316, transparent)' }} />
          )}

          {session && (
            <div className={`flex items-center gap-2 ${
              sidebarCollapsed ? 'lg:justify-center justify-between' : 'justify-between'
            }`}>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{session.fullName}</div>
                  <div className="font-mono text-[10px] text-[#525252] truncate uppercase tracking-[0.08em]">{session.role}</div>
                </div>
              )}
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 border border-white/[0.08] text-[#525252] hover:border-[#f97316]/40 hover:text-[#f97316] hover:bg-[#f97316]/5 transition-all duration-150 shrink-0 active:scale-95"
                style={{ borderRadius: '2px' }}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ── MAIN CONTENT SHELL ── */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">

        {/* Top header bar */}
        <header className="no-print h-16 px-4 sm:px-6 border-b border-white/[0.05] bg-[#111111]/90 backdrop-blur-md flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 border border-white/[0.08] text-[#525252] hover:text-[#f97316] hover:border-[#f97316]/30 transition-colors"
              style={{ borderRadius: '2px' }}
            >
              <Menu className="w-4 h-4" />
            </button>

            <KaraiSerLogo compact size="sm" className="lg:hidden" />

            {/* Collapse toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex p-1.5 border border-white/[0.06] text-[#525252] hover:text-[#f97316] hover:border-[#f97316]/30 transition-colors"
              style={{ borderRadius: '2px' }}
            >
              {sidebarCollapsed
                ? <PanelLeftOpen  className="w-4 h-4" />
                : <PanelLeftClose className="w-4 h-4" />}
            </button>

            {/* Breadcrumb — Zonar "01/04 · section" style */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeNav.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_EXPO_OUT }}
                className="flex items-center gap-3 min-w-0"
              >
                {/* Orange index number */}
                <span className="font-mono text-sm font-bold text-[#f97316] tabular-nums shrink-0">
                  {activeNav.index}
                  <span className="text-[#333333] font-normal">/{NAV_ITEMS.length.toString().padStart(2,'0')}</span>
                </span>

                <div className="text-xs font-mono uppercase tracking-[0.14em] text-[#525252] truncate pl-3 border-l border-white/[0.06]">
                  <span className="hidden sm:inline">Chennai District</span>
                  <span className="mx-2 text-[#333333] hidden sm:inline">/</span>
                  <span className="text-white font-bold">{activeNav.label}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Header right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={resetAllDemoData}
              className="group ks-btn-outline px-3 py-1.5 text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-90" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="group hidden sm:flex ks-btn-primary px-3.5 py-1.5 text-xs items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Demo data disclaimer strip */}
        <div className="no-print px-4 sm:px-6 py-1.5 bg-[#0d0d0d]/90 border-b border-white/[0.04] flex items-center gap-2 text-xs text-[#404040]">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-[#f97316]/60" />
          <span className="font-mono text-[10px] uppercase tracking-[0.08em]">{DEMO_DATA_DISCLAIMER}</span>
        </div>

        {/* Main content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <SectionTransition sectionKey={activeSection}>
            {activeSection === 'command-centre'        && <CommandCentre />}
            {activeSection === 'hazard-intelligence'   && <HazardIntelligence />}
            {activeSection === 'relocation-assessment' && <RelocationAssessment />}
            {activeSection === 'shelter-evacuation'    && <ShelterEvacuation />}
            {activeSection === 'emergency-operations'  && <EmergencyOperations />}
          </SectionTransition>
        </main>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   ROOT GATE — auth / loader orchestration (unchanged logic)
───────────────────────────────────────────────────────────── */
const RootGate: React.FC = () => {
  const { session }       = useAuth();
  const prefersReduced    = useReducedMotion();
  const [booting, setBooting]                   = useState(!prefersReduced);
  const [transitionMessage, setTransitionMessage] = useState<string | null>(null);
  const prevSessionRef = useRef(session);

  useEffect(() => {
    if (prefersReduced) { setBooting(false); return; }
    const timer = window.setTimeout(() => setBooting(false), 620);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  useEffect(() => {
    const hadSession = Boolean(prevSessionRef.current);
    const hasSession = Boolean(session);
    prevSessionRef.current = session;
    if (!hadSession && hasSession && !prefersReduced) {
      setTransitionMessage('Entering Operations Workspace');
      const timer = window.setTimeout(() => setTransitionMessage(null), 580);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [session, prefersReduced]);

  return (
    <>
      <AnimatePresence>
        {(booting || transitionMessage) && (
          <BrandedLoader
            key="ks-branded-loader"
            message={transitionMessage ?? 'Loading KaraiSer Command System'}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {!session ? (
          <motion.div key="auth-gate"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE_EXPO_OUT }}>
            <AuthScreen />
          </motion.div>
        ) : (
          <motion.div key="dashboard-gate"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_EXPO_OUT }}>
            <AazhisentraProvider>
              <DashboardShell />
            </AazhisentraProvider>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ─────────────────────────────────────────────────────────────
   APP ROOT
───────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <RootGate />
      </AuthProvider>
    </MotionConfig>
  );
}
