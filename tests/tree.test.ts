// Tests for src/tree.ts (knowledge trees from the cards' links). Run with: npm test

import { buildModel, buildForest, treeFrom, pathTo, findTree, outline, size, keysOf, CardSides, TreeNode } from "../src/tree";

declare const process: any;

let pass = 0;
let fail = 0;
function ok(cond: boolean, msg: string) {
  if (cond) pass++;
  else {
    fail++;
    console.log("FAIL: " + msg);
  }
}
function eq(a: any, b: any, msg: string) {
  const sa = JSON.stringify(a), sb = JSON.stringify(b);
  ok(sa === sb, msg + "\n   got:  " + sa + "\n   want: " + sb);
}
const card = (key: string, q: string[], a: string[] = []): CardSides => ({ key, q, a });
/** A tree as nested arrays of keys with their cards, easy to compare. */
const shape = (n: TreeNode): any => [n.key, n.cards, n.children.map(shape)];

// ── Wholes and parts ────────────────────────────────────────────────────────
{
  const m = buildModel([
    card("c1", ["RC"], ["CET1", "AT1", "T2"]),
    card("c2", ["T2"]),
    card("c3", ["CET1"]),
  ]);
  eq(m.kids.get("RC"), ["CET1", "AT1", "T2"], "the answer's links are the parts of the question's");
  eq(m.parents.get("T2"), ["RC"], "a part knows its whole");
  eq(m.about.get("RC"), ["c1"], "a card is about what its question links");
  eq(m.about.get("CET1"), ["c3"], "naming a part in an answer doesn't make the card about it");
  eq(m.named.get("CET1"), ["c1"], "but it is recorded as naming it");
  eq(m.about.get("AT1"), undefined, "a part no card asks about has no cards of its own");
  eq(m.concepts, ["RC", "CET1", "AT1", "T2"], "concepts in the order they first appear");
}
{
  const m = buildModel([card("c1", [], ["Liquidity risk", "Funding"]), card("c2", [], [])]);
  eq(m.about.get("Liquidity risk"), ["c1"], "with no link in the question, the card is about its answer's links");
  eq(m.kids.size, 0, "and they aren't parts of anything");
  eq(m.none, ["c2"], "a card without links goes with the cards without concepts");
}
{
  const m = buildModel([card("c1", ["Permanence", "Explanatory style"], ["Explanatory style", "Hope"])]);
  eq(m.kids.get("Permanence"), ["Hope"], "a concept in both question and answer counts as the question's");
  eq(m.kids.get("Explanatory style"), ["Hope"], "each concept of the question is a whole of the answer's");
  eq(m.parents.get("Explanatory style"), undefined, "and it isn't its own part");
}

// ── Where cards show in a tree ──────────────────────────────────────────────
{
  const m = buildModel([
    card("dims", ["ES"], ["Pervasiveness", "Permanence", "Personalization"]),
    card("perm-in-es", ["Permanence", "ES"]),
    card("perm-hope", ["Permanence"]),
    card("both", ["Permanence", "Pervasiveness"]),
    card("es-dep", ["ES"]),
  ]);
  const t = treeFrom(m, "ES");
  eq(shape(t), ["ES", ["dims", "es-dep"], [
    ["Permanence", ["perm-in-es", "perm-hope", "both"], []],
    ["Pervasiveness", ["both"], []],
    ["Personalization", [], []],
  ]], "a card about a concept and its part shows under the part; one about two parts shows under both");
  eq(size(t), 4, "size counts the concepts");
}

// ── A whole and its part in the same question ───────────────────────────────
{
  const types = card("types", ["Credit risk"], ["Expected loss", "Unexpected loss"]);
  const calc = card("calc", ["Expected loss", "Credit risk"], ["PD", "EAD", "LGD"]);
  for (const [order, cards] of [["types first", [types, calc]], ["calc first", [calc, types]]] as const) {
    const m = buildModel([...cards]);
    eq(m.kids.get("Credit risk"), ["Expected loss", "Unexpected loss"], `the answer's concepts aren't parts of the whole too (${order})`);
    eq(m.kids.get("Expected loss"), ["PD", "EAD", "LGD"], `they're parts of the part, the more precise whole (${order})`);
    eq(m.parents.get("PD"), ["Expected loss"], `and the part is their only whole (${order})`);
    eq(m.named.get("LGD"), ["calc"], `the card still names them (${order})`);
    eq(shape(treeFrom(m, "Credit risk")), ["Credit risk", ["types"], [
      ["Expected loss", ["calc"], [["PD", [], []], ["EAD", [], []], ["LGD", [], []]]],
      ["Unexpected loss", [], []],
    ]], `so they hang under the part in the tree (${order})`);
  }
  const alone = buildModel([calc]);
  eq([alone.kids.get("Expected loss"), alone.kids.get("Credit risk")], [["PD", "EAD", "LGD"], ["PD", "EAD", "LGD"]],
    "when nothing makes one concept a part of the other, both are wholes, as before");
}
{
  const m = buildModel([card("wx", ["W"], ["X"]), card("xy", ["X"], ["Y"]), card("wy", ["W", "Y"], ["Z"])]);
  eq([m.kids.get("Y"), m.kids.get("W")], [["Z"], ["X"]], "a part further down counts too");
}
{
  const m = buildModel([card("own", ["A", "B"], ["C"]), card("cb", ["C"], ["B"])]);
  eq([m.kids.get("A"), m.kids.get("B")], [["C"], ["C"]], "a card's own links don't make one of its question's concepts a part of another");
}
{
  const m = buildModel([card("ab", ["A"], ["B"]), card("ba", ["B"], ["A"]), card("x", ["A", "B"], ["C"])]);
  eq([m.kids.get("A"), m.kids.get("B")], [["B", "C"], ["A", "C"]], "in a loop (each a part of the other), both stay wholes");
}

// ── Parts in reading order ──────────────────────────────────────────────────
{
  const m = buildModel([
    card("dims", ["ES"], ["Pervasiveness", "Permanence", "Personalization"]),
    card("perm", ["Permanence", "ES"]),
    card("perv", ["Pervasiveness", "ES"]),
    card("pers", ["Personalization", "ES"]),
  ]);
  eq(treeFrom(m, "ES").children.map((c) => c.key), ["Permanence", "Pervasiveness", "Personalization"],
    "parts follow the order in which the cards first ask about them, not the order an answer lists them");
}
{
  const m = buildModel([card("w", ["W"], ["B", "A"]), card("x", ["X"]), card("b", ["B"]), card("ax", ["A"], ["X"])]);
  eq(treeFrom(m, "W").children.map((c) => c.key), ["A", "B"], "a part comes in where the first card about it, or about anything under it, comes");
}
{
  const m = buildModel([card("w", ["W"], ["Gap", "A", "Gap 2"]), card("a", ["A"])]);
  eq(treeFrom(m, "W").children.map((c) => c.key), ["A", "Gap", "Gap 2"], "parts no card asks about yet go last, in the order they came");
}

// ── Deeper trees, loops, and the forest ─────────────────────────────────────
{
  const m = buildModel([
    card("s", ["Solvency ratio"], ["RC", "Credit risk", "Market risk"]),
    card("r", ["RC"], ["CET1", "AT1", "T2"]),
    card("t2", ["T2"]),
    card("x", ["Spaced repetition"]),
    card("y", ["Spaced repetition"]),
    card("z", ["Retrieval practice"]),
    card("n", []),
  ]);
  const f = buildForest(m);
  eq(f.trees.map((t) => t.key), ["Solvency ratio"], "a part's own parts hang under it, in the same tree");
  eq(pathTo(f.trees[0]!, "T2"), ["Solvency ratio", "RC", "T2"], "the path from the top of the tree down to a concept");
  eq(pathTo(f.trees[0]!, "Nowhere"), null, "no path to a concept outside the tree");
  eq(f.loose.map((n) => [n.key, n.cards]), [["Spaced repetition", ["x", "y"]], ["Retrieval practice", ["z"]]], "loose concepts, most cards first");
  eq(f.none, ["n"], "cards without concepts are kept apart");
  eq(findTree(f, "CET1")?.key, "Solvency ratio", "a part is found in its tree");
  eq(findTree(f, "Retrieval practice")?.key, "Retrieval practice", "a loose concept is its own one-concept tree");
  eq(findTree(f, "Unknown"), null, "an unknown concept has no tree");
  eq(outline(f).map((r) => r.key + ":" + r.depth + (r.inTree ? "" : "*")),
    ["Solvency ratio:0", "RC:1", "T2:2", "CET1:2", "AT1:2", "Credit risk:1", "Market risk:1", "Spaced repetition:0*", "Retrieval practice:0*"],
    "the outline lists each tree top-down (parts with cards first), then the loose concepts");
}
{
  const m = buildModel([card("ab", ["A"], ["B"]), card("ba", ["B"], ["A"]), card("bc", ["B"], ["C"])]);
  const f = buildForest(m);
  eq(f.trees.length, 1, "a loop of wholes and parts still makes one tree");
  eq(keysOf(f.trees[0]!).sort(), ["A", "B", "C"], "with every concept of the loop in it, once");
  eq(f.loose.length, 0, "and nothing left loose");
}
{
  // The top of a loop doesn't depend on the order of the notes: most parts first, then by name.
  const ab = card("ab", ["Aprendizaje"], ["Memoria", "Práctica"]);
  const ba = card("ba", ["Memoria"], ["Aprendizaje", "Recuerdo"]);
  eq(buildForest(buildModel([ab, ba])).trees.map((t) => t.key), ["Aprendizaje"], "a loop starts from the concept with the most parts, then by name");
  eq(buildForest(buildModel([ba, ab])).trees.map((t) => t.key), ["Aprendizaje"], "whatever order its notes come in");
  const m = buildModel([card("1", ["A"], ["B"]), card("2", ["B"], ["A", "C"])]);
  eq(buildForest(m).trees.map((t) => t.key), ["B"], "the concept with more parts goes on top, even when it comes second");
}
{
  const m = buildModel([card("1", ["Big"], ["p1", "p2", "p3"]), card("2", ["Small"], ["q1"])]);
  eq(buildForest(m).trees.map((t) => t.key), ["Big", "Small"], "bigger trees first");
  const m2 = buildModel([card("1", ["B"], ["b1"]), card("2", ["A"], ["a1"])]);
  eq(buildForest(m2).trees.map((t) => t.key), ["A", "B"], "same-size trees in the order of the comparison");
}
{
  const m = buildModel([card("1", ["W1"], ["Shared"]), card("2", ["W2"], ["Shared", "Other"])]);
  const f = buildForest(m);
  eq(f.trees.map((t) => keysOf(t)), [["W2", "Shared", "Other"], ["W1", "Shared"]], "a part of two wholes shows in both trees");
  eq(outline(f).map((r) => r.key), ["W2", "Shared", "Other", "W1"], "but only once in the outline");
}

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
