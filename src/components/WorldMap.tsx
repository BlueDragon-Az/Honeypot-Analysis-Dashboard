import { useMemo } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import worldData from 'world-atlas/countries-110m.json'

export type WorldMapPoint = {
  id: string
  country: string
  code: string
  attacks: number
  severity: 'high' | 'medium' | 'low'
  /** [longitude, latitude] titik pusat daratan utama negara */
  coords?: [number, number]
}

type WorldMapProps = {
  points: WorldMapPoint[]
  highlightedCountry: string | null
  selectedCountry: string | null
  onHoverCountry?: (country: string | null) => void
  onSelectCountry?: (point: WorldMapPoint) => void
  onResetZoom?: () => void
}

const DEFAULT_COORDS: Record<string, [number, number]> = {
  '840': [-98.5, 39.8], // United States
  '643': [95.0, 60.0],  // Russia (daratan utama)
  '792': [35.2, 39.0],  // Turkey
  '704': [108.0, 15.8], // Vietnam
  '076': [-51.9, -14.2], // Brazil
}

function getColor(severity: WorldMapPoint['severity']) {
  if (severity === 'high') return '#DD2020'
  if (severity === 'medium') return '#E1A939'
  return '#23B27B'
}

export default function WorldMap({
  points,
  highlightedCountry,
  selectedCountry,
  onHoverCountry,
  onSelectCountry,
  onResetZoom,
}: WorldMapProps) {
  const { countries, pathGenerator, projection } = useMemo(() => {
    const topo = worldData as unknown as Topology<{
      countries: GeometryCollection
    }>
    const geo = feature(topo, topo.objects.countries)
    const proj = geoNaturalEarth1().scale(155).translate([400, 210])
    const pathGen = geoPath().projection(proj)
    return { countries: geo.features, pathGenerator: pathGen, projection: proj }
  }, [])

  const pointById = useMemo(() => {
    const map = new Map<string, WorldMapPoint>()
    points.forEach((p) => map.set(p.id, p))
    return map
  }, [points])

  // Hitung posisi [x, y] tiap titik marker dengan projection
  const resolvedPoints = useMemo(() => {
    return points
      .map((item) => {
        const coord = item.coords ?? DEFAULT_COORDS[item.id]
        let xy: [number, number] | null = null

        if (coord) {
          const projected = projection(coord)
          if (projected && !Number.isNaN(projected[0]) && !Number.isNaN(projected[1])) {
            xy = projected
          }
        }

        if (!xy) {
          const feat = countries.find((c) => String(c.id) === item.id)
          if (feat) {
            const c = pathGenerator.centroid(feat)
            if (!Number.isNaN(c[0]) && !Number.isNaN(c[1])) {
              xy = c
            }
          }
        }

        return xy ? { ...item, x: xy[0], y: xy[1] } : null
      })
      .filter((p): p is WorldMapPoint & { x: number; y: number } => p !== null)
  }, [points, projection, countries, pathGenerator])

  // Auto-zoom ke negara yang dipilih (pakai koordinat titik marker kalau ada)
  const zoomTransform = useMemo(() => {
    if (!selectedCountry) {
      return { tx: 0, ty: 0, scale: 1 }
    }

    const activePoint = resolvedPoints.find((p) => p.country === selectedCountry)
    if (!activePoint) return { tx: 0, ty: 0, scale: 1 }

    const feat = countries.find((c) => String(c.id) === activePoint.id)
    const cx = activePoint.x
    const cy = activePoint.y
    let scale = 2.6

    if (feat) {
      const [[x0, y0], [x1, y1]] = pathGenerator.bounds(feat)
      const dx = Math.max(x1 - x0, 20)
      const dy = Math.max(y1 - y0, 20)
      const rawScale = 0.48 / Math.max(dx / 800, dy / 400)
      scale = Math.min(3.8, Math.max(1.9, rawScale))
    }

    const tx = 400 - scale * cx
    const ty = 200 - scale * cy

    return { tx, ty, scale }
  }, [selectedCountry, resolvedPoints, countries, pathGenerator])

  const invScale = 1 / zoomTransform.scale

  return (
    <div className="relative rounded-xl border border-card bg-[#140A0A] p-3">
      {selectedCountry && onResetZoom && (
        <button
          type="button"
          onClick={onResetZoom}
          className="absolute right-4 top-4 z-10 rounded-md border border-card bg-[#241414]/90 px-2.5 py-1 text-[11px] font-medium text-acceent transition-colors hover:border-acceent hover:text-primary cursor-pointer"
        >
          Reset Zoom
        </button>
      )}

      <svg
        viewBox="0 0 800 400"
        className="h-56 sm:h-64 w-full select-none overflow-hidden"
        role="img"
        aria-label="World attack origin map"
      >
        <g transform={`translate(${zoomTransform.tx}, ${zoomTransform.ty}) scale(${zoomTransform.scale})`}>
          {/* Garis benua & negara */}
          <g>
            {countries.map((country, i) => {
              const id = String(country.id ?? i)
              const matched = pointById.get(id)
              const isSelected = matched && selectedCountry === matched.country
              const isHighlighted = matched && highlightedCountry === matched.country
              const d = pathGenerator(country) || ''
              const dimmed = Boolean(selectedCountry && !isSelected)

              return (
                <path
                  key={id + i}
                  d={d}
                  onMouseEnter={() => matched && onHoverCountry?.(matched.country)}
                  onMouseLeave={() => matched && onHoverCountry?.(null)}
                  onClick={() => matched && onSelectCountry?.(matched)}
                  fill={isHighlighted || isSelected ? '#F0E6E6' : matched ? '#E2B69E' : '#F0E6E6'}
                  fillOpacity={
                    dimmed
                      ? 0.05
                      : isSelected || isHighlighted
                        ? 0.42
                        : matched
                          ? 0.24
                          : 0.12
                  }
                  stroke="#F0E6E6"
                  strokeOpacity={
                    dimmed
                      ? 0.15
                      : isSelected || isHighlighted
                        ? 0.95
                        : matched
                          ? 0.7
                          : 0.35
                  }
                  strokeWidth={(isSelected || isHighlighted ? 1.2 : 0.7) * invScale}
                  className={matched ? 'cursor-pointer' : ''}
                />
              )
            })}
          </g>

          {/* Titik serangan */}
          <g>
            {resolvedPoints.map((item) => {
              const color = getColor(item.severity)
              const isSelected = selectedCountry === item.country
              const isHighlighted = highlightedCountry === item.country
              const dimmed = Boolean(selectedCountry && !isSelected)

              return (
                <g
                  key={item.id}
                  transform={`translate(${item.x}, ${item.y}) scale(${invScale})`}
                  onMouseEnter={() => onHoverCountry?.(item.country)}
                  onMouseLeave={() => onHoverCountry?.(null)}
                  onClick={() => onSelectCountry?.(item)}
                  opacity={dimmed ? 0.3 : 1}
                  className="cursor-pointer"
                >
                  <circle
                    r={isHighlighted || isSelected ? 16 : 11}
                    fill={color}
                    opacity={isHighlighted || isSelected ? 0.3 : 0.18}
                  />
                  <circle
                    r={isHighlighted || isSelected ? 7.5 : 5}
                    fill={color}
                    stroke="#F0E6E6"
                    strokeWidth={isHighlighted || isSelected ? 1.8 : 1.1}
                  />
                  {(isHighlighted || isSelected) && (
                    <g transform="translate(0, -15)">
                      <rect
                        x="-48"
                        y="-14"
                        width="96"
                        height="18"
                        rx="4"
                        fill="#241414"
                        stroke="#E2B69E"
                        strokeOpacity="0.6"
                      />
                      <text
                        textAnchor="middle"
                        y="-2"
                        fill="#F0E6E6"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {item.code}: {item.attacks.toLocaleString()}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}
          </g>
        </g>
      </svg>

      {/* Legenda bawah peta */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-card/70 pt-2 text-[11px] text-muted">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#DD2020]" /> High
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#E1A939]" /> Medium
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#23B27B]" /> Low
          </span>
        </div>
        <span>
          {selectedCountry
            ? `Focused on ${selectedCountry} (click again to reset)`
            : 'Click the country to focus'}
        </span>
      </div>
    </div>
  )
}