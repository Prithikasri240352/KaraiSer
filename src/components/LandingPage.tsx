import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Menu,
  QrCode,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { evaluateHabitations } from '../algorithms/hazardEngine';
import { evaluateShelters } from '../algorithms/shelterCapacity';
import {
  CHENNAI_HABITATIONS,
  CHENNAI_SHELTERS,
  DEFAULT_SIMULATION_CONTROLS,
} from '../data/chennaiData';
import { SimulationControls } from '../types/aazhisentra';
import { KaraiSerLogo } from './KaraiSerLogo';
import { AnimatedCounter, EASE_EXPO_OUT } from './MotionPrimitives';

interface LandingPageProps {
  onOpenAuth: (initialMode?: 'login' | 'signup') => void;
}

type PreviewScenario = 'baseline' | 'surge' | 'cyclone';

const SCENARIO_PRESETS: Record<
  PreviewScenario,
  { label: string; summary: string; controls: SimulationControls }
> = {
  baseline: {
    label: 'Baseline Monsoon',
    summary: 'Standard northeast monsoon conditions across Chennai flood basins.',
    controls: DEFAULT_SIMULATION_CONTROLS,
  },
  surge: {
    label: 'Northeast Surge',
    summary: 'Heavy sustained rainfall with rising drainage backflow in low-lying wards.',
    controls: {
      rainfallMultiplier: 1.35,
      additionalRainfallMmHr: 18,
      additionalFloodDepthM: 0.35,
    },
  },
  cyclone: {
    label: 'Extreme Cyclone',
    summary: 'Severe storm surge requiring immediate multi-zone shelter coordination.',
    controls: {
      rainfallMultiplier: 1.75,
      additionalRainfallMmHr: 42,
      additionalFloodDepthM: 0.75,
    },
  },
};

const CAPABILITIES = [
  {
    index: '01',
    title: 'Red Zone Detection',
    description:
      'Continuously scores rainfall intensity, flood depth, elevation, and drainage capacity to pinpoint high-risk neighborhoods before roads become impassable.',
    icon: ShieldAlert,
    highlight: '7-factor hazard evaluation across Chennai basins',
  },
  {
    index: '02',
    title: 'Vulnerable Household Triage',
    description:
      'Balances physical flood exposure with elderly, child, and disability demographics so rescue teams prioritize the households that need help earliest.',
    icon: Users,
    highlight: 'Clear 4-tier priority ranking with transparent reasons',
  },
  {
    index: '03',
    title: 'Safe-Capacity Routing & Allocation',
    description:
      'Verifies water, sanitation, and backup power limits at every relief center while dynamically rerouting convoys around flooded arterial corridors.',
    icon: Compass,
    highlight: 'Zero-overcapacity shelter assignment & dynamic rerouting',
  },
  {
    index: '04',
    title: 'Offline QR Relocation Passes',
    description:
      'Issues cryptographically signed evacuation passes that field coordinators can verify and check in at shelter gates even when cellular networks drop.',
    icon: QrCode,
    highlight: 'Works offline with duplicate check-in protection',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const prefersReduced = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scenario, setScenario] = useState<PreviewScenario>('surge');
  const [selectedCapability, setSelectedCapability] = useState<string>('01');
  const [selectedZoneId, setSelectedZoneId] = useState<string>('hab-velachery');
  const [selectedShelterId, setSelectedShelterId] = useState<string>('shl-guindy');

  const previewData = useMemo(() => {
    const activePreset = SCENARIO_PRESETS[scenario];
    const habs = evaluateHabitations(CHENNAI_HABITATIONS, activePreset.controls);
    const shelters = evaluateShelters(CHENNAI_SHELTERS, habs);

    const redZones = habs.filter((h) => h.isRedZone).length;
    const priorityOneDemand = habs
      .filter((h) => h.priorityLevel === 1)
      .reduce((sum, h) => sum + h.relocationDemand, 0);
    const totalAvailableSlots = shelters.reduce((sum, s) => sum + s.availableCapacity, 0);
    const topZones = [...habs].sort((a, b) => b.riskScore - a.riskScore).slice(0, 4);
    const topShelters = shelters.slice(0, 3);

    return {
      summary: activePreset.summary,
      redZones,
      totalZones: habs.length,
      priorityOneDemand,
      totalAvailableSlots,
      topZones,
      topShelters,
    };
  }, [scenario]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#f4f9f6] text-[#0f1714] flex flex-col overflow-x-clip">
      <a
        href="#main-landing-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[150] focus:px-4 focus:py-2 focus:rounded-full focus:bg-emerald-600 focus:text-white focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* ── Top Navigation Bar (Crisp White PPT Header) ── */}
      <header className="sticky top-0 z-40 h-16 px-5 sm:px-10 bg-white/92 backdrop-blur-md border-b border-emerald-950/10">
        <div className="max-w-[1320px] mx-auto h-full flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
            }}
            className="shrink-0 whitespace-nowrap"
          >
            <KaraiSerLogo
              size="sm"
              subtitle="KaraiSer Flood Intelligent System"
              animated={false}
            />
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#2d3b34]"
            aria-label="Primary landing navigation"
          >
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="hover:text-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('scenario-preview')}
              className="hover:text-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Scenario Preview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('coverage')}
              className="hover:text-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Coverage
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="hover:text-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Account
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden sm:inline-flex ks-btn-primary px-5 py-2 text-xs whitespace-nowrap shrink-0 items-center gap-2 cursor-pointer"
            >
              <span>Operator Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 rounded-xl border border-[#0f1714]/15 text-[#2d3b34] hover:text-emerald-700 hover:border-emerald-600/40 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="landing-mobile-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: EASE_EXPO_OUT }}
              className="md:hidden absolute left-0 right-0 top-16 bg-white border-b border-emerald-950/10 px-5 py-4 space-y-3 shadow-xl"
            >
              <button
                type="button"
                onClick={() => scrollToSection('capabilities')}
                className="block w-full text-left py-2 text-sm font-medium text-[#0f1714] hover:text-emerald-700"
              >
                Capabilities
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('scenario-preview')}
                className="block w-full text-left py-2 text-sm font-medium text-[#0f1714] hover:text-emerald-700"
              >
                Scenario Preview
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('coverage')}
                className="block w-full text-left py-2 text-sm font-medium text-[#0f1714] hover:text-emerald-700"
              >
                Coverage
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('signup');
                }}
                className="block w-full text-left py-2 text-sm font-medium text-[#0f1714] hover:text-emerald-700"
              >
                Create Account
              </button>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="ks-btn-primary w-full py-2.5 px-4 text-xs flex items-center justify-center gap-2"
                >
                  <span>Operator Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main-landing-content">
        {/* ── SECTION 1: LIGHT PPT HERO (Mint-Mist + Emerald Squircle + Rescue Visual) ── */}
        <section
          id="top"
          className="relative ks-hero-gradient ks-arch-grid py-14 sm:py-20 lg:py-24 px-5 sm:px-10 overflow-hidden"
        >
          <div
            className="pointer-events-none absolute -top-20 left-1/4 w-[520px] h-[520px] rounded-full opacity-25 blur-[130px] ks-ambient-drift"
            style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
            aria-hidden="true"
          />
          <div
            className="hidden xl:block absolute right-10 top-14 w-3 h-14 ks-pill-bar opacity-85 pointer-events-none"
            aria-hidden="true"
          />

          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center relative z-10">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_EXPO_OUT }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="flex items-center gap-3 text-xs font-bold text-emerald-700 uppercase tracking-[0.14em]">
                <span className="w-8 h-1.5 ks-pill-bar inline-block" aria-hidden="true" />
                <span>KaraiSer Flood Intelligent System · Chennai District</span>
              </div>

              <h1 className="font-display font-black uppercase tracking-tight leading-[0.95] text-4xl sm:text-5xl xl:text-[60px] text-[#0f1714]">
                KaraiSer Flood
                <span className="block text-emerald-600">Intelligent System</span>
                <span className="block text-[#2d3b34] text-2xl sm:text-3xl xl:text-[38px] mt-2">
                  Adaptive Relocation &amp; Command
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#2d3b34] leading-relaxed max-w-xl">
                KaraiSer Flood Intelligent System gives municipal response teams one decisive
                light-speed command workspace to detect Red Zones early, protect vulnerable
                households, verify shelter carrying capacity, and guide safe evacuations.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="group ks-btn-primary px-7 py-3.5 text-sm inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Access Command Portal</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('scenario-preview')}
                  className="ks-btn-outline px-6 py-3.5 text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Live Scenarios</span>
                </button>
              </div>

              <div className="pt-4 border-t border-emerald-950/10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
                <div>
                  <div className="font-display font-bold text-2xl text-[#0f1714] tabular-nums">8 Zones</div>
                  <div className="text-xs text-[#4a5c53]">Continuous flood risk scoring</div>
                </div>
                <div>
                  <div className="font-display font-bold text-2xl text-emerald-700 tabular-nums">5 Shelters</div>
                  <div className="text-xs text-[#4a5c53]">Water, power &amp; sanitation checked</div>
                </div>
                <div>
                  <div className="font-display font-bold text-2xl text-[#0f1714] tabular-nums">Offline QR</div>
                  <div className="text-xs text-[#4a5c53]">Signed gate verification</div>
                </div>
              </div>
            </motion.div>

            {/* Right Hero Visual — PPT Layered Emerald Squircle + Rescue Visual */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: EASE_EXPO_OUT }}
              className="lg:col-span-6 relative flex items-center justify-center"
            >
              <div className="relative w-full max-w-[540px] py-6">
                <div
                  className="absolute right-2 sm:right-6 top-0 w-56 h-56 sm:w-72 sm:h-72 ks-squircle-emerald opacity-90 pointer-events-none shadow-lg"
                  aria-hidden="true"
                />
                <div
                  className="absolute left-0 bottom-2 w-40 h-40 sm:w-52 sm:h-52 ks-squircle-emerald-soft border border-emerald-500/25 pointer-events-none"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex flex-col gap-4">
                  <div className="relative overflow-hidden rounded-[22px] border border-emerald-600/20 bg-white/95 backdrop-blur-md shadow-[0_24px_60px_rgba(6,78,59,0.14)] p-3 sm:p-4">
                    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#eff8f3] to-white flex items-center justify-center">
                      <img
                        src="/assets/aistudio/Screenshot_2026-12-02_220003_f8541976.png"
                        alt="Emergency flood responders wading through inundated neighborhood"
                        referrerPolicy="no-referrer"
                        className="w-full h-auto aspect-[641/418] object-contain rounded-xl ks-float-slow"
                      />
                    </div>
                    <div className="mt-3 px-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0f1714]">Chennai Basin Rapid Response</span>
                      <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                        13.0827° N · 80.2707° E
                      </span>
                    </div>
                  </div>

                  <div className="self-end w-full sm:w-[86%] rounded-2xl bg-white/95 backdrop-blur-md border border-emerald-600/25 p-4 shadow-lg flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#4a5c53]">Active Scenario Readiness</div>
                      <div className="text-sm font-semibold text-[#0f1714] mt-0.5">
                        Zero-Overcapacity Shelter Allocation
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      className="ks-btn-emerald-outline px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open Workspace
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── SECTION 2: CAPABILITIES (Crisp White PPT Section) ── */}
        <section
          id="capabilities"
          className="bg-white text-[#0f1714] py-16 sm:py-24 px-5 sm:px-10 relative border-t border-emerald-950/6"
          aria-labelledby="capabilities-heading"
        >
          <div className="max-w-[1320px] mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-1.5 ks-pill-bar inline-block" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                    Core Capabilities
                  </span>
                </div>
                <h2
                  id="capabilities-heading"
                  className="font-display font-black uppercase tracking-tight text-3xl sm:text-5xl text-[#0f1714] leading-[1.0]"
                >
                  Built For Fast,
                  <span className="block text-emerald-600">Safe Evacuation</span>
                </h2>
              </div>
              <div className="lg:col-span-5">
                <p className="text-sm sm:text-base text-[#3f4f46] leading-relaxed">
                  Every workflow inside KaraiSer Flood Intelligent System turns rainfall, drainage,
                  road blockage, and shelter resource data into clear operational decisions for
                  field commanders.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                const isSelected = selectedCapability === cap.index;
                return (
                  <motion.article
                    key={cap.index}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={prefersReduced ? undefined : { y: -4 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.05, ease: EASE_EXPO_OUT }}
                    onClick={() => setSelectedCapability(cap.index)}
                    className={`group relative rounded-2xl border p-6 sm:p-7 cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'border-emerald-600 bg-white shadow-[0_22px_48px_rgba(6,78,59,0.12)] ring-1 ring-emerald-500/25'
                        : 'border-[#0f1714]/10 bg-[#f6faf8] hover:border-emerald-600/40 hover:bg-white hover:shadow-[0_18px_40px_rgba(6,78,59,0.08)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="w-12 h-12 rounded-2xl ks-squircle-emerald text-white flex items-center justify-center shadow-md shrink-0 transition-transform duration-200 group-hover:scale-105">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-emerald-700">
                        {cap.index}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-[#0f1714] mb-2">
                      {cap.title}
                    </h3>
                    <p className="text-sm text-[#3f4f46] leading-relaxed mb-4">
                      {cap.description}
                    </p>
                    <div className="pt-3 border-t border-[#0f1714]/8 text-xs font-semibold text-emerald-700 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{cap.highlight}</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenAuth('login');
                        }}
                        className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 underline underline-offset-4 whitespace-nowrap cursor-pointer"
                      >
                        <span>Open Tool</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── SECTION 3: INTERACTIVE SCENARIO PREVIEW (Soft Mint-Mist Light Section) ── */}
        <section
          id="scenario-preview"
          className="bg-[#eaf4ee] text-[#0f1714] py-16 sm:py-24 px-5 sm:px-10 relative overflow-hidden border-y border-emerald-950/8"
          aria-labelledby="scenario-preview-heading"
        >
          <div
            className="pointer-events-none absolute -right-24 top-10 w-[420px] h-[420px] rounded-full opacity-25 blur-[110px]"
            style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
            aria-hidden="true"
          />

          <div className="max-w-[1320px] mx-auto relative z-10">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-1.5 ks-pill-bar inline-block" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                    Interactive Product Preview
                  </span>
                </div>
                <h2
                  id="scenario-preview-heading"
                  className="font-display font-black uppercase tracking-tight text-3xl sm:text-5xl text-[#0f1714] leading-[1.0]"
                >
                  Test Storm Conditions
                  <span className="block text-emerald-600">Before Deployment</span>
                </h2>
                <p className="text-sm sm:text-base text-[#2d3b34]">{previewData.summary}</p>
              </div>

              <div
                className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-white border border-emerald-600/20 shadow-sm"
                role="group"
                aria-label="Flood storm scenario preset"
              >
                {(Object.keys(SCENARIO_PRESETS) as PreviewScenario[]).map((key) => {
                  const active = scenario === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setScenario(key)}
                      className={`relative px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active ? 'text-white' : 'text-[#2d3b34] hover:text-emerald-700'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="landing-scenario-pill"
                          transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{SCENARIO_PRESETS[key].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" aria-live="polite">
              <div className="ks-glass-card ks-card-interactive p-5">
                <div className="text-xs text-[#4a5c53] font-medium">Monitored Chennai Zones</div>
                <div className="font-display font-bold text-3xl text-[#0f1714] tabular-nums mt-1.5">
                  <AnimatedCounter value={previewData.totalZones} />
                </div>
                <div className="text-xs text-[#4a5c53] mt-1">Adyar, Pallikaranai &amp; Ennore basins</div>
              </div>

              <div className="ks-glass-card ks-card-interactive p-5">
                <div className="text-xs text-[#4a5c53] font-medium">Critical Red Zones</div>
                <div
                  className={`font-display font-bold text-3xl tabular-nums mt-1.5 ${
                    previewData.redZones > 0 ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  <AnimatedCounter value={previewData.redZones} />
                </div>
                <div className="text-xs text-[#4a5c53] mt-1">Risk score 80 or above</div>
              </div>

              <div className="ks-glass-card ks-card-interactive p-5">
                <div className="text-xs text-[#4a5c53] font-medium">Priority 1 Evacuees</div>
                <div className="font-display font-bold text-3xl text-amber-700 tabular-nums mt-1.5">
                  <AnimatedCounter value={previewData.priorityOneDemand} />
                </div>
                <div className="text-xs text-[#4a5c53] mt-1">Immediate relocation cohort</div>
              </div>

              <div className="ks-emerald-surface ks-card-interactive p-5">
                <div className="text-xs text-emerald-50 font-semibold">Available Shelter Slots</div>
                <div className="font-display font-bold text-3xl text-white tabular-nums mt-1.5">
                  <AnimatedCounter value={previewData.totalAvailableSlots} />
                </div>
                <div className="text-xs text-emerald-50/90 mt-1">Safe operational capacity</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 ks-glass-card overflow-hidden">
                <div className="px-5 py-4 border-b border-[#0f1714]/8 flex items-center justify-between gap-4 bg-[#f7fbf9]">
                  <div>
                    <h3 className="text-base font-bold text-[#0f1714]">Highest-Risk Habitations</h3>
                    <p className="text-xs text-[#4a5c53]">
                      Evaluated output for {SCENARIO_PRESETS[scenario].label}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-emerald-700 font-semibold">
                    Click zone to inspect
                  </span>
                </div>
                <div className="divide-y divide-[#0f1714]/8">
                  {previewData.topZones.map((hab) => {
                    const isZoneOpen = selectedZoneId === hab.id;
                    return (
                      <div key={hab.id}>
                        <button
                          type="button"
                          aria-expanded={isZoneOpen}
                          onClick={() => setSelectedZoneId(hab.id)}
                          className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                            isZoneOpen ? 'bg-emerald-50' : 'hover:bg-[#f4f9f6]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#0f1714] truncate">
                              {hab.name}{' '}
                              <span className="font-mono text-xs font-normal text-[#4a5c53]">
                                {hab.zoneCode}
                              </span>
                            </div>
                            <div className="text-xs text-[#4a5c53] mt-0.5">
                              Flood depth {hab.effectiveFloodDepthM.toFixed(2)} m · Demand{' '}
                              <span className="font-mono tabular-nums text-[#0f1714] font-semibold">
                                {hab.relocationDemand.toLocaleString()}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div
                              className={`font-mono font-bold text-lg tabular-nums ${
                                hab.isRedZone
                                  ? 'text-red-600'
                                  : hab.riskScore >= 60
                                  ? 'text-orange-600'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {hab.riskScore}
                            </div>
                            <div className="text-[11px] text-[#4a5c53]">{hab.riskCategory}</div>
                          </div>
                        </button>
                        <AnimatePresence initial={false}>
                          {isZoneOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                              className="overflow-hidden bg-[#f4faf6] border-t border-emerald-600/15"
                            >
                              <div className="px-5 py-3 grid grid-cols-3 gap-3 text-xs">
                                <div>
                                  <div className="text-[#4a5c53]">Water Basin</div>
                                  <div className="text-[#0f1714] font-semibold truncate">
                                    {hab.primaryWaterBody}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[#4a5c53]">Vulnerability</div>
                                  <div className="font-mono text-emerald-700 font-bold tabular-nums">
                                    {hab.vulnerabilityScore}/100
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[#4a5c53]">Priority Tier</div>
                                  <div className="text-[#0f1714] font-semibold">
                                    P{hab.priorityLevel} · {hab.effectiveRainfallMmHr} mm/hr
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 ks-glass-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-bold text-[#0f1714]">Top Ready Shelters</h3>
                      <p className="text-xs text-[#4a5c53]">Click any center to inspect utilities</p>
                    </div>
                    <Building2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                  </div>

                  <div className="space-y-3">
                    {previewData.topShelters.map((sh) => {
                      const isShOpen = selectedShelterId === sh.id;
                      return (
                        <button
                          key={sh.id}
                          type="button"
                          aria-pressed={isShOpen}
                          onClick={() => setSelectedShelterId(sh.id)}
                          className={`w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer ${
                            isShOpen
                              ? 'bg-emerald-50 border-emerald-600/50 shadow-sm'
                              : 'bg-[#f6faf8] border-[#0f1714]/8 hover:border-emerald-600/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#0f1714] truncate">{sh.name}</span>
                            <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums shrink-0">
                              {sh.suitabilityScore}/100
                            </span>
                          </div>
                          <div className="text-xs text-[#4a5c53] mt-1 flex flex-wrap items-center gap-x-2">
                            <span>{sh.availableCapacity.toLocaleString()} slots open</span>
                            <span aria-hidden="true">·</span>
                            <span>Limit: {sh.limitingFactor}</span>
                            <span aria-hidden="true">·</span>
                            <span>{sh.electricityStatus}</span>
                          </div>
                          {isShOpen && (
                            <div className="mt-2.5 pt-2 border-t border-emerald-600/15 grid grid-cols-3 gap-2 text-[11px] text-[#2d3b34] font-medium">
                              <span>Water: {sh.waterStatus}</span>
                              <span>Sanitation: {sh.sanitationStatus}</span>
                              <span>Food: {sh.foodStockDays} days</span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#0f1714]/8 flex items-center justify-between gap-4">
                  <span className="text-xs text-[#4a5c53]">
                    Full interactive map, D* Lite rerouting &amp; QR passes inside the portal.
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="ks-btn-primary px-4 py-2 text-xs whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 4: DISTRICT COVERAGE & CTA (Crisp White PPT Section) ── */}
        <section
          id="coverage"
          className="bg-white text-[#0f1714] py-16 sm:py-24 px-5 sm:px-10"
          aria-labelledby="coverage-heading"
        >
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-1.5 ks-pill-bar inline-block" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                  Chennai District Coverage
                </span>
              </div>
              <h2
                id="coverage-heading"
                className="font-display font-black uppercase tracking-tight text-3xl sm:text-5xl text-[#0f1714] leading-[1.0]"
              >
                Built For Field Teams
                <span className="block text-emerald-600">&amp; Command Centers</span>
              </h2>
              <p className="text-sm sm:text-base text-[#3f4f46] leading-relaxed max-w-xl">
                From Velachery, Pallikaranai, and Mudichur flood basins to high-capacity relief hubs
                in Guindy, Anna Nagar, and Tambaram, KaraiSer Flood Intelligent System keeps shelter
                officers and command coordinators aligned from first rainfall alert through gate
                check-in.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="ks-btn-primary px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Open Operator Login</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="ks-btn-light-outline px-6 py-3 text-sm cursor-pointer"
                >
                  Register New Officer
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              {[
                {
                  val: '8',
                  label: 'Monitored Zones',
                  detail:
                    'Velachery, Pallikaranai, Mudichur, Ennore, Perungudi, Manali, Adyar & Saidapet',
                },
                {
                  val: '5',
                  label: 'Relief Shelter Hubs',
                  detail: 'Guindy, T. Nagar, Tambaram, Anna Nagar & Adyar capacity-checked centers',
                },
                {
                  val: '19',
                  label: 'Arterial Corridors',
                  detail: 'Click-to-block road network with instant flood detour recomputation',
                },
                {
                  val: '100%',
                  label: 'Offline Gate Ready',
                  detail: 'QR passes verify locally with zero dependency on live internet',
                },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={prefersReduced ? undefined : { y: -4, scale: 1.015 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.3, delay: idx * 0.04, ease: EASE_EXPO_OUT }}
                  className={`rounded-2xl p-5 border transition-shadow ${
                    idx === 0 || idx === 3
                      ? 'ks-squircle-emerald text-white border-transparent shadow-lg hover:shadow-[0_18px_40px_rgba(5,150,105,0.28)]'
                      : 'bg-[#f4f9f6] text-[#0f1714] border-[#0f1714]/10 hover:border-emerald-600/35 hover:shadow-md'
                  }`}
                >
                  <div className="font-display font-black text-3xl sm:text-4xl tabular-nums">
                    {stat.val}
                  </div>
                  <div
                    className={`text-sm font-bold mt-1 ${
                      idx === 0 || idx === 3 ? 'text-white' : 'text-[#0f1714]'
                    }`}
                  >
                    {stat.label}
                  </div>
                  <p
                    className={`text-xs mt-1.5 leading-relaxed ${
                      idx === 0 || idx === 3 ? 'text-emerald-50/95' : 'text-[#3f4f46]'
                    }`}
                  >
                    {stat.detail}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ── LIGHT PPT FOOTER ── */}
      <footer className="bg-[#eef6f1] border-t border-emerald-950/10 py-10 px-5 sm:px-10 text-[#0f1714]">
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <KaraiSerLogo
              size="sm"
              subtitle="KaraiSer Flood Intelligent System"
              animated={false}
            />
            <p className="text-xs text-[#4a5c53]">
              KaraiSer Flood Intelligent System · Chennai District, Tamil Nadu
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#2d3b34]">
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="hover:text-emerald-700 transition-colors cursor-pointer"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('scenario-preview')}
              className="hover:text-emerald-700 transition-colors cursor-pointer"
            >
              Scenario Preview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('coverage')}
              className="hover:text-emerald-700 transition-colors cursor-pointer"
            >
              Coverage
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="text-emerald-700 font-semibold hover:text-emerald-800 transition-colors cursor-pointer"
            >
              Operator Sign In
            </button>
          </div>
        </div>

        <div className="max-w-[1320px] mx-auto mt-8 pt-6 border-t border-emerald-950/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4a5c53]">
          <span>© 2026 KaraiSer Flood Intelligent System. All rights reserved.</span>
          <span>Demonstration planning environment — simulated Chennai District scenario</span>
        </div>
      </footer>
    </div>
  );
};
