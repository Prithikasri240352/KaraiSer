import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Maximize2,
  Printer,
  QrCode,
  Radio,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { verifyRelocationPassPayload } from '../algorithms/offlinePass';
import { KaraiSerLogo } from '../components/KaraiSerLogo';
import { AnimatedCounter, EASE_EXPO_OUT, SectionTransition } from '../components/MotionPrimitives';
import { useAazhisentra } from '../context/AazhisentraContext';
import { DEMO_DATA_DISCLAIMER } from '../data/chennaiData';
import { IssuedPassRecord, OfflineSyncEvent } from '../types/aazhisentra';
import { getPriorityShortLabel, getPriorityTextClass, getRiskTextClass } from '../utils/riskStyles';

type OpsTab = 'qr-pass' | 'reports';

const OPS_TABS: {
  id: OpsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'qr-pass', label: 'Offline QR Relocation Pass & Sync', icon: QrCode },
  { id: 'reports', label: 'Operational Reports (CSV / Print)', icon: FileText },
];

export const EmergencyOperations: React.FC = () => {
  const {
    habitations,
    shelters,
    activeAStarRoute,
    dStarComparison,
    mcmfResult,
    roadNodes,
    issuedPasses,
    checkedInPassIds,
    offlineQueue,
    syncedLedger,
    issuePass,
    checkInPass,
    relayViaBleOrWifi,
    syncOfflineEvents,
  } = useAazhisentra();

  const [opsTab, setOpsTab] = useState<OpsTab>('qr-pass');

  const [holderName, setHolderName] = useState('Lakshmi Narayanan (Family of 4)');
  const [headcount, setHeadcount] = useState(4);
  const [passHabId, setPassHabId] = useState(habitations[0]?.id ?? 'hab-velachery');
  const [passShelterId, setPassShelterId] = useState(shelters[0]?.id ?? 'shl-guindy');
  const [activePass, setActivePass] = useState<IssuedPassRecord | null>(issuedPasses[0] ?? null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const [manualPayload, setManualPayload] = useState('');
  const [relayChannel, setRelayChannel] =
    useState<OfflineSyncEvent['relayChannel']>('Local Storage');
  const [verifyBanner, setVerifyBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const nodeMap = new Map(roadNodes.map((n) => [n.id, n]));

  useEffect(() => {
    if (!qrModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQrModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [qrModalOpen]);

  const handleGeneratePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holderName.trim()) return;
    setIsGenerating(true);
    try {
      const record = await issuePass({
        holderName,
        headcount,
        habitationId: passHabId,
        shelterId: passShelterId,
      });
      setActivePass(record);
      setManualPayload(JSON.stringify(record.payload, null, 2));
      setVerifyBanner(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVerifyOnly = async () => {
    const res = await verifyRelocationPassPayload(manualPayload);
    setVerifyBanner({
      ok: res.valid,
      text: `${res.methodLabel}: ${res.reason}`,
    });
  };

  const handleCheckIn = async () => {
    const res = await checkInPass(manualPayload, relayChannel);
    setVerifyBanner({ ok: res.ok, text: res.message });
  };

  const handleSync = () => {
    const res = syncOfflineEvents();
    setSyncBanner(
      `Sync simulator completed: ${res.syncedCount} new event(s) committed, ${res.suppressedCount} duplicate event(s) suppressed.`
    );
  };

  const copyPayload = (pass: IssuedPassRecord) => {
    const text = JSON.stringify(pass.payload);
    navigator.clipboard?.writeText(text);
    setManualPayload(JSON.stringify(pass.payload, null, 2));
    setCopiedId(pass.payload.passId);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const downloadCsvReport = () => {
    const lines: string[] = [];
    lines.push(`"KARAISER - CHENNAI FLOOD INTELLIGENCE & RELOCATION REPORT"`);
    lines.push(`"Disclaimer","${DEMO_DATA_DISCLAIMER}"`);
    lines.push(`"Generated At","${new Date().toISOString()}"`);
    lines.push('');

    lines.push(
      '"SECTION 1: RED ZONE, VULNERABILITY & RELOCATION PRIORITY"\n"Zone Code","Habitation","Population","Rainfall (mm/hr)","Flood Depth (m)","Risk Score","Risk Category","Vulnerability Score","Priority Level","Relocation Demand"'
    );
    for (const h of habitations) {
      lines.push(
        `"${h.zoneCode}","${h.name}",${h.population},${h.effectiveRainfallMmHr},${h.effectiveFloodDepthM},${h.riskScore},"${h.riskCategory}",${h.vulnerabilityScore},"${h.priorityLabel}",${h.relocationDemand}`
      );
    }
    lines.push('');

    lines.push(
      '"SECTION 2: SHELTER CARRYING CAPACITY & SUITABILITY"\n"Shelter","Area","Physical Cap","Water Cap","Sanitation Cap","Infra Cap","Safe Operational Cap","Limiting Factor","Current Occupancy","Available Capacity","Suitability Score"'
    );
    for (const s of shelters) {
      lines.push(
        `"${s.name}","${s.area}",${s.physicalCapacity},${s.waterSupportedCapacity},${s.sanitationSupportedCapacity},${s.infrastructureSupportedCapacity},${s.safeOperationalCapacity},"${s.limitingFactor}",${s.currentOccupancy},${s.availableCapacity},${s.suitabilityScore}`
      );
    }
    lines.push('');

    lines.push(
      '"SECTION 3: MIN-COST MAX-FLOW ALLOCATIONS"\n"Habitation","Priority","Assigned Shelter","Allocated Evacuees","Route Distance (km)","Route Cost"'
    );
    for (const a of mcmfResult.allocations) {
      lines.push(
        `"${a.habitationName}","P${a.priorityLevel}","${a.shelterName}",${a.allocatedCount},${a.routeDistanceKm},${a.routeCost}`
      );
    }
    lines.push('');

    lines.push(
      '"SECTION 4: EVACUATION ROUTE RESULTS"\n"Algorithm","Origin","Destination","Found","Distance (km)","Travel Time (min)","Composite Cost","Path"'
    );
    lines.push(
      `"A*","${nodeMap.get(activeAStarRoute.originNodeId)?.name ?? ''}","${
        nodeMap.get(activeAStarRoute.destinationNodeId)?.name ?? ''
      }",${activeAStarRoute.found},${activeAStarRoute.totalDistanceKm},${
        activeAStarRoute.totalTravelTimeMin
      },${activeAStarRoute.totalCost},"${activeAStarRoute.pathNodeIds
        .map((id) => nodeMap.get(id)?.name ?? id)
        .join(' -> ')}"`
    );
    if (dStarComparison) {
      lines.push(
        `"D* Lite (Replanned)","${
          nodeMap.get(dStarComparison.newRoute.originNodeId)?.name ?? ''
        }","${nodeMap.get(dStarComparison.newRoute.destinationNodeId)?.name ?? ''}",${
          dStarComparison.newRoute.found
        },${dStarComparison.newRoute.totalDistanceKm},${
          dStarComparison.newRoute.totalTravelTimeMin
        },${dStarComparison.newRoute.totalCost},"${dStarComparison.newRoute.pathNodeIds
          .map((id) => nodeMap.get(id)?.name ?? id)
          .join(' -> ')}"`
      );
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `karaiser-chennai-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="no-print ks-glass-card p-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-xl bg-[#141A21] p-1 border border-[#E8DCCF]/14">
          {OPS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = opsTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOpsTab(tab.id)}
                className={`relative px-3.5 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#1E262E]' : 'text-[#AFA59B] hover:text-[#F4EDE4]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="ops-subtab-pill"
                    transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                    className="absolute inset-0 rounded-lg bg-[#E8DCCF] shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-[#AFA59B] font-mono tabular-nums">
          Passes Issued:{' '}
          <span className="text-[#F4EDE4]">
            <AnimatedCounter value={issuedPasses.length} />
          </span>{' '}
          · Offline Queue:{' '}
          <span className="text-amber-300">
            <AnimatedCounter value={offlineQueue.length} />
          </span>{' '}
          · Synced:{' '}
          <span className="text-emerald-400">
            <AnimatedCounter value={syncedLedger.length} />
          </span>
        </div>
      </div>

      <SectionTransition sectionKey={opsTab}>
        {opsTab === 'qr-pass' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-6 ks-glass-card p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                  Issue Offline QR Relocation Pass
                </h3>
                <p className="text-xs text-[#AFA59B] mt-1 mb-4">
                  Signs relocation pass using Web Crypto Ed25519 (or explicitly labelled Demo SHA-256 fallback if browser Ed25519 is unsupported).
                </p>

                <form onSubmit={handleGeneratePass} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-[#D8CCC0] mb-1">Evacuee / Household Lead Name</label>
                    <input
                      type="text"
                      required
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      className="ks-input w-full px-3 py-2"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Origin Habitation</label>
                      <select
                        value={passHabId}
                        onChange={(e) => setPassHabId(e.target.value)}
                        className="ks-input w-full px-2.5 py-2"
                      >
                        {habitations.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} (P{h.priorityLevel})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Target Shelter</label>
                      <select
                        value={passShelterId}
                        onChange={(e) => setPassShelterId(e.target.value)}
                        className="ks-input w-full px-2.5 py-2"
                      >
                        {shelters.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.area} ({s.availableCapacity} free)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Headcount</label>
                      <input
                        type="number"
                        min={1}
                        max={25}
                        value={headcount}
                        onChange={(e) => setHeadcount(Math.max(1, Number(e.target.value)))}
                        className="ks-input w-full px-3 py-2 font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="ks-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {isGenerating ? 'Signing Pass...' : 'Generate Signed QR Pass'}
                  </button>
                </form>

                {activePass && (
                  <motion.div
                    key={activePass.payload.passId}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: EASE_EXPO_OUT }}
                    className="mt-5 pt-5 border-t border-[#E8DCCF]/14 flex flex-col sm:flex-row gap-4 items-start"
                  >
                    <button
                      type="button"
                      onClick={() => setQrModalOpen(true)}
                      title="Expand QR Pass for scanning"
                      className="group relative bg-white p-2 rounded-xl shrink-0 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
                    >
                      <img
                        src={activePass.qrDataUrl}
                        alt={`QR Relocation Pass ${activePass.payload.passId}`}
                        className="w-36 h-36"
                      />
                      <span className="absolute bottom-2 right-2 p-1 rounded-md bg-[#1E262E]/85 text-[#F4EDE4] opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3 h-3" />
                      </span>
                    </button>
                    <div className="text-xs space-y-1.5 min-w-0 flex-1">
                      <div className="font-mono text-[#F4EDE4] font-semibold text-sm">
                        {activePass.payload.passId}
                      </div>
                      <div className="text-[#E8DCCF] font-medium">{activePass.payload.holderName}</div>
                      <div className="text-[#AFA59B]">
                        {activePass.payload.habitationName} → {activePass.payload.shelterName} ·{' '}
                        <span className="font-mono text-[#E8DCCF]">
                          {activePass.payload.headcount} person(s)
                        </span>
                      </div>
                      <div className="text-[#AFA59B]">
                        Signing Method:{' '}
                        <span className="font-mono text-emerald-300">
                          {activePass.payload.sigAlg === 'Ed25519'
                            ? 'Web Crypto Ed25519'
                            : 'SHA-256 Demo Fallback (Browser Ed25519 Unavailable)'}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => copyPayload(activePass)}
                          className="ks-btn-outline px-2.5 py-1.5 flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedId === activePass.payload.passId
                            ? 'Copied & Loaded'
                            : 'Load to Verifier'}
                        </button>
                        <button
                          type="button"
                          onClick={() => relayViaBleOrWifi(activePass.payload.passId, 'BLE Mesh Sim')}
                          className="ks-btn-outline px-2.5 py-1.5 flex items-center gap-1"
                        >
                          <Radio className="w-3 h-3" />
                          Sim BLE Relay
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            relayViaBleOrWifi(activePass.payload.passId, 'Wi-Fi Direct Sim')
                          }
                          className="ks-btn-outline px-2.5 py-1.5 flex items-center gap-1"
                        >
                          <Radio className="w-3 h-3 text-emerald-400" />
                          Sim Wi-Fi Direct
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="xl:col-span-6 ks-glass-card p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                  Pass Verification &amp; Local Shelter Check-In
                </h3>
                <p className="text-xs text-[#AFA59B] mt-1 mb-4">
                  Enter or load a QR JSON payload to verify cryptographic signature, enforce safe shelter capacity, and prevent duplicate check-ins.
                </p>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[#D8CCC0] mb-1">Manual QR Payload JSON</label>
                    <textarea
                      rows={6}
                      value={manualPayload}
                      onChange={(e) => setManualPayload(e.target.value)}
                      placeholder='Paste QR JSON payload or click "Load to Verifier" from an issued pass...'
                      className="ks-input w-full p-3 font-mono text-[11px]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[#AFA59B]">Relay Mode:</span>
                      <select
                        value={relayChannel}
                        onChange={(e) =>
                          setRelayChannel(e.target.value as OfflineSyncEvent['relayChannel'])
                        }
                        className="ks-input px-2.5 py-1.5"
                      >
                        <option value="Local Storage">Local Storage (Offline)</option>
                        <option value="BLE Mesh Sim">Simulated BLE Mesh Relay</option>
                        <option value="Wi-Fi Direct Sim">Simulated Wi-Fi Direct Relay</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleVerifyOnly}
                        className="ks-btn-outline px-3.5 py-2"
                      >
                        Verify Pass
                      </button>
                      <button
                        type="button"
                        onClick={handleCheckIn}
                        className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-500 active:scale-[0.985] transition-all flex items-center gap-1.5"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Check In at Shelter
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {verifyBanner && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                        className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
                          verifyBanner.ok
                            ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                            : 'border-red-500/40 bg-red-950/35 text-red-200'
                        }`}
                      >
                        {verifyBanner.ok ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        )}
                        <span>{verifyBanner.text}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {checkedInPassIds.length > 0 && (
                    <div className="pt-2 text-[11px] text-[#AFA59B]">
                      Checked-in Pass IDs ({checkedInPassIds.length}):{' '}
                      <span className="font-mono text-[#E8DCCF]">{checkedInPassIds.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="ks-glass-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E8DCCF]/14 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                    Offline Event Queue &amp; Synchronization Simulator
                  </h3>
                  <p className="text-xs text-[#AFA59B]">
                    Events persist in browser localStorage. BLE/Wi-Fi Direct relay is simulated for offline field testing with unique eventId duplicate suppression.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSync}
                  className="group ks-btn-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-180" />
                  Run Sync Simulator ({offlineQueue.length} Queued)
                </button>
              </div>

              <AnimatePresence>
                {syncBanner && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="px-4 py-2.5 bg-[#E8DCCF]/10 border-b border-[#E8DCCF]/14 text-xs text-[#F4EDE4]"
                  >
                    {syncBanner}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#E8DCCF]/14">
                <div className="p-4">
                  <div className="text-xs font-semibold text-[#E8DCCF] mb-2">
                    Pending Offline Queue ({offlineQueue.length})
                  </div>
                  {offlineQueue.length === 0 ? (
                    <p className="text-xs text-[#8F867D]">
                      No pending offline events. Issue a pass, simulate BLE relay, or check in an evacuee.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto text-xs">
                      {offlineQueue.map((ev) => (
                        <div
                          key={ev.eventId}
                          className="p-2.5 rounded-lg bg-[#141A21] border border-[#E8DCCF]/12 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-mono text-[#E8DCCF]">
                              {ev.eventId} · {ev.eventType}
                            </div>
                            <div className="text-[#AFA59B]">
                              Pass {ev.passId} → {ev.shelterName} ({ev.relayChannel})
                            </div>
                          </div>
                          <span className="text-amber-300 font-mono text-[11px]">QUEUED</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="text-xs font-semibold text-emerald-400 mb-2">
                    Synchronized Command Ledger ({syncedLedger.length})
                  </div>
                  {syncedLedger.length === 0 ? (
                    <p className="text-xs text-[#8F867D]">
                      Synchronized events will appear here after running the Sync Simulator.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto text-xs">
                      {syncedLedger.map((ev) => (
                        <div
                          key={ev.eventId}
                          className="p-2.5 rounded-lg bg-[#141A21] border border-[#E8DCCF]/12 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-mono text-[#E8DCCF]">
                              {ev.eventId} · {ev.eventType}
                            </div>
                            <div className="text-[#AFA59B]">
                              Pass {ev.passId} → {ev.shelterName} ({ev.relayChannel})
                            </div>
                          </div>
                          <span
                            className={`font-mono text-[11px] ${
                              ev.status === 'SYNCED' ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {ev.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {opsTab === 'reports' && (
          <div className="space-y-6">
            <div className="no-print ks-glass-card p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                  Comprehensive Situation &amp; Relocation Report
                </h3>
                <p className="text-xs text-[#AFA59B] mt-0.5">{DEMO_DATA_DISCLAIMER}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadCsvReport}
                  className="ks-btn-primary px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="ks-btn-outline px-3.5 py-2 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Report
                </button>
              </div>
            </div>

            <div className="print-surface ks-cream p-6 space-y-6 text-xs">
              <div className="border-b border-[#1E262E]/14 pb-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-medium uppercase tracking-[0.06em] text-[#1E262E]">
                    Chennai District Flood Operations Report
                  </h2>
                  <p className="text-[#5C554E] mt-1">
                    {DEMO_DATA_DISCLAIMER} · Snapshot Timestamp:{' '}
                    <span className="font-mono">{new Date().toLocaleString()}</span>
                  </p>
                </div>
                <KaraiSerLogo inverted size="md" animated={false} />
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[#1E262E] mb-2">
                  1. Red Zone, Vulnerability &amp; Relocation Priority Summary
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#1E262E]/16 text-[#5C554E]">
                        <th className="py-2 px-2">Habitation</th>
                        <th className="py-2 px-2 text-right">Risk</th>
                        <th className="py-2 px-2">Category</th>
                        <th className="py-2 px-2 text-right">Vulnerability</th>
                        <th className="py-2 px-2">Priority</th>
                        <th className="py-2 px-2 text-right">Demand</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E262E]/10">
                      {habitations.map((h) => (
                        <tr key={h.id}>
                          <td className="py-2 px-2 font-semibold text-[#1E262E]">{h.name}</td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">{h.riskScore}</td>
                          <td className={`py-2 px-2 font-medium ${getRiskTextClass(h.riskCategory, true)}`}>
                            {h.riskCategory}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">
                            {h.vulnerabilityScore}
                          </td>
                          <td className={`py-2 px-2 font-medium ${getPriorityTextClass(h.priorityLevel, true)}`}>
                            {getPriorityShortLabel(h.priorityLevel)}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">
                            {h.relocationDemand.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-[#1E262E] mb-2">
                  2. Shelter Carrying Capacity Assessment
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#1E262E]/16 text-[#5C554E]">
                        <th className="py-2 px-2">Shelter</th>
                        <th className="py-2 px-2 text-right">Safe Cap</th>
                        <th className="py-2 px-2">Limiting Factor</th>
                        <th className="py-2 px-2 text-right">Occupancy</th>
                        <th className="py-2 px-2 text-right">Available</th>
                        <th className="py-2 px-2 text-right">Suitability</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E262E]/10">
                      {shelters.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2 px-2 font-semibold text-[#1E262E]">{s.name}</td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">
                            {s.safeOperationalCapacity.toLocaleString()}
                          </td>
                          <td className="py-2 px-2 text-[#4C4640]">{s.limitingFactor}</td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">
                            {s.currentOccupancy.toLocaleString()}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                            {s.availableCapacity.toLocaleString()}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">
                            {s.suitabilityScore}/100
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-[#1E262E] mb-2">
                    3. Min-Cost Max-Flow Allocation Summary
                  </h4>
                  <ul className="space-y-1.5 text-[#4C4640]">
                    {mcmfResult.allocations.map((a, idx) => (
                      <li key={idx} className="font-mono text-[11px]">
                        {a.habitationName} → {a.shelterName}: {a.allocatedCount.toLocaleString()} evacuees ({a.routeDistanceKm} km)
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#1E262E] mb-2">
                    4. Active Route Optimization Results
                  </h4>
                  <p className="text-[#4C4640]">{activeAStarRoute.summary}</p>
                  {dStarComparison && (
                    <p className="text-[#5C554E] mt-2">{dStarComparison.replanSummary}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </SectionTransition>

      {/* Enlarged QR Pass Inspection Modal with Smooth Backdrop & Scale Transition */}
      <AnimatePresence>
        {qrModalOpen && activePass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setQrModalOpen(false)}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.24, ease: EASE_EXPO_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="ks-glass p-6 max-w-sm w-full text-center space-y-4"
            >
              <div className="flex items-center justify-between text-left">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#AFA59B]">
                    Offline Relocation Pass
                  </div>
                  <div className="text-sm font-semibold text-[#F4EDE4] mt-0.5">
                    {activePass.payload.holderName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQrModalOpen(false)}
                  aria-label="Close QR inspection modal"
                  className="p-1.5 rounded-lg border border-[#E8DCCF]/16 text-[#AFA59B] hover:text-[#F4EDE4] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white p-4 rounded-2xl inline-block">
                <img
                  src={activePass.qrDataUrl}
                  alt={`QR Relocation Pass ${activePass.payload.passId}`}
                  className="w-56 h-56"
                />
              </div>

              <div className="text-xs text-[#D8CCC0] space-y-1">
                <div className="font-mono font-semibold text-[#E8DCCF]">
                  {activePass.payload.passId}
                </div>
                <div className="text-[#AFA59B]">
                  {activePass.payload.habitationName} → {activePass.payload.shelterName} ·{' '}
                  {activePass.payload.headcount} person(s)
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
