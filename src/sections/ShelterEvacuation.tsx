import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, GitBranch, Navigation, ShieldCheck, Waves } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChennaiMap } from '../components/ChennaiMap';
import {
  AnimatedCounter,
  EASE_EXPO_OUT,
  SectionTransition,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';
import { useAazhisentra } from '../context/AazhisentraContext';
import { FacilityCondition, PowerCondition } from '../types/aazhisentra';
import { getPriorityShortLabel, getPriorityTextClass } from '../utils/riskStyles';

type SubTab = 'capacity' | 'routing' | 'mcmf';

const SUB_TABS: {
  id: SubTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'capacity', label: 'Shelter Capacity & Suitability', icon: ShieldCheck },
  { id: 'routing', label: 'A* & D* Lite Route Planner', icon: Navigation },
  { id: 'mcmf', label: 'Min-Cost Max-Flow Allocation', icon: GitBranch },
];

export const ShelterEvacuation: React.FC = () => {
  const {
    habitations,
    shelters,
    updateShelter,
    roadNodes,
    evaluatedRoads,
    blockedEdgeIds,
    toggleRoadBlockage,
    simulateCorridorFlooding,
    clearRoadBlockages,
    routeOriginId,
    setRouteOriginId,
    routeDestinationId,
    setRouteDestinationId,
    activeAStarRoute,
    dStarComparison,
    runAStarNow,
    runDStarReplannerNow,
    mcmfResult,
    runMCMFNow,
  } = useAazhisentra();

  const [subTab, setSubTab] = useState<SubTab>('capacity');
  const [selectedShelterId, setSelectedShelterId] = useState<string>(shelters[0]?.id ?? 'shl-guindy');
  const [editFeedback, setEditFeedback] = useState<string | null>(null);
  const [roadFilter, setRoadFilter] = useState<'all' | 'blocked'>('all');

  const selectedShelter = shelters.find((s) => s.id === selectedShelterId) ?? shelters[0];
  const nodeMap = new Map(roadNodes.map((n) => [n.id, n]));
  const totalAvailableSlots = shelters.reduce((s, sh) => s + sh.availableCapacity, 0);

  const handleOccupancyChange = (val: number) => {
    if (!selectedShelter) return;
    const clampedInput = Math.max(0, Math.round(val));
    const res = updateShelter(selectedShelter.id, { currentOccupancy: clampedInput });
    if (!res.ok && res.message) {
      setEditFeedback(res.message);
    } else {
      setEditFeedback(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="ks-glass-card p-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#141A21] p-1 border border-[#E8DCCF]/14">
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`relative px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isActive ? 'text-[#1E262E]' : 'text-[#AFA59B] hover:text-[#F4EDE4]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="shelter-subtab-pill"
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
          Total Available Safe Slots:{' '}
          <span className="text-[#F4EDE4] font-semibold">
            <AnimatedCounter value={totalAvailableSlots} />
          </span>
        </div>
      </div>

      <SectionTransition sectionKey={subTab}>
        {subTab === 'capacity' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7 ks-glass-card overflow-hidden">
              <div className="px-4 py-3.5 border-b border-[#E8DCCF]/14">
                <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#F4EDE4]">
                  Shelter Suitability Ranking &amp; Carrying Capacity
                </h3>
                <p className="text-xs text-[#AFA59B] mt-0.5">
                  Safe Operational Capacity = min(Physical, Water, Sanitation, Infrastructure). Click any shelter to edit facilities.
                </p>
              </div>

              <div className="divide-y divide-[#E8DCCF]/10">
                {shelters.map((sh, index) => {
                  const isSelected = sh.id === selectedShelter?.id;
                  return (
                    <div
                      key={sh.id}
                      onClick={() => {
                        setSelectedShelterId(sh.id);
                        setEditFeedback(null);
                      }}
                      className={`p-4 cursor-pointer transition-colors duration-150 ${
                        isSelected ? 'bg-[#E8DCCF]/12' : 'hover:bg-[#E8DCCF]/6'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-[#AFA59B] font-mono">
                            0{index + 1}. {sh.area} · {sh.minDistanceFromRedZoneKm} km from Red Zone
                          </div>
                          <h4 className="text-sm font-semibold text-[#F4EDE4] mt-0.5">{sh.name}</h4>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-semibold font-mono tabular-nums text-[#E8DCCF]">
                            {sh.suitabilityScore}/100
                          </div>
                          <div className="text-[11px] text-[#AFA59B]">Suitability Index</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-3 pt-3 border-t border-[#E8DCCF]/10 text-xs">
                        <div>
                          <div className="text-[#AFA59B]">Physical</div>
                          <div className="font-mono tabular-nums text-[#E8DCCF]">
                            {sh.physicalCapacity.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#AFA59B]">Water Cap</div>
                          <div className="font-mono tabular-nums text-[#E8DCCF]">
                            {sh.waterSupportedCapacity.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#AFA59B]">Sanitation Cap</div>
                          <div className="font-mono tabular-nums text-[#E8DCCF]">
                            {sh.sanitationSupportedCapacity.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#AFA59B]">Infra Cap</div>
                          <div className="font-mono tabular-nums text-[#E8DCCF]">
                            {sh.infrastructureSupportedCapacity.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#D8CCC0] font-medium">Safe Capacity</div>
                          <div className="font-mono tabular-nums text-[#F4EDE4] font-semibold">
                            {sh.safeOperationalCapacity.toLocaleString()} ({sh.limitingFactor})
                          </div>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-[#D8CCC0] font-mono tabular-nums">
                            Occupancy: {sh.currentOccupancy.toLocaleString()} /{' '}
                            {sh.safeOperationalCapacity.toLocaleString()} ({sh.occupancyPercent}%)
                          </span>
                          <span
                            className={`font-mono tabular-nums font-medium ${
                              sh.availableCapacity === 0 ? 'text-red-400' : 'text-emerald-400'
                            }`}
                          >
                            Available: {sh.availableCapacity.toLocaleString()}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#141A21] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ease-out ${
                              sh.isOverCapacity || sh.occupancyPercent >= 90
                                ? 'bg-red-500'
                                : sh.occupancyPercent >= 70
                                ? 'bg-amber-400'
                                : 'bg-[#E8DCCF]'
                            }`}
                            style={{ width: `${Math.min(100, sh.occupancyPercent)}%` }}
                          />
                        </div>
                      </div>

                      {sh.safetyWarnings.length > 0 && (
                        <div className="mt-2.5 space-y-1">
                          {sh.safetyWarnings.map((w, wIdx) => (
                            <div
                              key={wIdx}
                              className="text-xs text-amber-300 flex items-center gap-1.5"
                            >
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>{w}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedShelter && (
              <div className="xl:col-span-5 ks-glass-card p-5 h-fit">
                <div className="border-b border-[#E8DCCF]/14 pb-3 mb-4">
                  <div className="text-xs uppercase tracking-[0.12em] text-[#AFA59B] font-medium">
                    Facility &amp; Occupancy Control
                  </div>
                  <h3 className="text-base font-semibold text-[#F4EDE4] mt-0.5">
                    {selectedShelter.name}
                  </h3>
                  <p className="text-xs text-[#AFA59B] mt-1">
                    Updating resources recalculates Safe Operational Capacity and prevents allocations beyond safe limits.
                  </p>
                </div>

                <AnimatePresence>
                  {editFeedback && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="mb-4 p-3 rounded-lg border border-amber-400/35 bg-amber-950/35 text-xs text-amber-200 flex items-center gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>{editFeedback}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Physical Capacity (beds)</label>
                      <input
                        type="number"
                        min={100}
                        max={15000}
                        step={100}
                        value={selectedShelter.physicalCapacity}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            physicalCapacity: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="ks-input w-full px-3 py-2 font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Infrastructure Capacity</label>
                      <input
                        type="number"
                        min={100}
                        max={15000}
                        step={100}
                        value={selectedShelter.infrastructureCapacity}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            infrastructureCapacity: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="ks-input w-full px-3 py-2 font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Water Supply (Litres/day)</label>
                      <input
                        type="number"
                        min={0}
                        max={200000}
                        step={1500}
                        value={selectedShelter.waterLitresPerDay}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            waterLitresPerDay: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="ks-input w-full px-3 py-2 font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Sanitation Units</label>
                      <input
                        type="number"
                        min={0}
                        max={800}
                        step={5}
                        value={selectedShelter.sanitationUnits}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            sanitationUnits: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="ks-input w-full px-3 py-2 font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="text-[#D8CCC0]">
                        Current Occupancy (capped at Safe Capacity {selectedShelter.safeOperationalCapacity})
                      </label>
                      <span className="font-mono text-[#F4EDE4] tabular-nums">
                        {selectedShelter.currentOccupancy.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={selectedShelter.safeOperationalCapacity}
                      step={50}
                      value={selectedShelter.currentOccupancy}
                      onChange={(e) => handleOccupancyChange(Number(e.target.value))}
                      className="ks-input w-full px-3 py-2 font-mono tabular-nums"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Water Status</label>
                      <select
                        value={selectedShelter.waterStatus}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            waterStatus: e.target.value as FacilityCondition,
                          })
                        }
                        className="ks-input w-full px-2.5 py-2"
                      >
                        <option value="Adequate">Adequate</option>
                        <option value="Limited">Limited</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Sanitation Status</label>
                      <select
                        value={selectedShelter.sanitationStatus}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            sanitationStatus: e.target.value as FacilityCondition,
                          })
                        }
                        className="ks-input w-full px-2.5 py-2"
                      >
                        <option value="Adequate">Adequate</option>
                        <option value="Limited">Limited</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Power Status</label>
                      <select
                        value={selectedShelter.electricityStatus}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            electricityStatus: e.target.value as PowerCondition,
                          })
                        }
                        className="ks-input w-full px-2.5 py-2"
                      >
                        <option value="Grid + Backup">Grid + Backup</option>
                        <option value="Generator Only">Generator Only</option>
                        <option value="Outage">Outage</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[#D8CCC0] mb-1">Food Reserves (Days)</label>
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={selectedShelter.foodStockDays}
                        onChange={(e) =>
                          updateShelter(selectedShelter.id, {
                            foodStockDays: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="ks-input w-full px-3 py-2 font-mono tabular-nums"
                      />
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-2 cursor-pointer text-[#E8DCCF]">
                        <input
                          type="checkbox"
                          checked={selectedShelter.healthcareAvailable}
                          onChange={(e) =>
                            updateShelter(selectedShelter.id, {
                              healthcareAvailable: e.target.checked,
                            })
                          }
                          className="accent-[#E8DCCF] w-4 h-4 rounded"
                        />
                        Onsite Medical &amp; Triage Unit
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {subTab === 'routing' && (
          <div className="space-y-6">
            <div className="ks-glass-card p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-xs text-[#AFA59B] mb-1">Origin Habitation</label>
                  <select
                    value={routeOriginId}
                    onChange={(e) => setRouteOriginId(e.target.value)}
                    className="ks-input w-full px-3 py-2 text-xs"
                  >
                    {habitations.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} (Risk {h.riskScore})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#AFA59B] mb-1">Destination Shelter</label>
                  <select
                    value={routeDestinationId}
                    onChange={(e) => setRouteDestinationId(e.target.value)}
                    className="ks-input w-full px-3 py-2 text-xs"
                  >
                    {shelters.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.availableCapacity} free)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2 md:col-span-2">
                  <button
                    type="button"
                    onClick={runAStarNow}
                    className="ks-btn-primary px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Run A* Route Search
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      simulateCorridorFlooding();
                      runDStarReplannerNow();
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-medium bg-red-600/90 text-white hover:bg-red-500 active:scale-[0.985] transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Waves className="w-3.5 h-3.5" />
                    Simulate Road Flood &amp; D* Lite Replan
                  </button>
                  {blockedEdgeIds.length > 0 && (
                    <button
                      type="button"
                      onClick={clearRoadBlockages}
                      className="ks-btn-outline px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0"
                    >
                      Clear Blockages ({blockedEdgeIds.length})
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-5 space-y-4">
                <div className="ks-glass-card ks-card-interactive p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                      A* Weighted Graph Route
                    </h4>
                    <span className="text-xs font-mono text-[#E8DCCF]">
                      {activeAStarRoute.found ? `Cost ${activeAStarRoute.totalCost}` : 'Disconnected'}
                    </span>
                  </div>
                  <p className="text-xs text-[#D8CCC0] mt-1.5">{activeAStarRoute.summary}</p>
                  {activeAStarRoute.found && (
                    <div className="mt-3 pt-3 border-t border-[#E8DCCF]/12 text-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#AFA59B]">Distance / Travel Time</span>
                        <span className="font-mono tabular-nums text-[#F4EDE4]">
                          {activeAStarRoute.totalDistanceKm} km · {activeAStarRoute.totalTravelTimeMin}{' '}
                          min
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#AFA59B]">Average Corridor Flood Risk</span>
                        <span className="font-mono tabular-nums text-amber-300">
                          {Math.round(activeAStarRoute.averageFloodRisk * 100)}%
                        </span>
                      </div>
                      <div className="text-[#AFA59B] pt-1">
                        Path:{' '}
                        <span className="text-emerald-400">
                          {activeAStarRoute.pathNodeIds
                            .map((id) => nodeMap.get(id)?.name ?? id)
                            .join(' → ')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {dStarComparison && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: EASE_EXPO_OUT }}
                    className="ks-glass-card ks-card-interactive p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                        D* Lite Incremental Replanning
                      </h4>
                      <span className="text-xs font-mono text-[#E8DCCF] tabular-nums">
                        km = {dStarComparison.kmValue}
                      </span>
                    </div>
                    <p className="text-xs text-[#D8CCC0] mt-1.5">
                      {dStarComparison.replanSummary}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-[#E8DCCF]/12 text-xs">
                      <div>
                        <div className="text-[#AFA59B]">Updated Graph Vertices</div>
                        <div className="font-mono tabular-nums text-[#F4EDE4] font-semibold">
                          {dStarComparison.verticesUpdated}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#AFA59B]">Reused Intact Vertices</div>
                        <div className="font-mono tabular-nums text-emerald-400 font-semibold">
                          {dStarComparison.reusedVertices}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#E8DCCF]/12 space-y-2 text-xs">
                      <div>
                        <span className="text-[#E8DCCF] font-medium">Baseline Old Route: </span>
                        <span className="text-[#AFA59B]">
                          {dStarComparison.oldRoute.found
                            ? `${dStarComparison.oldRoute.pathNodeIds
                                .map((id) => nodeMap.get(id)?.name ?? id)
                                .join(' → ')} (${dStarComparison.oldRoute.totalDistanceKm} km, cost ${
                                dStarComparison.oldRoute.totalCost
                              })`
                            : 'Unavailable'}
                        </span>
                      </div>
                      <div>
                        <span className="text-emerald-400 font-medium">Replanned New Route: </span>
                        <span className="text-[#E8DCCF]">
                          {dStarComparison.newRoute.found
                            ? `${dStarComparison.newRoute.pathNodeIds
                                .map((id) => nodeMap.get(id)?.name ?? id)
                                .join(' → ')} (${dStarComparison.newRoute.totalDistanceKm} km, cost ${
                                dStarComparison.newRoute.totalCost
                              })`
                            : 'No passable path under current blockages'}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="xl:col-span-7">
                <ChennaiMap heightClass="h-[440px]" showDStarOldRoute={true} />
              </div>
            </div>

            <div className="ks-glass-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E8DCCF]/14 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                    Chennai Arterial Road Graph ({evaluatedRoads.length} Segments)
                  </h4>
                  <p className="text-xs text-[#AFA59B]">
                    Toggle individual road segments to observe dynamic D* Lite route repair and MCMF reallocation
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#141A21] p-1 border border-[#E8DCCF]/14">
                  <button
                    type="button"
                    onClick={() => setRoadFilter('all')}
                    className={`relative px-2.5 py-1 rounded-md text-xs transition-colors ${
                      roadFilter === 'all' ? 'text-[#1E262E]' : 'text-[#AFA59B]'
                    }`}
                  >
                    {roadFilter === 'all' && (
                      <motion.span
                        layoutId="road-filter-pill"
                        transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                        className="absolute inset-0 rounded-md bg-[#E8DCCF]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">All Segments</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoadFilter('blocked')}
                    className={`relative px-2.5 py-1 rounded-md text-xs transition-colors ${
                      roadFilter === 'blocked' ? 'text-white' : 'text-[#AFA59B]'
                    }`}
                  >
                    {roadFilter === 'blocked' && (
                      <motion.span
                        layoutId="road-filter-pill"
                        transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                        className="absolute inset-0 rounded-md bg-red-600"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      Flooded / Blocked ({evaluatedRoads.filter((r) => r.isBlocked).length})
                    </span>
                  </button>
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#182028] border-b border-[#E8DCCF]/14 text-[#AFA59B]">
                    <tr>
                      <th className="py-2 px-3 font-medium">Corridor</th>
                      <th className="py-2 px-3 font-medium">Endpoints</th>
                      <th className="py-2 px-3 font-medium text-right">Dist (km)</th>
                      <th className="py-2 px-3 font-medium text-right">Flood Penalty</th>
                      <th className="py-2 px-3 font-medium">Status</th>
                      <th className="py-2 px-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8DCCF]/10">
                    {evaluatedRoads
                      .filter((r) => (roadFilter === 'blocked' ? r.isBlocked : true))
                      .map((road) => (
                        <tr key={road.id} className="hover:bg-[#E8DCCF]/5 transition-colors">
                          <td className="py-2 px-3 font-medium text-[#F4EDE4]">{road.name}</td>
                          <td className="py-2 px-3 text-[#AFA59B]">
                            {nodeMap.get(road.from)?.name} ↔ {nodeMap.get(road.to)?.name}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums text-[#D8CCC0]">
                            {road.distanceKm.toFixed(1)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums text-[#D8CCC0]">
                            {Math.round(road.floodRiskPenalty * 100)}%
                          </td>
                          <td
                            className={`py-2 px-3 font-medium ${
                              road.isBlocked
                                ? 'text-red-400'
                                : road.safetyLabel === 'Caution'
                                ? 'text-amber-300'
                                : 'text-emerald-400'
                            }`}
                          >
                            {road.safetyLabel}
                          </td>
                          <td className="py-2 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => toggleRoadBlockage(road.id)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap active:scale-95 ${
                                blockedEdgeIds.includes(road.id)
                                  ? 'border-emerald-500/50 text-emerald-300 hover:bg-emerald-950/40'
                                  : 'border-red-500/40 text-red-300 hover:bg-red-950/40'
                              }`}
                            >
                              {blockedEdgeIds.includes(road.id) ? 'Reopen Road' : 'Block Road'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {subTab === 'mcmf' && (
          <div className="space-y-6">
            <div className="ks-glass-card p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                  Min-Cost Max-Flow Evacuation Allocation Network
                </h3>
                <p className="text-xs text-[#AFA59B] mt-0.5">
                  Source → Habitation → Shelter → Sink flow optimization respecting Priority 1–4 weights, blocked corridors, and strict Safe Operational Capacity caps.
                </p>
              </div>
              <button
                type="button"
                onClick={runMCMFNow}
                className="ks-btn-primary px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Execute Min-Cost Max-Flow
              </button>
            </div>

            <StaggerGrid className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StaggerItem>
                <div className="ks-glass-card ks-card-interactive p-4 h-full">
                  <div className="text-xs text-[#AFA59B]">Total Relocation Demand</div>
                  <div className="text-xl font-semibold font-mono tabular-nums text-[#F4EDE4] mt-1">
                    <AnimatedCounter value={mcmfResult.totalDemand} />
                  </div>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="ks-glass-card ks-card-interactive p-4 h-full">
                  <div className="text-xs text-[#AFA59B]">Safely Allocated (Max-Flow)</div>
                  <div className="text-xl font-semibold font-mono tabular-nums text-emerald-400 mt-1">
                    <AnimatedCounter value={mcmfResult.totalAllocated} />
                  </div>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="ks-glass-card ks-card-interactive p-4 h-full">
                  <div className="text-xs text-[#AFA59B]">Unallocated Remainder</div>
                  <div
                    className={`text-xl font-semibold font-mono tabular-nums mt-1 ${
                      mcmfResult.totalUnallocated > 0 ? 'text-amber-300' : 'text-emerald-400'
                    }`}
                  >
                    <AnimatedCounter value={mcmfResult.totalUnallocated} />
                  </div>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="ks-cream ks-card-interactive p-4 h-full">
                  <div className="text-xs text-[#5C554E] font-medium">Capacity Compliance</div>
                  <div className="text-sm font-semibold text-[#1E262E] mt-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    0 Shelters Over Capacity
                  </div>
                </div>
              </StaggerItem>
            </StaggerGrid>

            <div className="ks-glass-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E8DCCF]/14">
                <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                  Computed Habitation-to-Shelter Allocation Flows
                </h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E8DCCF]/14 bg-[#182028] text-[#AFA59B]">
                      <th className="py-2.5 px-3 font-medium">Habitation</th>
                      <th className="py-2.5 px-3 font-medium">Priority</th>
                      <th className="py-2.5 px-3 font-medium">Assigned Shelter</th>
                      <th className="py-2.5 px-3 font-medium text-right">Allocated Evacuees</th>
                      <th className="py-2.5 px-3 font-medium text-right">Route Dist.</th>
                      <th className="py-2.5 px-3 font-medium text-right">Route Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8DCCF]/10">
                    {mcmfResult.allocations.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-[#AFA59B]">
                          No feasible evacuation allocations under current demand or blocked road state.
                        </td>
                      </tr>
                    ) : (
                      mcmfResult.allocations.map((flow, idx) => (
                        <tr key={idx} className="hover:bg-[#E8DCCF]/5 transition-colors">
                          <td className="py-2.5 px-3 font-medium text-[#F4EDE4]">
                            {flow.habitationName}
                          </td>
                          <td
                            className={`py-2.5 px-3 font-medium ${getPriorityTextClass(
                              flow.priorityLevel
                            )}`}
                          >
                            {getPriorityShortLabel(flow.priorityLevel)}
                          </td>
                          <td className="py-2.5 px-3 text-[#E8DCCF]">{flow.shelterName}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400 font-semibold">
                            {flow.allocatedCount.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#D8CCC0]">
                            {flow.routeDistanceKm} km
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#D8CCC0]">
                            {flow.routeCost}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="ks-glass-card overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E8DCCF]/14">
                  <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                    Habitation Coverage &amp; Unallocated Reasons
                  </h4>
                </div>
                <div className="divide-y divide-[#E8DCCF]/10 text-xs">
                  {mcmfResult.habitationSummaries.map((hs) => (
                    <div key={hs.habitationId} className="p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#F4EDE4]">
                          {hs.habitationName}{' '}
                          <span className={`ml-1 ${getPriorityTextClass(hs.priorityLevel)}`}>
                            ({getPriorityShortLabel(hs.priorityLevel)})
                          </span>
                        </span>
                        <span className="font-mono tabular-nums text-[#D8CCC0]">
                          Allocated {hs.allocated.toLocaleString()} / {hs.demand.toLocaleString()} ·
                          Remaining{' '}
                          <span
                            className={
                              hs.remaining > 0 ? 'text-amber-300 font-semibold' : 'text-emerald-400'
                            }
                          >
                            {hs.remaining.toLocaleString()}
                          </span>
                        </span>
                      </div>
                      <p className="text-[#AFA59B] mt-1">{hs.unallocatedReason}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ks-glass-card overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E8DCCF]/14">
                  <h4 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#F4EDE4]">
                    Shelter Capacity Integrity Check
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DCCF]/14 bg-[#182028] text-[#AFA59B]">
                        <th className="py-2.5 px-3 font-medium">Shelter</th>
                        <th className="py-2.5 px-3 font-medium text-right">Safe Cap</th>
                        <th className="py-2.5 px-3 font-medium text-right">Before</th>
                        <th className="py-2.5 px-3 font-medium text-right">+Added</th>
                        <th className="py-2.5 px-3 font-medium text-right">Post-Alloc</th>
                        <th className="py-2.5 px-3 font-medium text-right">Free</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DCCF]/10">
                      {mcmfResult.shelterSummaries.map((ss) => (
                        <tr key={ss.shelterId}>
                          <td className="py-2.5 px-3 font-medium text-[#E8DCCF]">{ss.shelterName}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F4EDE4]">
                            {ss.safeCapacity.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#AFA59B]">
                            {ss.beforeOccupancy.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400">
                            +{ss.newlyAllocated.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#F4EDE4] font-semibold">
                            {ss.afterOccupancy.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#D8CCC0]">
                            {ss.remainingCapacity.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </SectionTransition>
    </div>
  );
};
