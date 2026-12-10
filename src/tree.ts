// Knowledge trees, read from the links in the cards. The concepts a card's question links are
// the whole; the concepts only its answer links are that whole's parts. So "What are the three
// components of [[Regulatory capital]]? – [[Common Equity Tier 1]], [[Additional Tier 1]] and
// [[Tier 2 capital]]" makes the three parts of Regulatory capital. When a question links a concept
// and one of its parts, the answer's concepts are parts of the part only (the more precise whole).
// In a tree, parts follow the order in which the cards first ask about them.
//
// Pure functions on concept and card keys (no Obsidian objects), so they're easy to test.

/** A card's concepts: the ones its question links, and the ones only its answer links. */
export interface CardSides {
  key: string;
  q: string[];
  a: string[];
}

export interface Model {
  /** Whole → its parts, in the order they first appear. */
  kids: Map<string, string[]>;
  /** Part → the wholes it belongs to, first one first. */
  parents: Map<string, string[]>;
  /** Concept → the cards that ask about it: they link it in the question, or in the answer when the question links none. */
  about: Map<string, string[]>;
  /** Concept → the cards that name it as a part: they link it in the answer, under a question that links a concept. */
  named: Map<string, string[]>;
  /** Every concept, in the order it first appears. */
  concepts: string[];
  /** The cards that link no concept. */
  none: string[];
  /** Card → its position among the cards given (the order of the notes, line by line). */
  order: Map<string, number>;
}

export interface TreeNode {
  key: string;
  children: TreeNode[];
  /** The cards shown under this concept: they ask about it, and not about one of its parts further down the tree. */
  cards: string[];
}

export interface Forest {
  /** Wholes with their parts, biggest first. */
  trees: TreeNode[];
  /** Concepts in no tree (neither a whole nor a part), with their cards, most cards first. */
  loose: TreeNode[];
  /** The cards that link no concept. */
  none: string[];
}

function push(m: Map<string, string[]>, k: string, v: string): void {
  const l = m.get(k);
  if (!l) m.set(k, [v]);
  else if (!l.includes(v)) l.push(v);
}

/** A card that names parts: the concepts its question links (the wholes) and the ones only its answer links. */
interface Naming {
  card: string;
  wholes: string[];
  parts: string[];
}

/** Wholes, parts and the cards about each concept, from the cards' links (in the cards' order). */
export function buildModel(cards: CardSides[]): Model {
  const m: Model = { kids: new Map(), parents: new Map(), about: new Map(), named: new Map(), concepts: [], none: [], order: new Map() };
  const seen = new Set<string>();
  const meet = (k: string) => {
    if (seen.has(k)) return;
    seen.add(k);
    m.concepts.push(k);
  };
  const namings: Naming[] = [];
  cards.forEach((c, i) => {
    m.order.set(c.key, i);
    const a = c.a.filter((k) => !c.q.includes(k));
    c.q.forEach(meet);
    a.forEach(meet);
    if (!c.q.length && !a.length) {
      m.none.push(c.key);
      return;
    }
    for (const k of c.q.length ? c.q : a) push(m.about, k, c.key);
    if (!c.q.length || !a.length) return;
    for (const part of a) push(m.named, part, c.key);
    namings.push({ card: c.key, wholes: c.q, parts: a });
  });
  const precise = preciseWholes(namings);
  for (const n of namings) {
    const wholes = precise.get(n.card) || n.wholes;
    for (const part of n.parts) {
      for (const whole of wholes) {
        push(m.kids, whole, part);
        push(m.parents, part, whole);
      }
    }
  }
  return m;
}

/**
 * For each card whose question links a concept and one of its parts (directly or further down),
 * the wholes its answer's concepts belong to: the question's concepts with none of the others below
 * them. "How is [[Expected loss]] calculated in [[Credit risk]]? – [[PD]] × [[EAD]] × [[LGD]]" makes
 * PD, EAD and LGD parts of Expected loss only, once another card makes Expected loss a part of
 * Credit risk. What's below what comes from the other cards, so a card can't nest its own concepts;
 * a loop (each below the other) leaves every whole in place.
 */
function preciseWholes(namings: Naming[]): Map<string, string[]> {
  // whole → part → the cards that name it
  const graph = new Map<string, Map<string, string[]>>();
  for (const n of namings) {
    for (const w of n.wholes) {
      const parts = graph.get(w) || new Map<string, string[]>();
      graph.set(w, parts);
      for (const p of n.parts) push(parts, p, n.card);
    }
  }
  /** Whether `to` is below `from`, through links named by cards other than `card`. */
  const below = (from: string, to: string, card: string): boolean => {
    const stack = [from];
    const visited = new Set([from]);
    for (let k = stack.pop(); k !== undefined; k = stack.pop()) {
      for (const [p, by] of graph.get(k) || new Map<string, string[]>()) {
        if (visited.has(p) || !by.some((c) => c !== card)) continue;
        if (p === to) return true;
        visited.add(p);
        stack.push(p);
      }
    }
    return false;
  };
  const out = new Map<string, string[]>();
  for (const n of namings) {
    if (n.wholes.length < 2) continue;
    const keep = n.wholes.filter((w) => !n.wholes.some((o) => o !== w && below(w, o, n.card) && !below(o, w, n.card)));
    if (keep.length && keep.length < n.wholes.length) out.set(n.card, keep);
  }
  return out;
}

/**
 * The tree that grows from a concept: its parts, their parts, and so on. Each concept shows once
 * per tree, at the shallowest place it can (so a loop of links can't go on forever).
 */
export function treeFrom(m: Model, root: string): TreeNode {
  const seen = new Set([root]);
  const grow = (key: string): TreeNode => {
    const fresh = (m.kids.get(key) || []).filter((k) => !seen.has(k));
    fresh.forEach((k) => seen.add(k));
    return { key, children: fresh.map(grow), cards: [] };
  };
  const tree = grow(root);
  placeCards(tree, m);
  readingOrder(tree, m);
  return tree;
}

/**
 * Puts each concept's parts in the order the cards first ask about them, or about anything under
 * them (the order of the notes, line by line); parts no card asks about yet go last, as they came.
 * Returns where the node's own subtree starts.
 */
function readingOrder(n: TreeNode, m: Model): number {
  const at = (c: string) => m.order.get(c) ?? Infinity;
  const starts = new Map(n.children.map((ch) => [ch, readingOrder(ch, m)] as const));
  const start = (ch: TreeNode) => starts.get(ch) ?? Infinity;
  n.children.sort((a, b) => (start(a) === start(b) ? 0 : start(a) < start(b) ? -1 : 1));
  let first = Infinity;
  for (const c of m.about.get(n.key) || []) first = Math.min(first, at(c));
  for (const ch of n.children) first = Math.min(first, start(ch));
  return first;
}

/** A card asking about a concept and one of its parts shows under the part only: the more precise place. */
function placeCards(tree: TreeNode, m: Model): void {
  const below = new Map<string, Set<string>>();
  const nodes: TreeNode[] = [];
  const walk = (n: TreeNode): Set<string> => {
    nodes.push(n);
    const s = new Set<string>();
    for (const ch of n.children) {
      s.add(ch.key);
      walk(ch).forEach((x) => s.add(x));
    }
    below.set(n.key, s);
    return s;
  };
  walk(tree);
  const asks = new Map<string, string[]>(); // card → the concepts of this tree it asks about
  for (const n of nodes) for (const c of m.about.get(n.key) || []) push(asks, c, n.key);
  for (const n of nodes) {
    const under = below.get(n.key) || new Set<string>();
    n.cards = (m.about.get(n.key) || []).filter((c) => !(asks.get(c) || []).some((k) => under.has(k)));
  }
}

/** How many concepts a tree has. */
export function size(n: TreeNode): number {
  return n.children.reduce((s, c) => s + size(c), 1);
}

/** Every concept in a tree, top first. */
export function keysOf(n: TreeNode): string[] {
  return [n.key, ...n.children.flatMap(keysOf)];
}

/**
 * Every tree and every loose concept of a set of cards. Trees start at the wholes that are nobody's
 * part (biggest tree first); wholes caught in a loop (A's part is B and B's part is A) start a tree
 * of their own, from the one with the most parts (then by `compare`), so the top of a loop doesn't
 * depend on the order of the notes. `compare` breaks ties (by name, say).
 */
export function buildForest(m: Model, compare: (a: string, b: string) => number = (a, b) => a.localeCompare(b)): Forest {
  const trees: TreeNode[] = [];
  const covered = new Set<string>();
  const add = (root: string) => {
    const t = treeFrom(m, root);
    trees.push(t);
    keysOf(t).forEach((k) => covered.add(k));
  };
  const hasKids = (k: string) => (m.kids.get(k) || []).length > 0;
  for (const k of m.concepts) if (hasKids(k) && !(m.parents.get(k) || []).length) add(k);
  const parts = (k: string) => (m.kids.get(k) || []).length;
  const loops = m.concepts.filter((k) => !covered.has(k) && hasKids(k)).sort((a, b) => parts(b) - parts(a) || compare(a, b));
  for (const k of loops) if (!covered.has(k)) add(k);
  trees.sort((a, b) => size(b) - size(a) || compare(a.key, b.key));
  const loose = m.concepts
    .filter((k) => !covered.has(k))
    .map((k): TreeNode => ({ key: k, children: [], cards: [...(m.about.get(k) || [])] }))
    .sort((a, b) => b.cards.length - a.cards.length || compare(a.key, b.key));
  return { trees, loose, none: [...m.none] };
}

/** The concepts from the top of a tree down to `key`, or null when it isn't in that tree. */
export function pathTo(n: TreeNode, key: string): string[] | null {
  if (n.key === key) return [key];
  for (const c of n.children) {
    const p = pathTo(c, key);
    if (p) return [n.key, ...p];
  }
  return null;
}

/** The tree a concept is in (the biggest, if it's in several), or its own node when it's loose. */
export function findTree(f: Forest, key: string): TreeNode | null {
  return f.trees.find((t) => pathTo(t, key)) || f.loose.find((n) => n.key === key) || null;
}

/** The forest as rows for a list: each tree top-down with its depth (each concept once), then the loose concepts. */
export function outline(f: Forest): { key: string; depth: number; inTree: boolean }[] {
  const out: { key: string; depth: number; inTree: boolean }[] = [];
  const done = new Set<string>();
  const walk = (n: TreeNode, depth: number) => {
    if (done.has(n.key)) return;
    done.add(n.key);
    out.push({ key: n.key, depth, inTree: true });
    n.children.forEach((c) => walk(c, depth + 1));
  };
  f.trees.forEach((t) => walk(t, 0));
  for (const n of f.loose) if (!done.has(n.key)) out.push({ key: n.key, depth: 0, inTree: false });
  return out;
}
