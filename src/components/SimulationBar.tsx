import React from 'react';
import { CloudRain, RotateCcw, Waves } from 'lucide-react';
import { useAazhisentra } from '../context/AazhisentraContext';
import { DEFAULT_SIMULATION_CONTROLS } from '../data/chennaiData';

export const SimulationBar: React.FC = () => {
  const { simControls, setSimControls } = useAazhisentra();

  const applyPreset = (preset: 'normal' | 'monsoon' | 'cyclone') => {
    if (preset === 'normal') {
      setSimControls(DEFAULT_SIMULATION_CONTROLS);
    } else if (preset === 'monsoon') {
      setSimControls({
        rainfallMultiplier: 1.35,
        additionalRainfallMmHr: 18,
        additionalFloodDepthM: 0.35,
      });
    } else {
      setSimControls({
        rainfallMultiplier: 1.75,
        additionalRainfallMmHr: 42,
        additionalFloodDepthM: 0.75,
      });
    }
  };

  const isNormal =
    Math.abs(simControls.rainfallMultiplier - DEFAULT_SIMULATION_CONTROLS.rainfallMultiplier) <
      0.01 &&
    simControls.additionalRainfallMmHr === DEFAULT_SIMULATION_CONTROLS.additionalRainfallMmHr &&
    Math.abs(simControls.additionalFloodDepthM - DEFAULT_SIMULATION_CONTROLS.additionalFloodDepthM) <
      0.01;

  const isMonsoon =
    Math.abs(simControls.rainfallMultiplier - 1.35) < 0.01 &&
    simControls.additionalRainfallMmHr === 18 &&
    Math.abs(simControls.additionalFloodDepthM - 0.35) < 0.01;

  const isCyclone =
    Math.abs(simControls.rainfallMultiplier - 1.75) < 0.01 &&
    simControls.additionalRainfallMmHr === 42 &&
    Math.abs(simControls.additionalFloodDepthM - 0.75) < 0.01;

  return (
    <div className="ks-glass-card ks-card-interactive p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#F4EDE4]">
            Rainfall &amp; Inundation Simulation Controls
          </h3>
          <p className="text-xs text-[#AFA59B] mt-0.5">
            Adjusting conditions recalculates Red Zones, vulnerability, relocation priority, road risk, and shelter recommendations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyPreset('normal')}
            className={`px-3 py-1.5 text-xs whitespace-nowrap shrink-0 ${
              isNormal ? 'ks-btn-primary font-semibold' : 'ks-btn-outline font-medium'
            }`}
          >
            Baseline Monsoon
          </button>
          <button
            type="button"
            onClick={() => applyPreset('monsoon')}
            className={`px-3 py-1.5 text-xs whitespace-nowrap shrink-0 ${
              isMonsoon ? 'ks-btn-primary font-semibold' : 'ks-btn-outline font-medium'
            }`}
          >
            Northeast Surge
          </button>
          <button
            type="button"
            onClick={() => applyPreset('cyclone')}
            className={`px-3 py-1.5 text-xs whitespace-nowrap shrink-0 ${
              isCyclone ? 'ks-btn-primary font-semibold' : 'ks-btn-outline font-medium'
            }`}
          >
            Extreme Cyclone
          </button>
          <button
            type="button"
            onClick={() => setSimControls(DEFAULT_SIMULATION_CONTROLS)}
            className="group px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#E8DCCF]/16 text-[#C9BEB2] hover:text-[#F4EDE4] hover:border-[#E8DCCF]/40 transition-all flex items-center gap-1 whitespace-nowrap shrink-0 active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-90" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="group">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#D8CCC0] flex items-center gap-1.5">
              <CloudRain className="w-3.5 h-3.5 text-[#E8DCCF] transition-transform duration-200 group-hover:scale-110" />
              Rainfall Intensity Multiplier
            </span>
            <span className="font-mono text-[#F4EDE4] font-semibold tabular-nums">
              {simControls.rainfallMultiplier.toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.2}
            step={0.05}
            value={simControls.rainfallMultiplier}
            onChange={(e) =>
              setSimControls((prev) => ({
                ...prev,
                rainfallMultiplier: parseFloat(e.target.value),
              }))
            }
            aria-label="Rainfall Intensity Multiplier"
            className="w-full accent-[#E8DCCF] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#8F867D] mt-1 font-mono tabular-nums">
            <span>0.5x</span>
            <span>1.0x Base</span>
            <span>2.2x</span>
          </div>
        </div>

        <div className="group">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#D8CCC0] flex items-center gap-1.5">
              <CloudRain className="w-3.5 h-3.5 text-[#E8DCCF] transition-transform duration-200 group-hover:scale-110" />
              Rainfall Anomaly Offset
            </span>
            <span className="font-mono text-[#F4EDE4] font-semibold tabular-nums">
              {simControls.additionalRainfallMmHr >= 0 ? '+' : ''}
              {simControls.additionalRainfallMmHr} mm/hr
            </span>
          </div>
          <input
            type="range"
            min={-30}
            max={90}
            step={2}
            value={simControls.additionalRainfallMmHr}
            onChange={(e) =>
              setSimControls((prev) => ({
                ...prev,
                additionalRainfallMmHr: parseInt(e.target.value, 10),
              }))
            }
            aria-label="Rainfall Anomaly Offset"
            className="w-full accent-[#E8DCCF] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#8F867D] mt-1 font-mono tabular-nums">
            <span>-30 mm/hr</span>
            <span>0</span>
            <span>+90 mm/hr</span>
          </div>
        </div>

        <div className="group">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#D8CCC0] flex items-center gap-1.5">
              <Waves className="w-3.5 h-3.5 text-[#E8DCCF] transition-transform duration-200 group-hover:scale-110" />
              Flood Depth Surge Offset
            </span>
            <span className="font-mono text-[#F4EDE4] font-semibold tabular-nums">
              {simControls.additionalFloodDepthM >= 0 ? '+' : ''}
              {simControls.additionalFloodDepthM.toFixed(2)} m
            </span>
          </div>
          <input
            type="range"
            min={-0.4}
            max={1.5}
            step={0.05}
            value={simControls.additionalFloodDepthM}
            onChange={(e) =>
              setSimControls((prev) => ({
                ...prev,
                additionalFloodDepthM: parseFloat(e.target.value),
              }))
            }
            aria-label="Flood Depth Surge Offset"
            className="w-full accent-[#E8DCCF] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#8F867D] mt-1 font-mono tabular-nums">
            <span>-0.40 m</span>
            <span>0.00 m</span>
            <span>+1.50 m</span>
          </div>
        </div>
      </div>
    </div>
  );
};
