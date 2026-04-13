import fs from "fs";
import path from "path";

const root = "/Users/tazeemmahashin/Downloads/requesttoassignment";
const workflowPath = path.join(
  root,
  "n8n/workflows/revenue_capture_full_automation_demo.json",
);
const slackIconPath =
  "/Users/tazeemmahashin/.npm/_npx/a8a7eec953f1f314/node_modules/n8n-nodes-base/dist/nodes/Slack/slack.svg";
const gmailIconPath =
  "/Users/tazeemmahashin/.npm/_npx/a8a7eec953f1f314/node_modules/n8n-nodes-base/dist/nodes/Google/Gmail/gmail.svg";
const outputSvg = path.join(root, "assets/revenue-capture-workflow.svg");

const workflows = JSON.parse(fs.readFileSync(workflowPath, "utf8"));
const workflow = Array.isArray(workflows) ? workflows[0] : workflows;

const slackSvg = fs.readFileSync(slackIconPath, "utf8");
const gmailSvg = fs.readFileSync(gmailIconPath, "utf8");

const encodeSvg = (svg) =>
  `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;

const slackData = encodeSvg(slackSvg);
const gmailData = encodeSvg(gmailSvg);

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const nodeSize = (node) => {
  if (node.type === "n8n-nodes-base.stickyNote") {
    return {
      width: node.parameters.width ?? 420,
      height: Math.max(node.parameters.height ?? 260, 360),
    };
  }

  let baseWidth = 250;
  if (node.type === "n8n-nodes-base.switch") baseWidth = 280;
  if (node.type === "n8n-nodes-base.merge") baseWidth = 280;
  if (node.type === "n8n-nodes-base.code") baseWidth = 330;
  if (node.type === "n8n-nodes-base.manualTrigger") baseWidth = 250;
  if (
    node.type === "n8n-nodes-base.slackTrigger" ||
    node.type === "n8n-nodes-base.gmailTrigger" ||
    node.type === "n8n-nodes-base.formTrigger" ||
    node.type === "n8n-nodes-base.webhook"
  ) {
    baseWidth = 260;
  }
  const width = Math.max(baseWidth, 150 + node.name.length * 11);
  return { width, height: 96 };
};

const layoutNodes = workflow.nodes.map((node) => {
  const { width, height } = nodeSize(node);
  return {
    ...node,
    width,
    height,
    x: node.position[0],
    y: node.position[1],
  };
});

const minX = Math.min(...layoutNodes.map((node) => node.x));
const minY = Math.min(...layoutNodes.map((node) => node.y));
const maxX = Math.max(...layoutNodes.map((node) => node.x + node.width));
const maxY = Math.max(...layoutNodes.map((node) => node.y + node.height));

const padding = 120;
const scale = 0.78;
const canvasWidth = Math.round((maxX - minX + padding * 2) * scale);
const canvasHeight = Math.round((maxY - minY + padding * 2) * scale);

const placed = new Map(
  layoutNodes.map((node) => {
    const x = (node.x - minX + padding) * scale;
    const y = (node.y - minY + padding) * scale;
    return [
      node.name,
      {
        ...node,
        px: x,
        py: y,
        pw: node.width * scale,
        ph: node.height * scale,
      },
    ];
  }),
);

const nodeTheme = (node) => {
  if (node.type === "n8n-nodes-base.stickyNote") {
    return {
      background: "#fff7d6",
      border: "#e2c565",
      iconBg: "#f1c21b",
      title: "#161616",
      subtitle: "#525252",
    };
  }

  const name = node.name.toLowerCase();
  if (name.includes("slack")) {
    return {
      background: "#ffffff",
      border: "#c6c6c6",
      iconBg: "#ffffff",
      title: "#161616",
      subtitle: "#525252",
      brand: "slack",
    };
  }
  if (name.includes("email")) {
    return {
      background: "#ffffff",
      border: "#c6c6c6",
      iconBg: "#ffffff",
      title: "#161616",
      subtitle: "#525252",
      brand: "gmail",
    };
  }
  if (name.includes("form")) {
    return {
      background: "#ffffff",
      border: "#c6c6c6",
      iconBg: "#e8f5e9",
      title: "#161616",
      subtitle: "#525252",
      brand: "form",
    };
  }
  if (name.includes("crm")) {
    return {
      background: "#ffffff",
      border: "#c6c6c6",
      iconBg: "#e8f0ff",
      title: "#161616",
      subtitle: "#525252",
      brand: "crm",
    };
  }
  if (node.type === "n8n-nodes-base.manualTrigger") {
    return {
      background: "#ffffff",
      border: "#7cc7ff",
      iconBg: "#0f62fe",
      title: "#161616",
      subtitle: "#525252",
      brand: "play",
    };
  }
  if (node.type === "n8n-nodes-base.code") {
    return {
      background: "#ffffff",
      border: "#d4bbff",
      iconBg: "#8a3ffc",
      title: "#161616",
      subtitle: "#525252",
      brand: "code",
    };
  }
  if (node.type === "n8n-nodes-base.switch") {
    return {
      background: "#ffffff",
      border: "#a8d8b9",
      iconBg: "#24a148",
      title: "#161616",
      subtitle: "#525252",
      brand: "switch",
    };
  }
  if (node.type === "n8n-nodes-base.merge") {
    return {
      background: "#ffffff",
      border: "#a6c8ff",
      iconBg: "#4589ff",
      title: "#161616",
      subtitle: "#525252",
      brand: "merge",
    };
  }

  return {
    background: "#ffffff",
    border: "#c6c6c6",
    iconBg: "#edf5ff",
    title: "#161616",
    subtitle: "#525252",
    brand: "node",
  };
};

const genericIcon = (brand, x, y, size) => {
  const s = size;
  if (brand === "form") {
    return `
      <rect x="${x + s * 0.2}" y="${y + s * 0.16}" width="${s * 0.6}" height="${s * 0.7}" rx="${s * 0.08}" fill="none" stroke="#24a148" stroke-width="${s * 0.08}"/>
      <line x1="${x + s * 0.3}" y1="${y + s * 0.38}" x2="${x + s * 0.7}" y2="${y + s * 0.38}" stroke="#24a148" stroke-width="${s * 0.08}" stroke-linecap="round"/>
      <line x1="${x + s * 0.3}" y1="${y + s * 0.56}" x2="${x + s * 0.62}" y2="${y + s * 0.56}" stroke="#24a148" stroke-width="${s * 0.08}" stroke-linecap="round"/>
    `;
  }
  if (brand === "crm") {
    return `
      <ellipse cx="${x + s * 0.5}" cy="${y + s * 0.25}" rx="${s * 0.28}" ry="${s * 0.12}" fill="none" stroke="#0f62fe" stroke-width="${s * 0.08}"/>
      <path d="M ${x + s * 0.22} ${y + s * 0.25} v ${s * 0.34} c 0 ${s * 0.12} ${s * 0.56} ${s * 0.12} ${s * 0.56} 0 V ${y + s * 0.25}" fill="none" stroke="#0f62fe" stroke-width="${s * 0.08}"/>
      <path d="M ${x + s * 0.22} ${y + s * 0.42} c 0 ${s * 0.12} ${s * 0.56} ${s * 0.12} ${s * 0.56} 0" fill="none" stroke="#0f62fe" stroke-width="${s * 0.08}"/>
    `;
  }
  if (brand === "play") {
    return `
      <polygon points="${x + s * 0.38},${y + s * 0.28} ${x + s * 0.38},${y + s * 0.72} ${x + s * 0.74},${y + s * 0.5}" fill="#ffffff"/>
    `;
  }
  if (brand === "code") {
    return `
      <path d="M ${x + s * 0.4} ${y + s * 0.25} L ${x + s * 0.22} ${y + s * 0.5} L ${x + s * 0.4} ${y + s * 0.75}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M ${x + s * 0.6} ${y + s * 0.25} L ${x + s * 0.78} ${y + s * 0.5} L ${x + s * 0.6} ${y + s * 0.75}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round" stroke-linejoin="round"/>
    `;
  }
  if (brand === "switch") {
    return `
      <path d="M ${x + s * 0.22} ${y + s * 0.5} H ${x + s * 0.52}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round"/>
      <path d="M ${x + s * 0.52} ${y + s * 0.5} Q ${x + s * 0.7} ${y + s * 0.5} ${x + s * 0.7} ${y + s * 0.3}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round"/>
      <path d="M ${x + s * 0.52} ${y + s * 0.5} Q ${x + s * 0.7} ${y + s * 0.5} ${x + s * 0.7} ${y + s * 0.7}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round"/>
      <circle cx="${x + s * 0.76}" cy="${y + s * 0.3}" r="${s * 0.08}" fill="#ffffff"/>
      <circle cx="${x + s * 0.76}" cy="${y + s * 0.7}" r="${s * 0.08}" fill="#ffffff"/>
    `;
  }
  if (brand === "merge") {
    return `
      <path d="M ${x + s * 0.26} ${y + s * 0.28} Q ${x + s * 0.52} ${y + s * 0.28} ${x + s * 0.52} ${y + s * 0.5}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round"/>
      <path d="M ${x + s * 0.26} ${y + s * 0.72} Q ${x + s * 0.52} ${y + s * 0.72} ${x + s * 0.52} ${y + s * 0.5}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round"/>
      <path d="M ${x + s * 0.52} ${y + s * 0.5} H ${x + s * 0.8}" fill="none" stroke="#ffffff" stroke-width="${s * 0.1}" stroke-linecap="round"/>
    `;
  }
  return `
    <circle cx="${x + s * 0.5}" cy="${y + s * 0.5}" r="${s * 0.22}" fill="#ffffff"/>
  `;
};

const subtitleForNode = (node) => {
  if (node.type === "n8n-nodes-base.stickyNote") return "";
  if (node.type === "n8n-nodes-base.slackTrigger") return "Trigger";
  if (node.type === "n8n-nodes-base.gmailTrigger") return "Trigger";
  if (node.type === "n8n-nodes-base.formTrigger") return "Form";
  if (node.type === "n8n-nodes-base.webhook") return "Webhook";
  if (node.type === "n8n-nodes-base.manualTrigger") return "Manual run";
  if (node.type === "n8n-nodes-base.code") return "Transformation";
  if (node.type === "n8n-nodes-base.switch") return "Routing";
  if (node.type === "n8n-nodes-base.merge") return "Collection";
  return "Node";
};

const renderSticky = (node) => {
  const theme = nodeTheme(node);
  const approxChars = Math.max(24, Math.floor((node.pw - 44) / 8.3));
  const sourceLines = String(node.parameters.content || "")
    .split("\n")
    .filter(Boolean);
  const lines = sourceLines.flatMap((line) => {
    const words = line.split(" ");
    const wrapped = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length > approxChars && current) {
        wrapped.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) wrapped.push(current);
    return wrapped;
  });
  const text = lines
    .map(
      (line, index) => `<tspan x="${node.px + 20}" dy="${index === 0 ? 0 : 20}">${escapeXml(line)}</tspan>`,
    )
    .join("");
  return `
    <g>
      <rect x="${node.px}" y="${node.py}" width="${node.pw}" height="${node.ph}" rx="18" fill="${theme.background}" stroke="${theme.border}" stroke-width="2"/>
      <path d="M ${node.px + node.pw - 34} ${node.py} h 34 v 34 c -18 -2 -32 -16 -34 -34 z" fill="#f8d46a" opacity="0.85"/>
      <text x="${node.px + 20}" y="${node.py + 34}" fill="${theme.title}" font-size="18" font-weight="700" font-family="IBM Plex Sans, sans-serif">${escapeXml(node.name)}</text>
      <text x="${node.px + 20}" y="${node.py + 66}" fill="${theme.subtitle}" font-size="14" font-weight="500" font-family="IBM Plex Sans, sans-serif">${text}</text>
    </g>
  `;
};

const renderBrandIcon = (node, theme) => {
  const iconSize = 28;
  const x = node.px + 18;
  const y = node.py + 18;
  if (theme.brand === "slack") {
    return `<image href="${slackData}" x="${x}" y="${y}" width="${iconSize}" height="${iconSize}" />`;
  }
  if (theme.brand === "gmail") {
    return `<image href="${gmailData}" x="${x}" y="${y + 2}" width="${iconSize + 6}" height="${iconSize}" />`;
  }
  return genericIcon(theme.brand, x - 2, y - 2, iconSize + 4);
};

const renderNode = (node) => {
  if (node.type === "n8n-nodes-base.stickyNote") return renderSticky(node);
  const theme = nodeTheme(node);
  const subtitle = subtitleForNode(node);
  return `
    <g opacity="${node.disabled ? 0.96 : 1}">
      <rect x="${node.px}" y="${node.py}" width="${node.pw}" height="${node.ph}" rx="18" fill="${theme.background}" stroke="${theme.border}" stroke-width="2"/>
      <rect x="${node.px}" y="${node.py}" width="${node.pw}" height="8" rx="18" fill="${theme.border}" opacity="0.55"/>
      <circle cx="${node.px + 32}" cy="${node.py + 32}" r="22" fill="${theme.iconBg}"/>
      ${renderBrandIcon(node, theme)}
      <text x="${node.px + 68}" y="${node.py + 35}" fill="${theme.title}" font-size="16" font-weight="700" font-family="IBM Plex Sans, sans-serif">${escapeXml(node.name)}</text>
      <text x="${node.px + 68}" y="${node.py + 58}" fill="${theme.subtitle}" font-size="12" font-weight="500" font-family="IBM Plex Sans, sans-serif">${escapeXml(subtitle)}</text>
    </g>
  `;
};

const connectionPaths = [];
for (const [sourceName, outputs] of Object.entries(workflow.connections || {})) {
  const source = placed.get(sourceName);
  if (!source || !outputs.main) continue;

  outputs.main.forEach((branch) => {
    if (!branch) return;
    branch.forEach((edge) => {
      const target = placed.get(edge.node);
      if (!target) return;
      const startX = source.px + source.pw;
      const startY = source.py + source.ph / 2;
      const endX = target.px;
      const endY = target.py + target.ph / 2;
      const delta = Math.max(80, (endX - startX) * 0.45);
      const pathData = `M ${startX} ${startY} C ${startX + delta} ${startY}, ${endX - delta} ${endY}, ${endX} ${endY}`;
      connectionPaths.push(`
        <path d="${pathData}" fill="none" stroke="#78a9ff" stroke-width="4" stroke-linecap="round" opacity="0.78"/>
        <circle cx="${endX}" cy="${endY}" r="5" fill="#0f62fe"/>
      `);
    });
  });
}

const nodesMarkup = layoutNodes
  .map((node) => renderNode(placed.get(node.name)))
  .join("\n");

const grid = [];
for (let x = 0; x <= canvasWidth; x += 32) {
  grid.push(
    `<line x1="${x}" y1="0" x2="${x}" y2="${canvasHeight}" stroke="#2a2f39" stroke-width="1" opacity="0.32"/>`,
  );
}
for (let y = 0; y <= canvasHeight; y += 32) {
  grid.push(
    `<line x1="0" y1="${y}" x2="${canvasWidth}" y2="${y}" stroke="#2a2f39" stroke-width="1" opacity="0.32"/>`,
  );
}

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${canvasHeight}" viewBox="0 0 ${canvasWidth} ${canvasHeight}">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#081224" flood-opacity="0.20"/>
    </filter>
  </defs>
  <rect width="${canvasWidth}" height="${canvasHeight}" fill="#16191f"/>
  ${grid.join("\n")}
  <g filter="url(#shadow)">
    ${connectionPaths.join("\n")}
    ${nodesMarkup}
  </g>
</svg>`;

fs.writeFileSync(outputSvg, svg);
console.log(outputSvg);
