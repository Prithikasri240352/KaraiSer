import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { ChennaiMap } from '../components/ChennaiMap';
import { AnimatedCounter, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { SimulationBar } from '../components/SimulationBar';
import { useAazhisentra } from '../context/AazhisentraContext';
import { getPriorityShortLabel, getPriorityTextClass, getRiskTextClass } from '../utils/riskStyles';

export const CommandCentre: React.FC = () => {
  const { habitations, shelters, mcmfResult, setActiveSection, blockedEdgeIds } = useAazhisentra();

  const metrics = useMemo(() => {
    const totalHabitations = habitations.length;
    const criticalRedZones = habitations.filter((h) => h.isRedZone).length;
    const exposedPopulation = habitations
      .filter((h) => h.riskScore >= 40)
      .reduce((sum, h) => sum + h.population, 0);
    const immediateRelocationPop = habitations
      .filter((h) => h.priorityLevel === 1)
      .reduce((sum, h) => sum + h.relocationDemand, 0);
    const totalSafeCapacity = shelters.reduce((sum, s) => sum + s.safeOperationalCapacity, 0);
    const totalOccupancy = shelters.reduce((sum, s) => sum + s.currentOccupancy, 0);
    const allocatedPop = mcmfResult.totalAllocated;

    return {
      totalHabitations,
      criticalRedZones,
      exposedPopulation,
      immediateRelocationPop,
      totalSafeCapacity,
      totalOccupancy,
      allocatedPop,
    };
  }, [habitations, shelters, mcmfResult]);

  const riskDistData = useMemo(() => {
    const cats = [
      { label: 'Critical / Red Zone', fill: '#EF4444' },
      { label: 'Very High', fill: '#F97316' },
      { label: 'High', fill: '#F59E0B' },
      { label: 'Moderate', fill: '#EAB308' },
      { label: 'Low', fill: '#22C55E' },
    ];
    return cats.map((c) => ({
      category: c.label === 'Critical / Red Zone' ? 'Red Zone' : c.label,
      count: habitations.filter((h) => h.riskCategory === c.label).length,
      fill: c.fill,
    }));
  }, [habitations]);

  const vulnerabilityChartData = useMemo(
    () =>
      [...habitations]
        .sort((a, b) => b.riskScore - a.riskScore)
        .map((h) => ({
          name: h.name,
          Risk: h.riskScore,
          Vulnerability: h.vulnerabilityScore,
        })),
    [habitations]
  );

  const shelterChartData = useMemo(
    () =>
      shelters.map((s) => ({
        name: s.area,
        Occupancy: s.currentOccupancy,
        Available: s.availableCapacity,
      })),
    [shelters]
  );

  const rankedHabitations = useMemo(
    () =>
      [...habitations].sort(
        (a, b) => a.priorityLevel - b.priorityLevel || b.riskScore - a.riskScore
      ),
    [habitations]
  );

  const utilizationPercent = Math.round(
    (metrics.totalOccupancy / Math.max(1, metrics.totalSafeCapacity)) * 100
  );

  return (
    <div className="space-y-6">
      {/* Staggered KPI Strip with Animated Counters & Hover Lift */}
      <StaggerGrid className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        <StaggerItem>
          <div className="ks-cream ks-card-interactive p-4 h-full">
            <div className="text-[11px] uppercase tracking-[0.08em] text-[#5C554E] font-medium">
              Monitored Zones
            </div>
            <div className="text-2xl font-semibold text-[#1E262E] font-mono tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.totalHabitations} />
            </div>
            <div className="text-[11px] text-[#5C554E] mt-1">Chennai District</div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-glass-card ks-card-interactive p-4 h-full">
            <div className="text-[11px] uppercase tracking-[0.08em] text-[#AFA59B]">
              Critical Red Zones
            </div>
            <div
              className={`text-2xl font-semibold font-mono tabular-nums mt-1.5 ${
                metrics.criticalRedZones > 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              <AnimatedCounter value={metrics.criticalRedZones} />
            </div>
            <div className="text-[11px] text-[#8F867D] mt-1">Risk Score 80–100</div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-glass-card ks-card-interactive p-4 h-full">
            <div className="text-[11px] uppercase tracking-[0.08em] text-[#AFA59B]">
              Exposed Population
            </div>
            <div className="text-2xl font-semibold text-[#F4EDE4] font-mono tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.exposedPopulation} />
            </div>
            <div className="text-[11px] text-[#8F867D] mt-1">High to Critical Zones</div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-glass-card ks-card-interactive p-4 h-full">
            <div className="text-[11px] uppercase tracking-[0.08em] text-[#AFA59B]">
              Immediate Evacuees
            </div>
            <div className="text-2xl font-semibold text-red-400 font-mono tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.immediateRelocationPop} />
            </div>
            <div className="text-[11px] text-[#8F867D] mt-1">Priority 1 Demand</div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-glass-card ks-card-interactive p-4 h-full">
            <div className="text-[11px] uppercase tracking-[0.08em] text-[#AFA59B]">
              Safe Capacity
            </div>
            <div className="text-2xl font-semibold text-[#F4EDE4] font-mono tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.totalSafeCapacity} />
            </div>
            <div className="text-[11px] text-[#8F867D] mt-1">5 Active Shelters</div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-glass-card ks-card-interactive p-4 h-full">
            <div className="text-[11px] uppercase tracking-[0.08em] text-[#AFA59B]">
              Shelter Occupancy
            </div>
            <div className="text-2xl font-semibold text-[#E8DCCF] font-mono tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.totalOccupancy} />
            </div>
            <div className="text-[11px] text-[#8F867D] mt-1 font-mono tabular-nums">
              <AnimatedCounter value={utilizationPercent} />% utilized
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-cream ks-card-interactive p-4 h-full">
            <div className="text-[11px] uppercase tracking-[0.08em] text-[#5C554E] font-medium">
              Allocated Flow
            </div>
            <div className="text-2xl font-semibold text-emerald-800 font-mono tabular-nums mt-1.5">
              <AnimatedCounter value={metrics.allocatedPop} />
            </div>
            <div className="text-[11px] text-[#5C554E] mt-1 font-mono tabular-nums">
              MCMF of <AnimatedCounter value={mcmfResult.totalDemand} /> demand
            </div>
          </div>
        </StaggerItem>
      </StaggerGrid>

      {/* Simulation Bar */}
      <SimulationBar />

      {/* Primary Visual Anchor: Map + Interactive Priority Watchlist */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8">
          <ChennaiMap heightClass="h-[460px]" />
        </div>

        <div className="xl:col-span-4 ks-glass-card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8DCCF]/14">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#F4EDE4]">
                Relocation Priority Queue
              </h3>
              <p className="text-xs text-[#AFA59B]">
                {blockedEdgeIds.length} road segment(s) blocked
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('relocation-assessment')}
              className="group text-xs text-[#E8DCCF] hover:text-[#F4EDE4] font-medium flex items-center gap-1 whitespace-nowrap shrink-0 underline underline-offset-4 transition-colors"
            >
              Full Assessment
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="divide-y divide-[#E8DCCF]/10 flex-1 overflow-y-auto">
            {rankedHabitations.map((hab) => (
              <button
                key={hab.id}
                type="button"
                onClick={() => setActiveSection('hazard-intelligence')}
                className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-[#E8DCCF]/[0.06] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#F4EDE4]">
                    <span>{hab.name}</span>
                    <span className="text-xs font-mono text-[#8F867D]">{hab.zoneCode}</span>
                  </div>
                  <div className="text-xs text-[#AFA59B] mt-0.5 flex flex-wrap items-center gap-x-2">
                    <span className={getPriorityTextClass(hab.priorityLevel)}>
                      {getPriorityShortLabel(hab.priorityLevel)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Depth {hab.effectiveFloodDepthM.toFixed(2)}m
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Demand {hab.relocationDemand.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div
                    className={`text-base font-semibold font-mono tabular-nums ${getRiskTextClass(
                      hab.riskCategory
                    )}`}
                  >
                    <AnimatedCounter value={hab.riskScore} />
                  </div>
                  <div className="text-[11px] text-[#8F867D]">Risk / 100</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analytics Charts Row with Subtle Hover Lift */}
      <StaggerGrid className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StaggerItem>
          <div className="ks-glass-card ks-card-interactive p-5 h-full">
            <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#F4EDE4]">
              Flood Risk Category Distribution
            </h3>
            <p className="text-xs text-[#AFA59B] mb-4">Habitation count across severity tiers</p>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskDistData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,220,207,0.09)" />
                  <XAxis dataKey="category" tick={{ fill: '#AFA59B', fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#AFA59B', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1C252E',
                      borderColor: 'rgba(232,220,207,0.22)',
                      borderRadius: '10px',
                      color: '#F4EDE4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Habitations" radius={[4, 4, 0, 0]}>
                    {riskDistData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-cream ks-card-interactive p-5 h-full">
            <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#1E262E]">
              Hazard Risk vs. Vulnerability
            </h3>
            <p className="text-xs text-[#5C554E] mb-4">Normalized 0–100 index by habitation</p>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={vulnerabilityChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,38,46,0.12)" />
                  <XAxis dataKey="name" tick={{ fill: '#3A424A', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#3A424A', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1C252E',
                      borderColor: 'rgba(232,220,207,0.22)',
                      borderRadius: '10px',
                      color: '#F4EDE4',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#1E262E' }} />
                  <Bar dataKey="Risk" fill="#1E262E" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Vulnerability" fill="#7D746B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="ks-glass-card ks-card-interactive p-5 h-full">
            <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#F4EDE4]">
              Shelter Occupancy vs. Safe Capacity
            </h3>
            <p className="text-xs text-[#AFA59B] mb-4">
              Constrained by physical, water, sanitation &amp; power limits
            </p>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shelterChartData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,220,207,0.09)" />
                  <XAxis dataKey="name" tick={{ fill: '#AFA59B', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#AFA59B', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1C252E',
                      borderColor: 'rgba(232,220,207,0.22)',
                      borderRadius: '10px',
                      color: '#F4EDE4',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#E8DCCF' }} />
                  <Bar dataKey="Occupancy" stackId="a" fill="#7D746B" />
                  <Bar dataKey="Available" stackId="a" fill="#E8DCCF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </StaggerItem>
      </StaggerGrid>
    </div>
  );
};
