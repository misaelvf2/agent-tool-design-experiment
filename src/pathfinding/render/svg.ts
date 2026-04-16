import type { GridPoint, ParsedMaze } from "../types.js";

const CELL_SIZE = 40;
const PADDING = 20;

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function toPixel(point: GridPoint): { x: number; y: number } {
  return {
    x: PADDING + point.x * CELL_SIZE + CELL_SIZE / 2,
    y: PADDING + point.y * CELL_SIZE + CELL_SIZE / 2
  };
}

export function renderMazeWithPathSvg(maze: ParsedMaze, path: GridPoint[], title: string): string {
  const width = PADDING * 2 + maze.width * CELL_SIZE;
  const height = PADDING * 2 + maze.height * CELL_SIZE;
  const cells: string[] = [];
  const pathSegments: string[] = [];

  for (let y = 0; y < maze.height; y += 1) {
    for (let x = 0; x < maze.width; x += 1) {
      const cell = maze.grid[y]![x]!;
      const fill = cell === "#" ? "#1f2937" : "#f8fafc";
      const stroke = "#cbd5e1";

      cells.push(
        `<rect x="${PADDING + x * CELL_SIZE}" y="${PADDING + y * CELL_SIZE}" width="${CELL_SIZE}" height="${CELL_SIZE}" fill="${fill}" stroke="${stroke}" stroke-width="1" rx="4" />`
      );
    }
  }

  const pathPolyline =
    path.length > 0
      ? `<polyline fill="none" stroke="#2563eb" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" points="${path
          .map((point) => {
            const pixel = toPixel(point);
            return `${pixel.x},${pixel.y}`;
          })
          .join(" ")}" opacity="0.35" />`
      : "";

  for (let index = 0; index < path.length - 1; index += 1) {
    const start = toPixel(path[index]!);
    const end = toPixel(path[index + 1]!);

    pathSegments.push(
      `<line x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round" marker-end="url(#path-arrow)" />`
    );
  }

  const start = toPixel(maze.start);
  const goal = toPixel(maze.goal);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">`,
    `<title>${escapeXml(title)}</title>`,
    '<defs>',
    '<marker id="path-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">',
    '<path d="M 0 0 L 10 5 L 0 10 z" fill="#1d4ed8" />',
    "</marker>",
    "</defs>",
    `<rect width="${width}" height="${height}" fill="#e2e8f0" />`,
    ...cells,
    pathPolyline,
    ...pathSegments,
    `<circle cx="${start.x}" cy="${start.y}" r="10" fill="#16a34a" />`,
    `<circle cx="${goal.x}" cy="${goal.y}" r="10" fill="#dc2626" />`,
    "</svg>"
  ].join("\n");
}
