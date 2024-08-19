'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { useRouter } from 'next/navigation'

interface Node {
  id: string
  name: string
  slug: string
}

interface Edge {
  source: string
  target: string
}

interface Props {
  focusId: string
  nodes: Node[]
  edges: Edge[]
}

// D3 simulation mutates nodes by adding x, y, fx, fy — we need a merged type
type SimNode = Node & d3.SimulationNodeDatum

export function DependencyGraph({ focusId, nodes, edges }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (!svgRef.current) return

    const el = svgRef.current
    const width  = el.clientWidth  || 800
    const height = el.clientHeight || 380

    d3.select(el).selectAll('*').remove()

    const connected = new Set<string>([focusId])
    for (const e of edges) {
      if (e.source === focusId) connected.add(e.target)
      if (e.target === focusId) connected.add(e.source)
    }

    const visibleNodes: SimNode[] = nodes
      .filter((n) => connected.has(n.id))
      .map((n) => ({ ...n }))

    const visibleEdges = edges
      .filter((e) => connected.has(e.source) && connected.has(e.target))
      .map((e) => ({ ...e })) // copy so d3 can mutate source/target to object refs

    const nodeById = new Map(visibleNodes.map((n) => [n.id, n]))

    const sim = d3
      .forceSimulation<SimNode>(visibleNodes)
      .force(
        'link',
        d3.forceLink<SimNode, { source: string; target: string }>(visibleEdges)
          .id((d) => d.id)
          .distance(120)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide(40))

    const svg = d3.select(el).attr('viewBox', `0 0 ${width} ${height}`)

    svg.append('defs').append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 -4 8 8')
      .attr('refX', 20)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-4L8,0L0,4')
      .attr('fill', '#1c2a40')

    const link = svg.append('g')
      .selectAll<SVGLineElement, typeof visibleEdges[0]>('line')
      .data(visibleEdges)
      .join('line')
      .attr('stroke', '#1c2a40')
      .attr('stroke-width', 1.5)
      .attr('marker-end', 'url(#arrow)')

    const node = svg.append('g')
      .selectAll<SVGGElement, SimNode>('g')
      .data(visibleNodes)
      .join('g')
      .attr('cursor', 'pointer')
      .on('click', (_, d) => router.push(`/services/${d.slug}`))
      .call(
        d3.drag<SVGGElement, SimNode>()
          .on('start', (event, d) => {
            if (!event.active) sim.alphaTarget(0.3).restart()
            d.fx = d.x
            d.fy = d.y
          })
          .on('drag', (event, d) => {
            d.fx = event.x
            d.fy = event.y
          })
          .on('end', (event, d) => {
            if (!event.active) sim.alphaTarget(0)
            d.fx = null
            d.fy = null
          })
      )

    node.append('circle')
      .attr('r', (d) => d.id === focusId ? 16 : 11)
      .attr('fill', (d) => d.id === focusId ? '#0e7490' : '#1c2a40')
      .attr('stroke', (d) => d.id === focusId ? '#06b6d4' : '#334155')
      .attr('stroke-width', 1.5)

    node.append('text')
      .text((d) => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', 28)
      .attr('fill', '#94a3b8')
      .attr('font-size', 11)
      .attr('font-family', '"JetBrains Mono", monospace')

    sim.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as unknown as SimNode).x ?? 0)
        .attr('y1', (d) => (d.source as unknown as SimNode).y ?? 0)
        .attr('x2', (d) => (d.target as unknown as SimNode).x ?? 0)
        .attr('y2', (d) => (d.target as unknown as SimNode).y ?? 0)
      node.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    return () => { sim.stop() }
  }, [focusId, nodes, edges, router])

  return <svg ref={svgRef} className="w-full h-full" />
}
