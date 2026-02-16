import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const MindMap = ({ data, onUpdate }) => {
    const svgRef = useRef(null);
    const wrapperRef = useRef(null);
    // Use ref to access latest data inside D3 event handlers without closures
    const dataRef = useRef(data);
    const simulationRef = useRef(null);
    const gRef = useRef(null);

    // Keep dataRef in sync with props
    useEffect(() => {
        dataRef.current = data;
    }, [data]);

    // Helper to clean D3 data (circular refs) before sending to parent/socket
    const cleanData = (d3Data) => {
        return {
            nodes: d3Data.nodes.map(n => ({
                id: n.id,
                text: n.text,
                x: n.x,
                y: n.y,
                color: n.color
            })),
            links: d3Data.links.map(l => ({
                source: l.source.id || l.source,
                target: l.target.id || l.target
            }))
        };
    };

    // D3 Initialization (Once)
    useEffect(() => {
        if (!svgRef.current || !wrapperRef.current) return;

        const width = wrapperRef.current.clientWidth;
        const height = wrapperRef.current.clientHeight;

        const svg = d3.select(svgRef.current)
            .attr('width', width)
            .attr('height', height)
            .style('background-color', '#f8f9fa');

        svg.selectAll('*').remove();

        const g = svg.append('g');
        gRef.current = g;

        const zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
                g.attr('transform', event.transform);
            });

        svg.call(zoom);
        svg.call(zoom.transform, d3.zoomIdentity.translate(width/2, height/2).scale(0.8));

        // Background click handler
        svg.on('click', function(event) {
            if (event.target === svg.node()) {
                const transform = d3.zoomTransform(svg.node());
                const [x, y] = d3.pointer(event);
                const gx = (x - transform.x) / transform.k;
                const gy = (y - transform.y) / transform.k;

                const newNode = {
                    id: `node-${Date.now()}`,
                    text: 'New Node',
                    x: gx,
                    y: gy,
                    color: '#69b3a2'
                };

                const currentData = dataRef.current;
                const newData = {
                    ...currentData,
                    nodes: [...currentData.nodes, newNode]
                };
                onUpdate(cleanData(newData));
            }
        });

        return () => {
            svg.on('click', null);
            svg.selectAll('*').remove();
        };
        // We only want this to run once on mount.
        // onUpdate is stable if useCallback is used in parent.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // D3 Update Loop
    useEffect(() => {
        if (!gRef.current || !wrapperRef.current) return;

        const g = gRef.current;
        const { nodes, links } = data;

        if (simulationRef.current) simulationRef.current.stop();

        // Create new simulation
        const simulation = d3.forceSimulation(nodes)
            .force('link', d3.forceLink(links).id(d => d.id).distance(100))
            .force('charge', d3.forceManyBody().strength(-400))
            .force('center', d3.forceCenter(0, 0).strength(0.05))
            .force('collide', d3.forceCollide(60));

        simulationRef.current = simulation;

        // Draw Links
        const link = g.selectAll('.link')
            .data(links, d => (d.source.id || d.source) + "-" + (d.target.id || d.target))
            .join('line')
            .attr('class', 'link')
            .attr('stroke', '#999')
            .attr('stroke-width', 2);

        // Draw Nodes
        const node = g.selectAll('.node')
            .data(nodes, d => d.id)
            .join('g')
            .attr('class', 'node')
            .call(d3.drag()
                .on('start', (event, d) => {
                    if (!event.active) simulation.alphaTarget(0.3).restart();
                    d.fx = d.x;
                    d.fy = d.y;
                })
                .on('drag', (event, d) => {
                    d.fx = event.x;
                    d.fy = event.y;
                })
                .on('end', (event, d) => {
                    if (!event.active) simulation.alphaTarget(0);
                    d.fx = null;
                    d.fy = null;

                    const currentData = dataRef.current;
                    const updatedNodes = currentData.nodes.map(n =>
                        n.id === d.id ? { ...n, x: d.x, y: d.y } : n
                    );
                    // D3 mutates d.x/d.y in place, so 'nodes' in currentData might already be updated if reference is shared?
                    // But we map over it to be safe and trigger React state update.
                    onUpdate(cleanData({ ...currentData, nodes: updatedNodes }));
                }));

        // Visuals
        node.selectAll('circle')
            .data(d => [d])
            .join('circle')
            .attr('r', 30)
            .attr('fill', d => d.color || '#69b3a2')
            .attr('stroke', '#fff')
            .attr('stroke-width', 2);

        node.selectAll('text')
            .data(d => [d])
            .join('text')
            .text(d => d.text)
            .attr('dy', 4)
            .attr('text-anchor', 'middle')
            .style('pointer-events', 'none')
            .style('user-select', 'none')
            .style('font-family', 'sans-serif')
            .style('font-size', '12px');

        // Events
        node.on('dblclick', (event, d) => {
            event.stopPropagation();
            const newText = prompt('Edit node text:', d.text);
            if (newText !== null) {
                const currentData = dataRef.current;
                const updatedNodes = currentData.nodes.map(n =>
                    n.id === d.id ? { ...n, text: newText } : n
                );
                onUpdate(cleanData({ ...currentData, nodes: updatedNodes }));
            }
        });

        node.on('contextmenu', (event, d) => {
            event.preventDefault();
            if(confirm(`Delete node "${d.text}"?`)) {
                 const currentData = dataRef.current;
                 const updatedNodes = currentData.nodes.filter(n => n.id !== d.id);
                 const updatedLinks = currentData.links.filter(l =>
                     (l.source.id || l.source) !== d.id && (l.target.id || l.target) !== d.id
                 );
                 onUpdate(cleanData({ nodes: updatedNodes, links: updatedLinks }));
            }
        });

        let selectedNode = null;
        node.on('click', (event, d) => {
             event.stopPropagation();
             if (event.shiftKey) {
                 if (selectedNode && selectedNode.id !== d.id) {
                     const currentData = dataRef.current;
                     // Prevent duplicate links?
                     const exists = currentData.links.some(l =>
                         ((l.source.id === selectedNode.id && l.target.id === d.id) ||
                          (l.source.id === d.id && l.target.id === selectedNode.id))
                     );

                     if (!exists) {
                         const newLink = { source: selectedNode.id, target: d.id };
                         onUpdate(cleanData({ ...currentData, links: [...currentData.links, newLink] }));
                         selectedNode = null;
                     }
                 } else {
                     selectedNode = d;
                 }
             }
        });

        simulation.on('tick', () => {
            link
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);

            node
                .attr('transform', d => `translate(${d.x},${d.y})`);
        });

        return () => simulation.stop();

    }, [data, onUpdate]);

    return (
        <div ref={wrapperRef} style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
            <svg ref={svgRef} style={{ width: '100%', height: '100%', display: 'block' }}></svg>
            <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(255,255,255,0.9)', padding: '10px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.2)', pointerEvents: 'none' }}>
                <strong>Controls:</strong>
                <ul style={{ margin: '5px 0', paddingLeft: '20px', fontSize: '12px' }}>
                    <li><strong>Drag</strong> to move nodes</li>
                    <li><strong>Click background</strong> to add node</li>
                    <li><strong>Double-click node</strong> to edit text</li>
                    <li><strong>Right-click node</strong> to delete</li>
                    <li><strong>Shift+Click two nodes</strong> to connect</li>
                </ul>
            </div>
        </div>
    );
};

export default MindMap;
