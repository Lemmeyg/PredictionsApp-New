'use client'

import { useState } from 'react'
import { tieOffset, type PositionPoint } from '@/lib/predictions/positions'
import { PLAYER_PALETTE } from './chart-palette'

export interface PositionSeries {
  playerId: string
  displayName: string
  initials: string | null
  points: PositionPoint[]
}

const CHART_WIDTH = 800
const CHART_HEIGHT = 340
// The top and bottom margins leave room for the nudged initials when several
// players are level in 1st or last place.
const MARGIN = { top: 36, right: 60, bottom: 44, left: 40 }
const PLOT_WIDTH = CHART_WIDTH - MARGIN.left - MARGIN.right
const PLOT_HEIGHT = CHART_HEIGHT - MARGIN.top - MARGIN.bottom
// How far apart level players are drawn: close for lines, wider for initials
// so the text stays readable.
const LINE_SPACING = 5
const LABEL_SPACING = 12
const TOOLTIP_WIDTH = 190

function ordinal(position: number): string {
  const lastTwo = position % 100
  if (lastTwo >= 11 && lastTwo <= 13) return `${position}th`
  return `${position}${['th', 'st', 'nd', 'rd'][position % 10] ?? 'th'}`
}

export function LeaguePositionChart({
  series,
  roundNumbers,
}: {
  series: PositionSeries[]
  roundNumbers: number[]
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)

  if (roundNumbers.length === 0) {
    return (
      <div className="border border-gray-700 rounded-lg p-8 text-center text-muted-foreground">
        No completed rounds yet — check back after the first round of matches finishes.
      </div>
    )
  }

  const positions = series.map((_player, index) => index + 1)

  const xForIndex = (index: number) =>
    roundNumbers.length <= 1
      ? MARGIN.left
      : MARGIN.left + (index / (roundNumbers.length - 1)) * PLOT_WIDTH
  const yForPosition = (position: number) =>
    MARGIN.top + ((position - 1) / Math.max(1, series.length - 1)) * PLOT_HEIGHT
  const yForPoint = (point: PositionPoint, spacing: number) =>
    yForPosition(point.position) + tieOffset(point.tieIndex, point.tieCount, spacing)

  const labelInterval = Math.max(1, Math.ceil(roundNumbers.length / 12))
  const isLabelled = (index: number) =>
    index === 0 || index === roundNumbers.length - 1 || index % labelInterval === 0

  const moveToClientX = (clientX: number, svg: SVGSVGElement) => {
    const rect = svg.getBoundingClientRect()
    const xInViewBox = (clientX - rect.left) * (CHART_WIDTH / rect.width)
    const relative = (xInViewBox - MARGIN.left) / PLOT_WIDTH
    const index = Math.round(relative * (roundNumbers.length - 1))
    setHoveredIndex(Math.min(roundNumbers.length - 1, Math.max(0, index)))
  }

  const handlePointer = (event: React.PointerEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement
    if (svg) moveToClientX(event.clientX, svg)
  }

  const handleKeyDown = (event: React.KeyboardEvent<SVGSVGElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      setHoveredIndex((current) => Math.min(roundNumbers.length - 1, (current ?? -1) + 1))
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setHoveredIndex((current) =>
        current === null ? roundNumbers.length - 1 : Math.max(0, current - 1)
      )
    } else if (event.key === 'Escape') {
      setHoveredIndex(null)
    }
  }

  // Colour is fixed to each player's place in `series`, so it is captured
  // before any re-ordering below.
  const players = series.map((player, index) => ({
    ...player,
    color: PLAYER_PALETTE[index % PLAYER_PALETTE.length],
    initialsLabel: player.initials ?? player.displayName.slice(0, 2).toUpperCase(),
  }))
  // The highlighted player is drawn last so their line sits on top.
  const drawOrder = [...players].sort(
    (a, b) => Number(a.playerId === highlightedId) - Number(b.playerId === highlightedId)
  )

  const tooltipRows =
    hoveredIndex !== null
      ? players
          .flatMap((player) => {
            const point = player.points[hoveredIndex]
            return point ? [{ ...player, point }] : []
          })
          .sort((a, b) => a.point.position - b.point.position)
      : []

  const crosshairX = hoveredIndex !== null ? xForIndex(hoveredIndex) : null
  const tooltipHeight = tooltipRows.length * 18 + 28
  const tooltipFlipsLeft = crosshairX !== null && crosshairX + 16 + TOOLTIP_WIDTH > CHART_WIDTH
  const tooltipX =
    crosshairX !== null ? (tooltipFlipsLeft ? crosshairX - 16 - TOOLTIP_WIDTH : crosshairX + 16) : 0

  return (
    <div className="border border-gray-700 rounded-lg p-4">
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label="League position by week for each player"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {positions.map((position) => (
          <g key={position}>
            <line
              x1={MARGIN.left}
              x2={CHART_WIDTH - MARGIN.right}
              y1={yForPosition(position)}
              y2={yForPosition(position)}
              stroke="#2c2c2a"
              strokeWidth={1}
            />
            <text
              x={MARGIN.left - 8}
              y={yForPosition(position)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={11}
              fill="#898781"
            >
              {ordinal(position)}
            </text>
          </g>
        ))}

        {roundNumbers.map((round, index) =>
          isLabelled(index) ? (
            <text
              key={round}
              x={xForIndex(index)}
              y={CHART_HEIGHT - 6}
              textAnchor="middle"
              fontSize={10}
              fill="#898781"
            >
              {round}
            </text>
          ) : null
        )}

        {drawOrder.map((player) => {
          const isHighlighted = player.playerId === highlightedId
          const pathD = player.points
            .map(
              (point, index) =>
                `${index === 0 ? 'M' : 'L'} ${xForIndex(index)} ${yForPoint(point, LINE_SPACING)}`
            )
            .join(' ')
          const lastIndex = player.points.length - 1
          const lastPoint = player.points[lastIndex]

          return (
            <g key={player.playerId} opacity={highlightedId === null || isHighlighted ? 1 : 0.15}>
              <path
                d={pathD}
                fill="none"
                stroke={player.color}
                strokeWidth={isHighlighted ? 4 : 2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {player.points.map((point, index) => (
                <circle
                  key={point.round}
                  cx={xForIndex(index)}
                  cy={yForPoint(point, LINE_SPACING)}
                  r={index === lastIndex ? 4 : 2.5}
                  fill={player.color}
                />
              ))}
              {lastPoint && (
                <text
                  x={xForIndex(lastIndex) + 8}
                  y={yForPoint(lastPoint, LABEL_SPACING)}
                  dominantBaseline="middle"
                  fontSize={11}
                  fontWeight={600}
                  fill="#ffffff"
                >
                  {player.initialsLabel}
                </text>
              )}
            </g>
          )
        })}

        {crosshairX !== null && (
          <line
            x1={crosshairX}
            x2={crosshairX}
            y1={MARGIN.top}
            y2={MARGIN.top + PLOT_HEIGHT}
            stroke="#898781"
            strokeWidth={1}
          />
        )}

        {/* Hover/tap hit area, sits above the lines but below the tooltip */}
        <rect
          x={MARGIN.left}
          y={0}
          width={PLOT_WIDTH}
          height={CHART_HEIGHT}
          fill="transparent"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
        />

        {hoveredIndex !== null && crosshairX !== null && (
          <foreignObject x={tooltipX} y={MARGIN.top} width={TOOLTIP_WIDTH} height={tooltipHeight}>
            <div className="bg-[#1E1E1E] border border-gray-700 rounded-md p-2 text-xs">
              <div className="text-muted-foreground mb-1">Round {roundNumbers[hoveredIndex]}</div>
              {tooltipRows.map((row) => (
                <div key={row.playerId} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-white">
                    <span className="w-6 text-muted-foreground">
                      {ordinal(row.point.position)}
                    </span>
                    <span className="inline-block w-2.5 h-0.5" style={{ backgroundColor: row.color }} />
                    {row.displayName}
                  </span>
                  <span className="text-white font-semibold">{row.point.total}</span>
                </div>
              ))}
            </div>
          </foreignObject>
        )}
      </svg>

      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 justify-center">
        {players.map((player) => (
          <button
            key={player.playerId}
            type="button"
            aria-pressed={player.playerId === highlightedId}
            onClick={() =>
              setHighlightedId((current) => (current === player.playerId ? null : player.playerId))
            }
            className={`flex items-center gap-1.5 text-xs rounded px-1.5 py-0.5 ${
              player.playerId === highlightedId
                ? 'bg-[#1E1E1E] text-white'
                : 'text-muted-foreground hover:text-white'
            }`}
          >
            <span className="inline-block w-2.5 h-0.5" style={{ backgroundColor: player.color }} />
            {player.displayName}
          </button>
        ))}
      </div>
    </div>
  )
}
