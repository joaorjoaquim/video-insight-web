import type { IdeaPart } from "./idea-map-data";

/** "sides": a two-sided mind map on a canvas. "trunk": the same tree hanging from a trunk, in the page flow (phones). */
export type MapMode = "sides" | "trunk";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MapNode extends Box {
  id: string;
  kind: "center" | "branch" | "leaf" | "time";
  part: number;
  point: number;
  lines: number;
  /** The label asks for more lines than the node may have; the full text goes in its title. */
  clamped: boolean;
  side: 1 | -1;
}

export interface MapLayout {
  mode: MapMode;
  nodes: MapNode[];
  bounds: Box;
}

export interface MapLink {
  id: string;
  part: number;
  point: number;
  d: string;
}

const CENTER_LINE = 28;
const CENTER_CHROME = 64;
const BRANCH_LINE = 26;
const LEAF_LINE = 20;
// A point's text is 15 px: 7.8 px a character, on the safe side.
const LEAF_CHAR = 7.8;
const TIME_CHARS = 9;
// A time stands beside its point on every line: its own width and the gap, under an hour and from an hour on.
const TIME_ROOM = 58;
const HOUR_TIME_ROOM = 70;
const TIME_ROW = 26;
const LEAF_GAP = 8;

// Capitals are wider than the characters per line assume. Acronyms and Roman numerals are short and keep their length.
const CAPITALS_FROM = 5;
const CAPITALS_WEIGHT = 1.4;

const sizeOf = (word: string) =>
  word.length >= CAPITALS_FROM && word === word.toUpperCase() && word !== word.toLowerCase()
    ? Math.ceil(word.length * CAPITALS_WEIGHT)
    : word.length;

/** Lines a label takes breaking between words, as a browser does; a word longer than a line breaks anywhere. */
function linesByWords(label: string, perLine: number): number {
  const room = Math.max(1, perLine);
  let lines = 1;
  let used = 0;
  // A non-breaking space is not in the list: the browser does not break there either.
  for (const word of label.split(/[ \t\n\r]+/)) {
    if (!word) continue;
    const size = sizeOf(word);
    if (used > 0 && used + 1 + size <= room) {
      used += 1 + size;
      continue;
    }
    if (used > 0) lines += 1;
    lines += Math.ceil(size / room) - 1;
    used = size % room || room;
  }
  return lines;
}

interface Fit {
  lines: number;
  clamped: boolean;
}

// Node sizes come from the text, never from the DOM: a label gets the lines its words need at a conservative number
// of characters per line, and CSS clamps it to that many, so nodes can never overlap. The count by characters is the
// floor: it is what every map was drawn with before lines were counted by words.
function fit(label: string, perLine: number, max: number, wordsPerLine = perLine, extraChars = 0): Fit {
  const byChars = Math.ceil((label.length + extraChars) / Math.max(1, perLine));
  const needed = Math.max(1, byChars, linesByWords(label, wordsPerLine));
  return { lines: Math.min(max, needed), clamped: needed > max };
}

const centerNode = (label: string, x: number, y: number, w: number, perLine: number): MapNode => {
  const { lines, clamped } = fit(label, perLine, 6);
  return { id: "c", kind: "center", part: -1, point: -1, x, y, w, h: lines * CENTER_LINE + CENTER_CHROME, lines, clamped, side: 1 };
};

interface Block {
  index: number;
  branch: Fit;
  branchH: number;
  timed: boolean;
  leaves: Array<Fit & { h: number }>;
  stackH: number;
}

function blockFor(part: IdeaPart, index: number, isOpen: boolean, branchPerLine: number, leafWidth: number, minBranchH: number): Block {
  const branch = fit(part.label, branchPerLine, 4);
  const leafPerLine = Math.floor(leafWidth / LEAF_CHAR);
  const leaves = isOpen
    ? part.points.map((point) => {
        const timeRoom = point.startSeconds === undefined ? 0 : point.startSeconds >= 3600 ? HOUR_TIME_ROOM : TIME_ROOM;
        const leaf = timeRoom
          ? fit(point.label, leafPerLine, 3, Math.floor((leafWidth - timeRoom) / LEAF_CHAR), TIME_CHARS)
          : fit(point.label, leafPerLine, 3);
        return { ...leaf, h: leaf.lines * LEAF_LINE + 12 };
      })
    : [];
  return {
    index,
    branch,
    branchH: Math.max(minBranchH, branch.lines * BRANCH_LINE + 12),
    timed: part.startSeconds !== undefined,
    leaves,
    stackH: leaves.reduce((sum, leaf) => sum + leaf.h, 0) + LEAF_GAP * Math.max(0, leaves.length - 1),
  };
}

function layoutSides(center: string, parts: IdeaPart[], open: ReadonlySet<number>): MapNode[] {
  const CENTER_W = 264;
  const BRANCH_W = 230;
  const LEAF_W = 250;
  const BRANCH_X = CENTER_W / 2 + 56;
  const LEAF_X = BRANCH_X + BRANCH_W + 36;
  const BRANCH_PER_LINE = 20;

  const root = centerNode(center, -CENTER_W / 2, 0, CENTER_W, 24);
  root.y = -root.h / 2;
  const nodes: MapNode[] = [root];

  // Clockwise, the mind-map convention: the first half goes down the right side, the rest comes up the left.
  const rightCount = Math.ceil(parts.length / 2);
  const indexes = parts.map((_, index) => index);
  const gap = parts.length > 12 ? 12 : 18;
  const sides: Array<[1 | -1, number[]]> = [[1, indexes.slice(0, rightCount)], [-1, indexes.slice(rightCount).reverse()]];

  for (const [side, list] of sides) {
    const blocks = list.map((index) => blockFor(parts[index], index, open.has(index), BRANCH_PER_LINE, LEAF_W, 0));
    const heights = blocks.map((block) => Math.max(block.branchH + (block.timed ? TIME_ROW : 0), block.stackH));
    let y = -(heights.reduce((sum, h) => sum + h, 0) + gap * Math.max(0, blocks.length - 1)) / 2;
    blocks.forEach((block, position) => {
      const middle = y + heights[position] / 2;
      const branchX = side > 0 ? BRANCH_X : -BRANCH_X - BRANCH_W;
      const branchY = middle - (block.branchH + (block.timed ? TIME_ROW : 0)) / 2;
      nodes.push({ id: `b${block.index}`, kind: "branch", part: block.index, point: -1, x: branchX, y: branchY, w: BRANCH_W, h: block.branchH, lines: block.branch.lines, clamped: block.branch.clamped, side });
      if (block.timed) {
        nodes.push({ id: `t${block.index}`, kind: "time", part: block.index, point: -1, x: side > 0 ? branchX + 26 : branchX + BRANCH_W - 26 - 120, y: branchY + block.branchH + 2, w: 120, h: 24, lines: 1, clamped: false, side });
      }
      let leafY = middle - block.stackH / 2;
      block.leaves.forEach((leaf, point) => {
        nodes.push({ id: `l${block.index}.${point}`, kind: "leaf", part: block.index, point, x: side > 0 ? LEAF_X : -LEAF_X - LEAF_W, y: leafY, w: LEAF_W, h: leaf.h, lines: leaf.lines, clamped: leaf.clamped, side });
        leafY += leaf.h + LEAF_GAP;
      });
      y += heights[position] + gap;
    });
  }
  return nodes;
}

function layoutTrunk(center: string, parts: IdeaPart[], open: ReadonlySet<number>, width: number): MapNode[] {
  const BRANCH_X = 28;
  const LEAF_X = 56;
  // Wide enough apart for a finger: every time here has a touch area of 44 px.
  const ROW_GAP = 14;
  const TIME_SPACE = 44;
  const branchPerLine = Math.floor((width - 78) / 9);

  const root = centerNode(center, 0, 0, width, Math.floor((width - 40) / 9.3));
  const nodes: MapNode[] = [root];
  let y = root.h + 20;
  parts.forEach((part, index) => {
    // 44 px tall at least: on a phone every branch is a touch target.
    const block = blockFor(part, index, open.has(index), branchPerLine, width - LEAF_X, 44);
    nodes.push({ id: `b${index}`, kind: "branch", part: index, point: -1, x: BRANCH_X, y, w: width - BRANCH_X, h: block.branchH, lines: block.branch.lines, clamped: block.branch.clamped, side: 1 });
    y += block.branchH;
    if (block.timed) {
      nodes.push({ id: `t${index}`, kind: "time", part: index, point: -1, x: LEAF_X, y: y + 10, w: width - LEAF_X, h: 24, lines: 1, clamped: false, side: 1 });
      y += TIME_SPACE;
    }
    if (block.leaves.length > 0) y += block.timed ? 4 : 8;
    block.leaves.forEach((leaf, point) => {
      nodes.push({ id: `l${index}.${point}`, kind: "leaf", part: index, point, x: LEAF_X, y, w: width - LEAF_X, h: leaf.h, lines: leaf.lines, clamped: leaf.clamped, side: 1 });
      y += leaf.h + (point < block.leaves.length - 1 ? ROW_GAP : 0);
    });
    y += 14;
  });
  return nodes;
}

export function unionBox(boxes: Box[]): Box {
  const x = Math.min(...boxes.map((box) => box.x));
  const y = Math.min(...boxes.map((box) => box.y));
  return { x, y, w: Math.max(...boxes.map((box) => box.x + box.w)) - x, h: Math.max(...boxes.map((box) => box.y + box.h)) - y };
}

export function layoutMap(center: string, parts: IdeaPart[], open: ReadonlySet<number>, mode: MapMode, trunkWidth = 311): MapLayout {
  const nodes = mode === "sides" ? layoutSides(center, parts, open) : layoutTrunk(center, parts, open, trunkWidth);
  return { mode, nodes, bounds: unionBox(nodes) };
}

const n = (value: number) => Math.round(value * 100) / 100;

/**
 * Links are rebuilt from wherever the nodes are right now (`boxOf`), so while the layout animates
 * a link never leaves its node. A link ends on the node's bottom line, which is the node's border.
 */
export function buildLinks(layout: MapLayout, boxOf: (node: MapNode) => Box): MapLink[] {
  const center = layout.nodes[0];
  const centerBox = boxOf(center);
  const links: MapLink[] = [];
  const branches = new Map<number, { node: MapNode; box: Box }>();

  for (const node of layout.nodes) {
    if (node.kind !== "branch" && node.kind !== "leaf") continue;
    const box = boxOf(node);
    if (node.kind === "branch") branches.set(node.part, { node, box });
    const parent = node.kind === "leaf" ? branches.get(node.part) : undefined;
    if (node.kind === "leaf" && !parent) continue;
    const endY = box.y + box.h - (node.kind === "branch" ? 1 : 0.5);
    let d: string;

    if (layout.mode === "trunk") {
      const x = parent ? parent.box.x + 10 : centerBox.x + 10;
      const startY = parent ? parent.box.y + parent.box.h - 1 : centerBox.y + centerBox.h;
      const turn = Math.max(startY, endY - 10);
      d = `M${n(x)} ${n(startY)}V${n(turn)}Q${n(x)} ${n(endY)} ${n(x + 10)} ${n(endY)}H${n(box.x)}`;
    } else {
      const right = node.side > 0;
      const startX = parent ? (right ? parent.box.x + parent.box.w : parent.box.x) : right ? centerBox.x + centerBox.w : centerBox.x;
      const startY = parent ? parent.box.y + parent.box.h - 1 : centerBox.y + centerBox.h / 2;
      const endX = right ? box.x : box.x + box.w;
      const bend = (endX - startX) / 2;
      d = `M${n(startX)} ${n(startY)}C${n(startX + bend)} ${n(startY)} ${n(endX - bend)} ${n(endY)} ${n(endX)} ${n(endY)}`;
    }
    links.push({ id: node.id, part: node.part, point: node.point, d });
  }
  return links;
}
