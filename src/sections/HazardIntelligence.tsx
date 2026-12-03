import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChennaiMap } from '../components/ChennaiMap';
import { AnimatedCounter, EASE_EXPO_OUT } from '../components/MotionPrimitives';
import { SimulationBar } from '../components/SimulationBar';
import { useAazhisentra } from '../context/AazhisentraContext';
import { getPriorityShortLabel, getPriorityTextClass, getRiskTextClass } from '../utils/riskStyles';

export const HazardIntelligence: React.FC = () => {
  const { habitations, shelters } = useAazhisentra();
  const [selectedHabId, setSelectedHabId] = useState<string>(habitations[0]?.id ?? 'hab-velachery');

  const sortedHabitations = useMemo(
    () => [...habitations].sort((a, b) => b.riskScore - a.riskScore),
    [habitations]
  );

  const selectedHab = useMemo(
    () => habitations.find((h) => h.id === selectedHabId) ?? sortedHabitations[0],
    [habitations, selectedHabId, sortedHabitations]
  );

  const factorChartData = useMemo(() => {
    if (!selectedHab) return [];
    return [
      { factor: 'Flood Depth (24%)', points: selectedHab.riskFactors.floodDepth },
      { factor: 'Rainfall (22%)', points: selectedHab.riskFactors.rainfall },
      { factor: 'History (14%)', points: selectedHab.riskFactors.historicalFrequency },
      { factor: 'Elevation (14%)', points: selectedHab.riskFactors.elevation },
      { factor: 'Drainage (10%)', points: selectedHab.riskFactors.drainage },
      { factor: 'Pop. Density (8%)', points: selectedHab.riskFactors.populationExposure },
      { factor: 'Water Prox. (8%)', points: selectedHab.riskFactors.waterProximity },
    ];
  }, [selectedHab]);

  const shelterLookup = useMemo(() => new Map(shelters.map((s) => [s.id, s])), [shelters]);

  return (
    <div className="space-y-6">
      <SimulationBar />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 ks-glass-card overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E8DCCF]/14 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#F4EDE4]">
                Red Zone Identification &amp; Weighted Risk Matrix
              </h3>
              <p className="text-xs text-[#AFA59B]">
                Click any habitation row to inspect factor contributions and shelter pairing
              </p>
            </div>
            <div className="text-xs text-[#E8DCCF] font-mono tabular-nums">
              Red Zone Threshold: ≥ 80 / 100
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8DCCF]/14 bg-[#182028] text-[#AFA59B]">
                  <th className="py-2.5 px-3 font-medium">Habitation</th>
                  <th className="py-2.5 px-3 font-medium text-right">Rain (mm/hr)</th>
                  <th className="py-2.5 px-3 font-medium text-right">Depth (m)</th>
                  <th className="py-2.5 px-3 font-medium text-right">Elev (m)</th>
                  <th className="py-2.5 px-3 font-medium text-right">Drainage</th>
                  <th className="py-2.5 px-3 font-medium text-right">Risk Score</th>
                  <th className="py-2.5 px-3 font-medium">Category</th>
                  <th className="py-2.5 px-3 font-medium">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DCCF]/10">
                {sortedHabitations.map((hab) => {
                  const isSelected = hab.id === selectedHab?.id;
                  return (
                    <tr
                      key={hab.id}
                      onClick={() => setSelectedHabId(hab.id)}
                      className={`cursor-pointer transition-colors duration-150 ${
                        isSelected ? 'bg-[#E8DCCF]/14' : 'hover:bg-[#E8DCCF]/6'
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-[#F4EDE4]">{hab.name}</div>
                        <div className="text-[11px] text-[#8F867D]">{hab.primaryWaterBody}</div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#E8DCCF]">
                        {hab.effectiveRainfallMmHr}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#E8DCCF]">
                        {hab.effectiveFloodDepthM.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#C9BEB2]">
                        {hab.elevationM.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#C9BEB2]">
                        {hab.drainageCondition}/100
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums ${getRiskTextClass(
                          hab.riskCategory
                        )}`}
                      >
                        {hab.riskScore}
                      </td>
                      <td className={`py-2.5 px-3 font-medium ${getRiskTextClass(hab.riskCategory)}`}>
                        {hab.riskCategory}
                      </td>
                      <td className={`py-2.5 px-3 font-medium ${getPriorityTextClass(hab.priorityLevel)}`}>
                        {getPriorityShortLabel(hab.priorityLevel)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {selectedHab && (
          <div className="xl:col-span-5 ks-cream ks-card-interactive p-5 flex flex-col justify-between">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedHab.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_EXPO_OUT }}
                className="flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#5C554E] font-mono">
                        {selectedHab.zoneCode} · Water proximity {selectedHab.waterBodyProximityKm} km
                      </div>
                      <h3 className="text-lg font-semibold text-[#1E262E] mt-0.5">
                        {selectedHab.name} Hazard Profile
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-semibold font-mono tabular-nums text-[#1E262E]">
                        <AnimatedCounter value={selectedHab.riskScore} />/100
                      </div>
                      <div
                        className={`text-xs font-semibold ${
                          selectedHab.isRedZone ? 'text-red-700' : 'text-[#5C554E]'
                        }`}
                      >
                        {selectedHab.riskCategory}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-[#1E262E]/14 text-xs">
                    <div>
                      <div className="text-[#5C554E]">Population</div>
                      <div className="font-mono tabular-nums text-[#1E262E] font-semibold mt-0.5">
                        {selectedHab.population.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5C554E]">Road Egress</div>
                      <div className="font-mono tabular-nums text-[#1E262E] font-semibold mt-0.5">
                        {selectedHab.effectiveRoadAccessibility}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5C554E]">Recommended Shelter</div>
                      <div className="text-[#1E262E] font-semibold mt-0.5 truncate">
                        {selectedHab.recommendedShelterId
                          ? shelterLookup.get(selectedHab.recommendedShelterId)?.area ?? 'None'
                          : 'Blocked'}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={factorChartData}
                        layout="vertical"
                        margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,38,46,0.12)" />
                        <XAxis type="number" domain={[0, 25]} tick={{ fill: '#3A424A', fontSize: 10 }} />
                        <YAxis
                          dataKey="factor"
                          type="category"
                          width={118}
                          tick={{ fill: '#1E262E', fontSize: 10.5 }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1C252E',
                            borderColor: 'rgba(232,220,207,0.22)',
                            borderRadius: '10px',
                            color: '#F4EDE4',
                            fontSize: '12px',
                          }}
                        />
                        <Bar
                          dataKey="points"
                          name="Weighted Points"
                          fill="#1E262E"
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#1E262E]/14 text-xs text-[#5C554E]">
                  Historical floods (10 yr):{' '}
                  <span className="font-mono font-semibold text-[#1E262E]">
                    {selectedHab.historicalFloodFrequency} events
                  </span>{' '}
                  · Density:{' '}
                  <span className="font-mono font-semibold text-[#1E262E]">
                    {selectedHab.populationDensity.toLocaleString()}/km²
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      <ChennaiMap heightClass="h-[400px]" onSelectHabitation={(id) => setSelectedHabId(id)} />
    </div>
  );
};
