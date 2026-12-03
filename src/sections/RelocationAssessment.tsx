import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AnimatedCounter, EASE_EXPO_OUT, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SimulationBar } from '../components/SimulationBar';
import { useAazhisentra } from '../context/AazhisentraContext';
import { PriorityLevel } from '../types/aazhisentra';
import { getPriorityTextClass, getRiskTextClass } from '../utils/riskStyles';

export const RelocationAssessment: React.FC = () => {
  const { habitations, shelters } = useAazhisentra();
  const [priorityFilter, setPriorityFilter] = useState<'all' | PriorityLevel>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const shelterMap = useMemo(() => new Map(shelters.map((s) => [s.id, s])), [shelters]);

  const filtered = useMemo(() => {
    return [...habitations]
      .sort(
        (a, b) =>
          a.priorityLevel - b.priorityLevel ||
          b.vulnerabilityScore - a.vulnerabilityScore ||
          b.riskScore - a.riskScore
      )
      .filter((h) => {
        if (priorityFilter !== 'all' && h.priorityLevel !== priorityFilter) return false;
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          return h.name.toLowerCase().includes(q) || h.zoneCode.toLowerCase().includes(q);
        }
        return true;
      });
  }, [habitations, priorityFilter, searchTerm]);

  const priorityCounts = useMemo(
    () => ({
      p1: habitations.filter((h) => h.priorityLevel === 1).length,
      p2: habitations.filter((h) => h.priorityLevel === 2).length,
      p3: habitations.filter((h) => h.priorityLevel === 3).length,
      p4: habitations.filter((h) => h.priorityLevel === 4).length,
    }),
    [habitations]
  );

  const filterOptions: { id: 'all' | PriorityLevel; label: string; hoverClass: string }[] = [
    { id: 'all', label: `All (${habitations.length})`, hoverClass: 'hover:text-[#F4EDE4]' },
    { id: 1, label: `P1 Immediate (${priorityCounts.p1})`, hoverClass: 'hover:text-red-300' },
    { id: 2, label: `P2 Urgent (${priorityCounts.p2})`, hoverClass: 'hover:text-orange-300' },
    { id: 3, label: `P3 Planned (${priorityCounts.p3})`, hoverClass: 'hover:text-amber-300' },
    { id: 4, label: `P4 Monitoring (${priorityCounts.p4})`, hoverClass: 'hover:text-emerald-300' },
  ];

  return (
    <div className="space-y-6">
      <SimulationBar />

      <div className="ks-glass-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#141A21] p-1 border border-[#E8DCCF]/14">
          {filterOptions.map((opt) => {
            const active = priorityFilter === opt.id;
            return (
              <button
                key={String(opt.id)}
                type="button"
                onClick={() => setPriorityFilter(opt.id)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#1E262E]' : `text-[#AFA59B] ${opt.hoverClass}`
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="priority-filter-pill"
                    transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                    className="absolute inset-0 rounded-lg bg-[#E8DCCF] shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter by habitation or zone code..."
          className="ks-input px-3 py-1.5 text-xs w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="ks-glass-card p-8 text-center"
        >
          <div className="text-sm font-medium text-[#F4EDE4]">No habitations match this filter</div>
          <p className="text-xs text-[#AFA59B] mt-1">
            Clear the search filter or select All Priorities to inspect all 8 Chennai habitations.
          </p>
          <button
            type="button"
            onClick={() => {
              setPriorityFilter('all');
              setSearchTerm('');
            }}
            className="ks-btn-primary mt-4 px-4 py-2 text-xs font-semibold"
          >
            Reset Filters
          </button>
        </motion.div>
      ) : (
        <StaggerGrid
          key={`${priorityFilter}-${searchTerm}`}
          className="ks-glass-card divide-y divide-[#E8DCCF]/12 overflow-hidden"
          staggerDelay={0.03}
        >
          {filtered.map((hab, idx) => {
            const recShelter = hab.recommendedShelterId
              ? shelterMap.get(hab.recommendedShelterId)
              : null;

            return (
              <StaggerItem key={hab.id}>
                <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start transition-colors duration-150 hover:bg-[#E8DCCF]/[0.03]">
                  <div className="lg:col-span-4">
                    <div className="text-xs text-[#AFA59B] font-mono tabular-nums">
                      0{idx + 1}. {hab.zoneCode}
                    </div>
                    <div className="flex items-baseline justify-between gap-2 mt-1">
                      <h4 className="text-base font-semibold text-[#F4EDE4]">{hab.name}</h4>
                      <span className={`text-xs font-semibold ${getPriorityTextClass(hab.priorityLevel)}`}>
                        {hab.priorityLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#E8DCCF]/12 text-xs">
                      <div>
                        <div className="text-[#AFA59B]">Vulnerability</div>
                        <div className="text-sm font-semibold font-mono tabular-nums text-[#F4EDE4] mt-0.5">
                          <AnimatedCounter value={hab.vulnerabilityScore} />/100
                        </div>
                      </div>
                      <div>
                        <div className="text-[#AFA59B]">Hazard Risk</div>
                        <div
                          className={`text-sm font-semibold font-mono tabular-nums mt-0.5 ${getRiskTextClass(
                            hab.riskCategory
                          )}`}
                        >
                          <AnimatedCounter value={hab.riskScore} />/100
                        </div>
                      </div>
                      <div>
                        <div className="text-[#AFA59B]">Evacuee Demand</div>
                        <div className="text-sm font-semibold font-mono tabular-nums text-[#F4EDE4] mt-0.5">
                          <AnimatedCounter value={hab.relocationDemand} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 text-xs">
                    <div>
                      <div className="text-[#AFA59B]">Flood Exposure</div>
                      <div className="font-mono tabular-nums text-[#F4EDE4] font-medium">
                        {hab.effectiveFloodDepthM.toFixed(2)} m
                      </div>
                    </div>
                    <div>
                      <div className="text-[#AFA59B]">Pop. Density</div>
                      <div className="font-mono tabular-nums text-[#F4EDE4] font-medium">
                        {hab.populationDensity.toLocaleString()}/km²
                      </div>
                    </div>
                    <div>
                      <div className="text-[#AFA59B]">Elderly Cohort</div>
                      <div className="font-mono tabular-nums text-[#F4EDE4] font-medium">
                        {hab.vulnerableCounts.elderly.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#AFA59B]">Children Cohort</div>
                      <div className="font-mono tabular-nums text-[#F4EDE4] font-medium">
                        {hab.vulnerableCounts.children.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#AFA59B]">Persons w/ Disab.</div>
                      <div className="font-mono tabular-nums text-[#F4EDE4] font-medium">
                        {hab.vulnerableCounts.pwd.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#AFA59B]">Road / EMS Access</div>
                      <div className="font-mono tabular-nums text-[#F4EDE4] font-medium">
                        {hab.effectiveRoadAccessibility} / {hab.emergencyAccessibility}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-4 ks-cream-inset p-3.5">
                    <div className="text-xs font-semibold text-[#1E262E] mb-1.5">
                      Why Relocation Decision Triggered
                    </div>
                    <ul className="space-y-1 text-xs text-[#4C4640] list-disc pl-4">
                      {hab.priorityReasons.map((reason, rIdx) => (
                        <li key={rIdx}>{reason}</li>
                      ))}
                    </ul>
                    <div className="mt-2.5 pt-2 border-t border-[#1E262E]/12 text-xs text-[#5C554E]">
                      Primary Shelter Target:{' '}
                      <span className="text-[#1E262E] font-semibold">
                        {recShelter
                          ? `${recShelter.name} (${recShelter.availableCapacity.toLocaleString()} slots free)`
                          : 'No reachable shelter with open capacity'}
                      </span>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      )}
    </div>
  );
};
