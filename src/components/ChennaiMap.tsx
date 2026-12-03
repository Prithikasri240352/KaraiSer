import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, MapPin, ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAazhisentra } from '../context/AazhisentraContext';
import { getRiskColorHex } from '../utils/riskStyles';
import { EASE_EXPO_OUT } from './MotionPrimitives';

interface ChennaiMapProps {
  heightClass?: string;
  showDStarOldRoute?: boolean;
  onSelectHabitation?: (habitationId: string) => void;
  onSelectShelter?: (shelterId: string) => void;
}

export const ChennaiMap: React.FC<ChennaiMapProps> = ({
  heightClass = 'h-[440px]',
  showDStarOldRoute = false,
  onSelectHabitation,
  onSelectShelter,
}) => {
  const {
    habitations,
    shelters,
    roadNodes,
    evaluatedRoads,
    activeAStarRoute,
    dStarComparison,
    toggleRoadBlockage,
  } = useAazhisentra();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [viewMode, setViewMode] = useState<'leaflet' | 'schematic'>('leaflet');
  const [tileErrorCount, setTileErrorCount] = useState(0);

  useEffect(() => {
    if (viewMode !== 'leaflet' || !mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [13.025, 80.21],
      zoom: 11,
      zoomControl: true,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    });

    tileLayer.on('tileerror', () => {
      setTileErrorCount((c) => c + 1);
    });

    tileLayer.addTo(map);
    const layerGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, [viewMode]);

  useEffect(() => {
    if (tileErrorCount >= 4 && viewMode === 'leaflet') {
      setViewMode('schematic');
    }
  }, [tileErrorCount, viewMode]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || viewMode !== 'leaflet') return;

    group.clearLayers();
    const nodeMap = new Map(roadNodes.map((n) => [n.id, n]));

    const activeRouteEdgeSet = new Set(
      (showDStarOldRoute && dStarComparison ? dStarComparison.newRoute : activeAStarRoute).pathEdgeIds
    );
    const oldRouteEdgeSet = new Set(
      showDStarOldRoute && dStarComparison ? dStarComparison.oldRoute.pathEdgeIds : []
    );

    for (const edge of evaluatedRoads) {
      const n1 = nodeMap.get(edge.from);
      const n2 = nodeMap.get(edge.to);
      if (!n1 || !n2) continue;

      const isActive = activeRouteEdgeSet.has(edge.id);
      const isOld = oldRouteEdgeSet.has(edge.id);

      let color = '#64707C';
      let weight = 2.5;
      let dashArray: string | undefined;
      let opacity = 0.72;

      if (edge.isBlocked) {
        color = '#EF4444';
        weight = 3.5;
        dashArray = '6, 6';
        opacity = 0.95;
      } else if (isActive) {
        color = '#22C55E';
        weight = 5;
        opacity = 1;
      } else if (isOld) {
        color = '#E8DCCF';
        weight = 3.5;
        dashArray = '5, 5';
        opacity = 0.92;
      } else if (edge.safetyLabel === 'Caution') {
        color = '#F59E0B';
        weight = 2.8;
        opacity = 0.78;
      }

      const line = L.polyline(
        [
          [n1.lat, n1.lng],
          [n2.lat, n2.lng],
        ],
        { color, weight, dashArray, opacity }
      );

      line.bindTooltip(
        `${edge.name} (${edge.distanceKm} km · ${edge.safetyLabel}) — Click to toggle blockage`,
        { sticky: true }
      );
      line.on('click', () => toggleRoadBlockage(edge.id));
      line.addTo(group);
    }

    for (const node of roadNodes) {
      if (node.kind !== 'junction') continue;
      L.circleMarker([node.lat, node.lng], {
        radius: 3.5,
        color: '#8F867D',
        fillColor: '#1C252E',
        fillOpacity: 1,
        weight: 1.5,
      })
        .bindTooltip(node.name)
        .addTo(group);
    }

    for (const hab of habitations) {
      if (hab.isRedZone || hab.riskScore >= 60) {
        const radiusM = hab.isRedZone ? 1650 : 1150;
        const haloColor = hab.isRedZone ? '#EF4444' : '#F97316';
        L.circle([hab.lat, hab.lng], {
          radius: radiusM,
          color: haloColor,
          weight: 1.2,
          opacity: 0.65,
          fillColor: haloColor,
          fillOpacity: hab.isRedZone ? 0.19 : 0.12,
        }).addTo(group);
      }
    }

    for (const hab of habitations) {
      const hex = getRiskColorHex(hab.riskCategory);
      const marker = L.circleMarker([hab.lat, hab.lng], {
        radius: hab.isRedZone ? 9.5 : 8,
        color: '#1C252E',
        weight: 2,
        fillColor: hex,
        fillOpacity: 0.95,
      });

      marker.bindPopup(`
        <div style="min-width:210px;font-size:12px;line-height:1.45;">
          <div style="font-weight:700;font-size:13px;margin-bottom:4px;color:#F4EDE4;">${hab.name} (${hab.zoneCode})</div>
          <div style="color:${hex};font-weight:600;margin-bottom:6px;">${hab.riskCategory} · Risk ${hab.riskScore}/100</div>
          <div>Flood Depth: <strong>${hab.effectiveFloodDepthM.toFixed(2)} m</strong> · Rain: <strong>${hab.effectiveRainfallMmHr} mm/hr</strong></div>
          <div>Vulnerability: <strong>${hab.vulnerabilityScore}/100</strong></div>
          <div>Priority: <strong>${hab.priorityLabel}</strong></div>
          <div>Relocation Demand: <strong>${hab.relocationDemand.toLocaleString()}</strong></div>
        </div>
      `);
      marker.on('click', () => onSelectHabitation?.(hab.id));
      marker.addTo(group);
    }

    for (const sh of shelters) {
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:21px;height:21px;border-radius:6px;background:#E8DCCF;border:2px solid #1E262E;display:flex;align-items:center;justify-content:center;color:#1E262E;font-weight:700;font-size:11px;box-shadow:0 2px 6px rgba(0,0,0,0.65);">S</div>`,
        iconSize: [21, 21],
        iconAnchor: [10, 10],
      });

      const marker = L.marker([sh.lat, sh.lng], { icon });
      marker.bindPopup(`
        <div style="min-width:220px;font-size:12px;line-height:1.45;">
          <div style="font-weight:700;font-size:13px;margin-bottom:4px;color:#F4EDE4;">${sh.name}</div>
          <div>Safe Capacity: <strong>${sh.safeOperationalCapacity.toLocaleString()}</strong> (Limiting: ${sh.limitingFactor})</div>
          <div>Occupancy: <strong>${sh.currentOccupancy.toLocaleString()}</strong> · Available: <strong>${sh.availableCapacity.toLocaleString()}</strong></div>
          <div>Suitability: <strong>${sh.suitabilityScore}/100</strong> · Water: ${sh.waterStatus}</div>
        </div>
      `);
      marker.on('click', () => onSelectShelter?.(sh.id));
      marker.addTo(group);
    }
  }, [
    viewMode,
    habitations,
    shelters,
    roadNodes,
    evaluatedRoads,
    activeAStarRoute,
    dStarComparison,
    showDStarOldRoute,
    toggleRoadBlockage,
    onSelectHabitation,
    onSelectShelter,
  ]);

  const project = useMemo(() => {
    const minLat = 12.885;
    const maxLat = 13.245;
    const minLng = 80.04;
    const maxLng = 80.355;
    const width = 820;
    const height = 460;

    return (lat: number, lng: number) => {
      const x = ((lng - minLng) / (maxLng - minLng)) * (width - 80) + 40;
      const y = height - (((lat - minLat) / (maxLat - minLat)) * (height - 60) + 30);
      return { x, y };
    };
  }, []);

  const nodeMap = useMemo(() => new Map(roadNodes.map((n) => [n.id, n])), [roadNodes]);
  const activeRouteEdgeSet = useMemo(
    () =>
      new Set(
        (showDStarOldRoute && dStarComparison ? dStarComparison.newRoute : activeAStarRoute)
          .pathEdgeIds
      ),
    [showDStarOldRoute, dStarComparison, activeAStarRoute]
  );
  const oldRouteEdgeSet = useMemo(
    () => new Set(showDStarOldRoute && dStarComparison ? dStarComparison.oldRoute.pathEdgeIds : []),
    [showDStarOldRoute, dStarComparison]
  );

  return (
    <div className="ks-glass-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E8DCCF]/14 bg-[#182028]/90">
        <div className="flex items-center gap-2 text-xs text-[#D8CCC0]">
          <MapPin className="w-3.5 h-3.5 text-[#E8DCCF]" />
          <span className="font-semibold text-[#F4EDE4] uppercase tracking-[0.06em]">
            Chennai District Flood &amp; Evacuation Map
          </span>
          <span className="text-[#7D746B]" aria-hidden="true">·</span>
          <span className="text-[#AFA59B]">Click any road segment to toggle flood blockage</span>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-[#141A21] p-1 border border-[#E8DCCF]/14">
          <button
            type="button"
            onClick={() => setViewMode('leaflet')}
            className={`relative px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'leaflet' ? 'text-[#1E262E]' : 'text-[#AFA59B] hover:text-[#F4EDE4]'
            }`}
          >
            {viewMode === 'leaflet' && (
              <motion.span
                layoutId="map-mode-pill"
                transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                className="absolute inset-0 rounded-md bg-[#E8DCCF]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">OSM Leaflet</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('schematic')}
            className={`relative px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              viewMode === 'schematic' ? 'text-[#1E262E]' : 'text-[#AFA59B] hover:text-[#F4EDE4]'
            }`}
          >
            {viewMode === 'schematic' && (
              <motion.span
                layoutId="map-mode-pill"
                transition={{ duration: 0.22, ease: EASE_EXPO_OUT }}
                className="absolute inset-0 rounded-md bg-[#E8DCCF]"
                aria-hidden="true"
              />
            )}
            <Layers className="relative z-10 w-3 h-3" />
            <span className="relative z-10">Vector Schematic</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {viewMode === 'leaflet' ? (
          <motion.div
            key="view-leaflet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`relative w-full ${heightClass} aazhi-dark-tiles`}
          >
            <div ref={mapContainerRef} className="w-full h-full z-0" />
            {tileErrorCount > 0 && (
              <div className="absolute top-2 right-2 z-[500] rounded-lg bg-[#1C252E]/95 border border-[#E8DCCF]/25 px-2.5 py-1 text-xs text-[#F4EDE4] flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Map tiles limited — Vector Schematic available</span>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="view-schematic"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`relative w-full ${heightClass} bg-[#182028] overflow-hidden`}
          >
            <svg viewBox="0 0 820 460" className="w-full h-full select-none">
              <path
                d="M 650 0 L 820 0 L 820 460 L 635 460 Q 655 320 675 215 Q 690 120 715 0 Z"
                fill="#222E3A"
                opacity="0.9"
              />
              <path
                d="M 635 460 Q 655 320 675 215 Q 690 120 715 0"
                fill="none"
                stroke="rgba(232,220,207,0.28)"
                strokeWidth="1.5"
              />
              <text x="725" y="235" fill="#C9BEB2" fontSize="10.5" opacity="0.65" fontWeight="600">
                BAY OF BENGAL
              </text>

              <path
                d="M 70 395 Q 260 365 440 318 Q 560 285 655 292"
                fill="none"
                stroke="#5C6670"
                strokeWidth="2.5"
                opacity="0.55"
              />
              <path
                d="M 140 85 Q 350 92 520 72 Q 615 62 695 52"
                fill="none"
                stroke="#5C6670"
                strokeWidth="2.2"
                opacity="0.55"
              />

              {evaluatedRoads.map((edge) => {
                const n1 = nodeMap.get(edge.from);
                const n2 = nodeMap.get(edge.to);
                if (!n1 || !n2) return null;
                const p1 = project(n1.lat, n1.lng);
                const p2 = project(n2.lat, n2.lng);
                const isActive = activeRouteEdgeSet.has(edge.id);
                const isOld = oldRouteEdgeSet.has(edge.id);

                let stroke = '#495460';
                let strokeWidth = 2;
                let dash: string | undefined;
                if (edge.isBlocked) {
                  stroke = '#EF4444';
                  strokeWidth = 3;
                  dash = '6 5';
                } else if (isActive) {
                  stroke = '#22C55E';
                  strokeWidth = 4.5;
                } else if (isOld) {
                  stroke = '#E8DCCF';
                  strokeWidth = 3;
                  dash = '4 4';
                } else if (edge.safetyLabel === 'Caution') {
                  stroke = '#F59E0B';
                  strokeWidth = 2.4;
                }

                return (
                  <g
                    key={edge.id}
                    onClick={() => toggleRoadBlockage(edge.id)}
                    className="cursor-pointer transition-opacity hover:opacity-80"
                  >
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={dash}
                      strokeLinecap="round"
                    />
                    <title>{`${edge.name} (${edge.distanceKm} km · ${edge.safetyLabel}) — Click to toggle blockage`}</title>
                  </g>
                );
              })}

              {roadNodes
                .filter((n) => n.kind === 'junction')
                .map((n) => {
                  const pt = project(n.lat, n.lng);
                  return (
                    <circle
                      key={n.id}
                      cx={pt.x}
                      cy={pt.y}
                      r={3.5}
                      fill="#1C252E"
                      stroke="#8F867D"
                      strokeWidth={1.5}
                    >
                      <title>{n.name}</title>
                    </circle>
                  );
                })}

              {habitations.map((hab) => {
                const pt = project(hab.lat, hab.lng);
                const hex = getRiskColorHex(hab.riskCategory);
                return (
                  <g
                    key={hab.id}
                    onClick={() => onSelectHabitation?.(hab.id)}
                    className="cursor-pointer"
                  >
                    {(hab.isRedZone || hab.riskScore >= 60) && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hab.isRedZone ? 30 : 21}
                        fill={hex}
                        fillOpacity={hab.isRedZone ? 0.18 : 0.1}
                        stroke={hex}
                        strokeOpacity={0.55}
                        strokeWidth={1}
                      />
                    )}
                    <circle cx={pt.x} cy={pt.y} r={7.5} fill={hex} stroke="#1C252E" strokeWidth={2} />
                    <text
                      x={pt.x + 11}
                      y={pt.y + 4}
                      fill="#F4EDE4"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {hab.name} ({hab.riskScore})
                    </text>
                  </g>
                );
              })}

              {shelters.map((sh) => {
                const pt = project(sh.lat, sh.lng);
                return (
                  <g
                    key={sh.id}
                    onClick={() => onSelectShelter?.(sh.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - 8}
                      y={pt.y - 8}
                      width={16}
                      height={16}
                      rx={4}
                      fill="#E8DCCF"
                      stroke="#1E262E"
                      strokeWidth={1.5}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 3.5}
                      textAnchor="middle"
                      fill="#1E262E"
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      S
                    </text>
                    <text x={pt.x + 12} y={pt.y + 4} fill="#DFD2C3" fontSize="10.5" fontWeight="500">
                      {sh.area} Shelter
                    </text>
                  </g>
                );
              })}
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 border-t border-[#E8DCCF]/14 bg-[#182028]/90 text-xs text-[#D8CCC0]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
          Critical Red Zone (80–100)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" />
          Very High / High (40–79)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" />
          Moderate (20–39)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
          Low (0–19)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#E8DCCF] border border-[#1E262E] inline-block" />
          Safe Shelter
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-emerald-400 inline-block" />
          Active Safe Route
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-red-500 inline-block border-b border-dashed border-red-400" />
          Blocked / Flooded Road
        </span>
      </div>
    </div>
  );
};
