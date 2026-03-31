import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { DailyStepData } from '../utils/dataProcessing';

interface ActivityHeatmapProps {
  data: DailyStepData[];
}

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    const cellSize = 12;
    const cellGap = 2;
    const yearHeight = 7 * (cellSize + cellGap) + 20;
    const width = 53 * (cellSize + cellGap) + 40;
    const height = yearHeight;

    svg.attr('width', width).attr('height', height);

    // Group data by year? For now, assume single year or latest year.
    // Or just plot everything relative to start date.

    // Let's use d3.timeWeek and d3.timeDay to position cells.
    const parseDate = d3.timeParse('%Y-%m-%d');
    const formatDay = d3.timeFormat('%w');
    const formatWeek = d3.timeFormat('%U');

    // Determine max steps for color scale
    const maxSteps = d3.max(data, d => d.steps) || 10000;
    const colorScale = d3.scaleSequential(d3.interpolateGreens)
      .domain([0, maxSteps]);

    const tooltip = d3.select('body').append('div')
      .attr('class', 'd3-tooltip')
      .style('position', 'absolute')
      .style('visibility', 'hidden')
      .style('background', '#fff')
      .style('padding', '5px')
      .style('border', '1px solid #ccc')
      .style('border-radius', '4px')
      .style('font-size', '12px');

    // Create a group for the heatmap
    const g = svg.append('g')
      .attr('transform', 'translate(30, 20)');

    // Render cells
    g.selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('width', cellSize)
      .attr('height', cellSize)
      .attr('x', d => {
        const date = new Date(d.date);
        // Calculate week index relative to year start or data start
        // Using d3.timeWeek.count(d3.timeYear(date), date) gives week of year
        return d3.timeWeek.count(d3.timeYear(date), date) * (cellSize + cellGap);
      })
      .attr('y', d => {
        const date = new Date(d.date);
        return date.getDay() * (cellSize + cellGap);
      })
      .attr('fill', d => colorScale(d.steps))
      .attr('rx', 2)
      .attr('ry', 2)
      .on('mouseover', (event, d) => {
        tooltip.style('visibility', 'visible')
          .text(`${d.date}: ${d.steps} steps`);
        d3.select(event.currentTarget).attr('stroke', '#000');
      })
      .on('mousemove', (event) => {
        tooltip.style('top', (event.pageY - 10) + 'px')
          .style('left', (event.pageX + 10) + 'px');
      })
      .on('mouseout', (event) => {
        tooltip.style('visibility', 'hidden');
        d3.select(event.currentTarget).attr('stroke', 'none');
      });

    // Add Day labels
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    g.selectAll('.day-label')
      .data(days)
      .enter()
      .append('text')
      .text(d => d)
      .attr('x', -25)
      .attr('y', (d, i) => i * (cellSize + cellGap) + cellSize / 1.5)
      .style('font-size', '9px')
      .style('fill', '#666');

    // Add Month labels? (simplified for now)

    return () => {
        tooltip.remove();
    };
  }, [data]);

  return <svg ref={svgRef}></svg>;
};
