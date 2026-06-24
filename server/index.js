const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const USER_ID = 'Shivam_28072004';
const EMAIL_ID = 'shivam1475.be23@chitkara.edu.in';
const COLLEGE_ROLL_NUMBER = '2311981475';

function isValidEntry(raw) {
  const s = raw.trim();
  return /^[A-Z]->[A-Z]$/.test(s);
}

function processData(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seenEdges = new Set();
  const validEdges = []; // [parent, child]

  for (const raw of data) {
    const s = typeof raw === 'string' ? raw.trim() : String(raw).trim();

    if (!isValidEntry(s)) {
      invalid_entries.push(raw);
      continue;
    }

    const [parent, child] = s.split('->');

    if (seenEdges.has(s)) {
      // Only add to duplicate_edges once
      if (!duplicate_edges.includes(s)) {
        duplicate_edges.push(s);
      }
    } else {
      seenEdges.add(s);
      validEdges.push([parent, child]);
    }
  }

  const childOf = new Map(); 
  const children = new Map(); 
  const allNodes = new Set();

  for (const [parent, child] of validEdges) {
    allNodes.add(parent);
    allNodes.add(child);

    if (!children.has(parent)) children.set(parent, []);
    if (!children.has(child)) children.set(child, []);

    if (childOf.has(child)) {
      continue;
    }
    childOf.set(child, parent);
    children.get(parent).push(child);
  }

  const parent = {};
  function find(x) {
    if (parent[x] === undefined) parent[x] = x;
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  function union(a, b) {
    parent[find(a)] = find(b);
  }

  for (const [p, c] of validEdges) {
    union(p, c);
  }

  // Group nodes by component
  const components = new Map();
  for (const node of allNodes) {
    const root = find(node);
    if (!components.has(root)) components.set(root, new Set());
    components.get(root).add(node);
  }

  const hierarchies = [];

  for (const [, component] of components) {
    const nodes = [...component];

    // Find roots: nodes that never appear as a child (within this component)
    const roots = nodes.filter(n => !childOf.has(n));

    // Cycle detection: DFS
    function hasCycle(startNodes) {
      const visited = new Set();
      const stack = new Set();
      function dfs(node) {
        visited.add(node);
        stack.add(node);
        for (const child of (children.get(node) || [])) {
          if (!visited.has(child)) {
            if (dfs(child)) return true;
          } else if (stack.has(child)) {
            return true;
          }
        }
        stack.delete(node);
        return false;
      }
      for (const n of startNodes) {
        if (!visited.has(n) && dfs(n)) return true;
      }
      return false;
    }

    // Determine cycle
    const cycleDetected = hasCycle(nodes);

    let rootNode;
    if (roots.length > 0) {
      // Use lexicographically smallest root
      rootNode = roots.sort()[0];
    } else {
      // Pure cycle — use lex smallest node
      rootNode = nodes.sort()[0];
    }

    if (cycleDetected) {
      hierarchies.push({ root: rootNode, tree: {}, has_cycle: true });
    } else {
      // Build nested tree recursively
      function buildTree(node) {
        const obj = {};
        for (const child of (children.get(node) || [])) {
          obj[child] = buildTree(child);
        }
        return obj;
      }

      // Depth: longest root-to-leaf path (node count)
      function calcDepth(node) {
        const kids = children.get(node) || [];
        if (kids.length === 0) return 1;
        return 1 + Math.max(...kids.map(calcDepth));
      }

      const tree = { [rootNode]: buildTree(rootNode) };
      const depth = calcDepth(rootNode);

      hierarchies.push({ root: rootNode, tree, depth });
    }
  }


  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  // Summary
  const nonCyclic = hierarchies.filter(h => !h.has_cycle);
  const cyclic = hierarchies.filter(h => h.has_cycle);
  const total_trees = nonCyclic.length;
  const total_cycles = cyclic.length;

  let largest_tree_root = '';
  if (nonCyclic.length > 0) {
    nonCyclic.sort((a, b) => {
      if (b.depth !== a.depth) return b.depth - a.depth;
      return a.root.localeCompare(b.root);
    });
    largest_tree_root = nonCyclic[0].root;
  }

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: { total_trees, total_cycles, largest_tree_root },
  };
}

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: '`data` must be an array of strings.' });
    }
    const result = processData(data);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});

app.get('/', (req, res) => res.send('BFHL API is running. POST /bfhl'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
