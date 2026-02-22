(function() {
    // vscode is acquired in the inline script in index.html

    // Ensure data exists
    if (!data || data.length === 0) {
        document.getElementById('chart').innerHTML = '<p>No TODOs found.</p>';
        return;
    }

    function render() {
        d3.select("#chart svg").remove();

        const width = window.innerWidth;
        const height = window.innerHeight;

        const svg = d3.select("#chart")
            .append("svg")
            .attr("width", width)
            .attr("height", height)
            .attr("viewBox", [0, 0, width, height]);

        // Transform flat list to hierarchy
        // Root -> Files
        const root = d3.hierarchy({
            name: "root",
            children: data
        })
        .sum(d => d.comments ? d.comments.length : 0)
        .sort((a, b) => b.value - a.value);

        const pack = d3.pack()
            .size([width, height])
            .padding(3);

        const nodes = pack(root).leaves();

        const color = d3.scaleSequential(d3.interpolateOranges)
            .domain([0, d3.max(nodes, d => d.value) || 10]);

        const g = svg.append("g");

        const node = g.selectAll("g")
            .data(nodes)
            .join("g")
            .attr("transform", d => `translate(${d.x},${d.y})`);

        node.append("circle")
            .attr("r", d => d.r)
            .style("fill", d => color(d.value))
            .style("stroke", "var(--vscode-editor-foreground)")
            .style("stroke-opacity", 0.1)
            .style("cursor", "pointer")
            .on("click", (event, d) => {
                const comment = d.data.comments[0];
                vscode.postMessage({
                    command: 'openFile',
                    fsPath: d.data.fsPath,
                    line: comment.line,
                    col: comment.col
                });
            });

        node.append("title")
            .text(d => `${d.data.relativePath}\n${d.value} items`);

        // Labels for large enough circles
        node.filter(d => d.r > 20)
            .append("text")
            .attr("dy", "0.3em")
            .style("text-anchor", "middle")
            .text(d => d.data.relativePath.split('/').pop().substring(0, d.r / 3))
            .style("font-size", d => Math.min(12, d.r / 2) + "px")
            .style("fill", "var(--vscode-editor-foreground)") // Use editor foreground
            .style("pointer-events", "none");
    }

    render();

    window.addEventListener('resize', render);

    document.getElementById('exportBtn').addEventListener('click', () => {
        const svg = document.querySelector("#chart svg");
        if (svg) {
            if (!svg.getAttribute('xmlns')) {
                svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
            }
            vscode.postMessage({
                command: 'exportSvg',
                svg: svg.outerHTML
            });
        }
    });
})();
