import React from "react";

const Flowchart = ({ code }) => {
  const lines = code
    .split("\n")
    .map(line => line.trim())
    .filter(
      line =>
        line &&
        !line.startsWith("#") &&
        !line.startsWith("//") &&
        !line.startsWith("/*") &&
        !line.startsWith("*") &&
        !line.startsWith("*/") &&
        !line.includes("main()") &&
        !line.includes("int main") &&
        line !== "{" &&
        line !== "}" &&
        line !== "return 0;"
    );

  // Parse and classify each line
  const nodes = lines.map(line => {
    if (/if\s*\(.*\)/.test(line)) return { type: "decision", text: line };
    if (/else/.test(line)) return { type: "process", text: "Else Block" };
    if (/for\s*\(.*\)/.test(line)) return { type: "loop", text: line };
    if (/while\s*\(.*\)/.test(line)) return { type: "loop", text: line };
    if (/printf|cout/.test(line)) return { type: "io", text: line };
    if (/scanf|cin/.test(line)) return { type: "io", text: line };
    return { type: "process", text: line };
  });

  const nodeHeight = 80;
  const startY = 40;

  return (
    <div className="flowchart-container">
      <h2 className="flowchart-title">Flowchart</h2>
      <svg
        className="flowchart-svg"
        viewBox={`0 0 500 ${nodes.length * nodeHeight + 200}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Arrowhead marker */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="5"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" className="flowchart-arrow" />
          </marker>
        </defs>

        {/* Start */}
        <rect
          x="180"
          y={startY}
          width="140"
          height="50"
          rx="25"
          ry="25"
          className="flowchart-node"
        />
        <text x="250" y={startY + 30} textAnchor="middle" className="flowchart-text">
          Start
        </text>

        {/* Arrow from Start to first node */}
        {nodes.length > 0 && (
          <line
            x1="250"
            y1={startY + 50}
            x2="250"
            y2={startY + nodeHeight}
            className="flowchart-edge"
            markerEnd="url(#arrowhead)"
          />
        )}

        {/* Dynamic Nodes */}
        {nodes.map((node, i) => {
          const y = startY + (i + 1) * nodeHeight;
          const nextY = startY + (i + 2) * nodeHeight;

          let shape;
          let textY;
          let nodeEndY;

          if (node.type === "decision") {
            shape = (
              <polygon
                points={`250,${y} 330,${y + 40} 250,${y + 80} 170,${y + 40}`}
                className="flowchart-node"
              />
            );
            textY = y + 45;
            nodeEndY = y + 80;
          } else if (node.type === "io") {
            shape = (
              <polygon
                points={`180,${y} 340,${y} 310,${y + 60} 150,${y + 60}`}
                className="flowchart-node"
              />
            );
            textY = y + 35;
            nodeEndY = y + 60;
          } else {
            shape = (
              <rect
                x="180"
                y={y}
                width="140"
                height="50"
                className="flowchart-node"
              />
            );
            textY = y + 30;
            nodeEndY = y + 50;
          }

          return (
            <g key={i}>
              {shape}
              <text
                x="250"
                y={textY}
                textAnchor="middle"
                className="flowchart-text"
              >
                {node.text}
              </text>

              {/* Arrow to next node */}
              {i < nodes.length - 1 && (
                <line
                  x1="250"
                  y1={nodeEndY}
                  x2="250"
                  y2={nextY}
                  className="flowchart-edge"
                  markerEnd="url(#arrowhead)"
                />
              )}
            </g>
          );
        })}

        {/* End Node */}
        <rect
          x="180"
          y={startY + (nodes.length + 1) * nodeHeight}
          width="140"
          height="50"
          rx="25"
          ry="25"
          className="flowchart-node"
        />
        <text
          x="250"
          y={startY + (nodes.length + 1) * nodeHeight + 30}
          textAnchor="middle"
          className="flowchart-text"
        >
          End
        </text>

        {/* Arrow from last node to End */}
        {nodes.length > 0 && (
          <line
            x1="250"
            y1={startY + nodes.length * nodeHeight + (nodes[nodes.length - 1].type === "decision" ? 80 : nodes[nodes.length - 1].type === "io" ? 60 : 50)}
            x2="250"
            y2={startY + (nodes.length + 1) * nodeHeight}
            className="flowchart-edge"
            markerEnd="url(#arrowhead)"
          />
        )}

        {/* If no nodes, connect Start directly to End */}
        {nodes.length === 0 && (
          <line
            x1="250"
            y1={startY + 50}
            x2="250"
            y2={startY + nodeHeight}
            className="flowchart-edge"
            markerEnd="url(#arrowhead)"
          />
        )}
      </svg>
    </div>
  );
};

export default Flowchart;