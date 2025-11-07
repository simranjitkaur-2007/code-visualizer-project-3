import React from "react";

const Flowchart = ({ code }) => {
  if (!code || typeof code !== 'string') {
    return (
      <div style={{
        width: '100%',
        padding: '20px',
        textAlign: 'center',
        color: '#666'
      }}>
        <p>No code provided</p>
      </div>
    );
  }

  // Parse code into lines with better filtering
  const lines = code
    .split("\n")
    .map(line => line.trim())
    .filter(line => {
      if (!line) return false;
      if (line.startsWith("#")) return false;
      if (line.startsWith("//")) return false;
      if (line.startsWith("/*")) return false;
      if (line.startsWith("*")) return false;
      if (line.startsWith("*/")) return false;
      if (line === "{" || line === "}") return false;
      if (line.includes("int main") || line.includes("void main")) return false;
      if (line === "return 0;" || line === "return 0") return false;
      return true;
    });

  // Truncate text helper
  const truncateText = (text, maxLen) => {
    if (!text) return "";
    if (text.length > maxLen) {
      return text.substring(0, maxLen) + "...";
    }
    return text;
  };

  // Parse and classify each line
  const nodes = lines.map(line => {
    if (/if\s*\(/.test(line)) {
      return { type: "decision", text: truncateText(line, 30) };
    }
    if (/else\s*if\s*\(/.test(line)) {
      return { type: "decision", text: truncateText(line, 30) };
    }
    if (/else/.test(line)) {
      return { type: "process", text: "Else Block" };
    }
    if (/for\s*\(/.test(line)) {
      return { type: "loop", text: truncateText(line, 30) };
    }
    if (/while\s*\(/.test(line)) {
      return { type: "loop", text: truncateText(line, 30) };
    }
    if (/do\s*{/.test(line)) {
      return { type: "loop", text: "do-while loop" };
    }
    if (/printf|cout|print\(/.test(line)) {
      return { type: "io", text: truncateText(line, 25) };
    }
    if (/scanf|cin|input|gets/.test(line)) {
      return { type: "io", text: truncateText(line, 25) };
    }
    return { type: "process", text: truncateText(line, 30) };
  });

  const nodeHeight = 100;
  const startY = 40;
  const svgHeight = Math.max(300, nodes.length * nodeHeight + 200);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '20px',
      backgroundColor: '#1e293b',
      overflowY: 'auto'
    }}>
      <h2 style={{
        textAlign: 'center',
        color: '#e2e8f0',
        marginBottom: '20px',
        fontSize: '24px'
      }}>
        Flowchart
      </h2>
      
      {nodes.length === 0 ? (
        <div style={{
          textAlign: 'center',
          color: '#94a3b8',
          padding: '40px',
          fontSize: '14px'
        }}>
          <p>Write some code to generate a flowchart</p>
        </div>
      ) : (
        <svg
          style={{
            width: '100%',
            height: 'auto',
            backgroundColor: '#0f172a',
            borderRadius: '8px',
            display: 'block'
          }}
          viewBox={`0 0 500 ${svgHeight}`}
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
              <polygon 
                points="0 0, 10 3.5, 0 7" 
                fill="#64748b"
              />
            </marker>
          </defs>

          {/* Start Node */}
          <rect
            x="180"
            y={startY}
            width="140"
            height="50"
            rx="25"
            ry="25"
            fill="#22c55e"
            stroke="#16a34a"
            strokeWidth="2"
          />
          <text 
            x="250" 
            y={startY + 30} 
            textAnchor="middle" 
            fill="white"
            fontSize="16"
            fontWeight="bold"
          >
            Start
          </text>

          {/* Arrow from Start to first node */}
          <line
            x1="250"
            y1={startY + 50}
            x2="250"
            y2={startY + nodeHeight}
            stroke="#64748b"
            strokeWidth="2"
            markerEnd="url(#arrowhead)"
          />

          {/* Dynamic Nodes */}
          {nodes.map((node, i) => {
            const y = startY + (i + 1) * nodeHeight;
            const nextY = startY + (i + 2) * nodeHeight;

            let shape;
            let textY;
            let nodeEndY;
            let fillColor;
            let strokeColor;

            if (node.type === "decision") {
              fillColor = "#fbbf24";
              strokeColor = "#f59e0b";
              shape = (
                <polygon
                  points={`250,${y} 340,${y + 40} 250,${y + 80} 160,${y + 40}`}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              );
              textY = y + 45;
              nodeEndY = y + 80;
            } else if (node.type === "io") {
              fillColor = "#3b82f6";
              strokeColor = "#2563eb";
              shape = (
                <polygon
                  points={`190,${y} 340,${y} 310,${y + 60} 160,${y + 60}`}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              );
              textY = y + 35;
              nodeEndY = y + 60;
            } else if (node.type === "loop") {
              fillColor = "#a855f7";
              strokeColor = "#9333ea";
              shape = (
                <rect
                  x="180"
                  y={y}
                  width="140"
                  height="60"
                  rx="5"
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth="2"
                />
              );
              textY = y + 35;
              nodeEndY = y + 60;
            } else {
              fillColor = "#64748b";
              strokeColor = "#475569";
              shape = (
                <rect
                  x="180"
                  y={y}
                  width="140"
                  height="50"
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth="2"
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
                  fill="white"
                  fontSize="12"
                  fontWeight="500"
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
                    stroke="#64748b"
                    strokeWidth="2"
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
            fill="#ef4444"
            stroke="#dc2626"
            strokeWidth="2"
          />
          <text
            x="250"
            y={startY + (nodes.length + 1) * nodeHeight + 30}
            textAnchor="middle"
            fill="white"
            fontSize="16"
            fontWeight="bold"
          >
            End
          </text>

          {/* Arrow from last node to End */}
          {nodes.length > 0 && (
            <line
              x1="250"
              y1={startY + nodes.length * nodeHeight + (
                nodes[nodes.length - 1].type === "decision" ? 80 : 
                nodes[nodes.length - 1].type === "io" ? 60 : 
                nodes[nodes.length - 1].type === "loop" ? 60 : 50
              )}
              x2="250"
              y2={startY + (nodes.length + 1) * nodeHeight}
              stroke="#64748b"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
          )}
        </svg>
      )}
    </div>
  );
};

export default Flowchart;