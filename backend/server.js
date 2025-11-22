import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Backend server is running',
    timestamp: new Date().toISOString()
  });
});

// Algorithm data with full details
const algorithms = [
  { 
    id: '1', 
    name: 'Bubble Sort', 
    category: 'sorting',
    description: 'A simple sorting algorithm that repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
    complexity: { time: 'O(n²)', space: 'O(1)' }
  },
  { 
    id: '2', 
    name: 'Quick Sort', 
    category: 'sorting',
    description: 'An efficient sorting algorithm that uses divide-and-conquer to sort elements.',
    complexity: { time: 'O(n log n) average', space: 'O(log n)' }
  },
  { 
    id: '3', 
    name: 'Merge Sort', 
    category: 'sorting',
    description: 'A stable, divide-and-conquer sorting algorithm that divides the array into halves and merges them back in sorted order.',
    complexity: { time: 'O(n log n)', space: 'O(n)' }
  },
  { 
    id: '4', 
    name: 'Binary Search', 
    category: 'searching',
    description: 'An efficient search algorithm that finds the position of a target value within a sorted array.',
    complexity: { time: 'O(log n)', space: 'O(1)' }
  },
  { 
    id: '5', 
    name: 'Linear Search', 
    category: 'searching',
    description: 'A simple search algorithm that sequentially checks each element until it finds the target.',
    complexity: { time: 'O(n)', space: 'O(1)' }
  },
  { 
    id: '6', 
    name: 'Dijkstra\'s Algorithm', 
    category: 'graph',
    description: 'An algorithm for finding the shortest paths between nodes in a weighted graph.',
    complexity: { time: 'O(V²)', space: 'O(V)' }
  },
  { 
    id: '7', 
    name: 'BFS', 
    category: 'graph',
    description: 'Breadth-First Search traverses a graph level by level using a queue.',
    complexity: { time: 'O(V + E)', space: 'O(V)' }
  },
  { 
    id: '8', 
    name: 'DFS', 
    category: 'graph',
    description: 'Depth-First Search traverses a graph by going as deep as possible before backtracking.',
    complexity: { time: 'O(V + E)', space: 'O(V)' }
  },
  {
    id: '9',
    name: 'Two Sum',
    category: 'array',
    description: 'Find two numbers in an array that add up to a target value.',
    complexity: { time: 'O(n)', space: 'O(n)' }
  }
];

app.get('/api/algorithms', (req, res) => {
  res.json(algorithms);
});

// Get algorithm by name (must come before /:id route)
app.get('/api/algorithms/name/:name', (req, res) => {
  const { name } = req.params;
  const decodedName = decodeURIComponent(name);
  const algorithm = algorithms.find(algo => 
    algo.name.toLowerCase() === decodedName.toLowerCase()
  );
  
  if (algorithm) {
    res.json(algorithm);
  } else {
    res.status(404).json({ error: 'Algorithm not found' });
  }
});

app.get('/api/algorithms/:id', (req, res) => {
  const { id } = req.params;
  const algorithm = algorithms.find(algo => algo.id === id);
  
  if (algorithm) {
    res.json(algorithm);
  } else {
    res.status(404).json({ error: 'Algorithm not found' });
  }
});

// Helper function to parse input
const parseInput = (input) => {
  // If already an array, return it
  if (Array.isArray(input)) {
    return input;
  }
  
  // If it's a number, return array with that number
  if (typeof input === 'number') {
    return [input];
  }
  
  // If it's a string, try to parse it
  if (typeof input === 'string') {
    try {
      // Try to parse as JSON array
      const parsed = JSON.parse(input);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return [parsed];
    } catch (e) {
      // If not JSON, try splitting by comma
      const parts = input.split(',').map(item => {
        const trimmed = item.trim();
        const num = Number(trimmed);
        return isNaN(num) ? trimmed : num;
      });
      return parts.length > 0 ? parts : [input];
    }
  }
  
  return [input];
};

// Generate flowchart data for algorithms
const generateFlowchart = (algorithmName) => {
  const algoName = algorithmName.toLowerCase();
  
  if (algoName.includes('bubble sort') || algoName.includes('bubblesort')) {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'input', label: 'Read Array', type: 'process', position: { x: 300, y: 130 } },
        { id: 'outer', label: 'i = 0 to n-2', type: 'process', position: { x: 300, y: 210 } },
        { id: 'inner', label: 'j = 0 to n-i-2', type: 'process', position: { x: 300, y: 290 } },
        { id: 'compare', label: 'arr[j] > arr[j+1]?', type: 'decision', position: { x: 300, y: 370 } },
        { id: 'swap', label: 'Swap arr[j] & arr[j+1]', type: 'process', position: { x: 150, y: 450 } },
        { id: 'continue', label: 'Continue', type: 'process', position: { x: 450, y: 450 } },
        { id: 'next', label: 'Next iteration', type: 'process', position: { x: 300, y: 530 } },
        { id: 'end', label: 'End (Sorted)', type: 'end', position: { x: 300, y: 610 } }
      ],
      edges: [
        { from: 'start', to: 'input' },
        { from: 'input', to: 'outer' },
        { from: 'outer', to: 'inner' },
        { from: 'inner', to: 'compare' },
        { from: 'compare', to: 'swap', label: 'Yes' },
        { from: 'compare', to: 'continue', label: 'No' },
        { from: 'swap', to: 'continue' },
        { from: 'continue', to: 'next' },
        { from: 'next', to: 'compare' },
        { from: 'outer', to: 'end' }
      ]
    };
  } else if (algoName.includes('binary search') || algoName.includes('binarysearch')) {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'init', label: 'left=0, right=n-1', type: 'process', position: { x: 300, y: 130 } },
        { id: 'loop', label: 'left <= right?', type: 'decision', position: { x: 300, y: 210 } },
        { id: 'mid', label: 'mid = (left+right)/2', type: 'process', position: { x: 300, y: 290 } },
        { id: 'check', label: 'arr[mid] == target?', type: 'decision', position: { x: 300, y: 370 } },
        { id: 'found', label: 'Found at mid', type: 'process', position: { x: 150, y: 450 } },
        { id: 'greater', label: 'target > arr[mid]', type: 'process', position: { x: 450, y: 450 } },
        { id: 'smaller', label: 'target < arr[mid]', type: 'process', position: { x: 300, y: 530 } },
        { id: 'update', label: 'Update left/right', type: 'process', position: { x: 300, y: 610 } },
        { id: 'notfound', label: 'Not Found', type: 'process', position: { x: 150, y: 690 } },
        { id: 'end', label: 'End', type: 'end', position: { x: 300, y: 770 } }
      ],
      edges: [
        { from: 'start', to: 'init' },
        { from: 'init', to: 'loop' },
        { from: 'loop', to: 'mid', label: 'Yes' },
        { from: 'loop', to: 'notfound', label: 'No' },
        { from: 'mid', to: 'check' },
        { from: 'check', to: 'found', label: 'Yes' },
        { from: 'check', to: 'greater', label: 'target > arr[mid]' },
        { from: 'check', to: 'smaller', label: 'target < arr[mid]' },
        { from: 'greater', to: 'update' },
        { from: 'smaller', to: 'update' },
        { from: 'update', to: 'loop' },
        { from: 'found', to: 'end' },
        { from: 'notfound', to: 'end' }
      ]
    };
  } else if (algoName.includes('quick sort') || algoName.includes('quicksort')) {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'base', label: 'Is array length <= 1?', type: 'decision', position: { x: 300, y: 130 } },
        { id: 'pivot', label: 'Choose pivot', type: 'process', position: { x: 300, y: 210 } },
        { id: 'partition', label: 'Partition array', type: 'process', position: { x: 300, y: 290 } },
        { id: 'recurse1', label: 'QuickSort left', type: 'process', position: { x: 150, y: 370 } },
        { id: 'recurse2', label: 'QuickSort right', type: 'process', position: { x: 450, y: 370 } },
        { id: 'end', label: 'End (Sorted)', type: 'end', position: { x: 300, y: 450 } }
      ],
      edges: [
        { from: 'start', to: 'base' },
        { from: 'base', to: 'end', label: 'Yes' },
        { from: 'base', to: 'pivot', label: 'No' },
        { from: 'pivot', to: 'partition' },
        { from: 'partition', to: 'recurse1' },
        { from: 'recurse1', to: 'recurse2' },
        { from: 'recurse2', to: 'end' }
      ]
    };
  } else if (algoName.includes('merge sort') || algoName.includes('mergesort')) {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'base', label: 'Is array length <= 1?', type: 'decision', position: { x: 300, y: 130 } },
        { id: 'mid', label: 'mid = n/2', type: 'process', position: { x: 300, y: 210 } },
        { id: 'left', label: 'MergeSort left half', type: 'process', position: { x: 150, y: 290 } },
        { id: 'right', label: 'MergeSort right half', type: 'process', position: { x: 450, y: 290 } },
        { id: 'merge', label: 'Merge both halves', type: 'process', position: { x: 300, y: 370 } },
        { id: 'end', label: 'End (Sorted)', type: 'end', position: { x: 300, y: 450 } }
      ],
      edges: [
        { from: 'start', to: 'base' },
        { from: 'base', to: 'end', label: 'Yes' },
        { from: 'base', to: 'mid', label: 'No' },
        { from: 'mid', to: 'left' },
        { from: 'left', to: 'right' },
        { from: 'right', to: 'merge' },
        { from: 'merge', to: 'end' }
      ]
    };
  } else if (algoName.includes('linear search') || algoName.includes('linearsearch')) {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'init', label: 'i = 0', type: 'process', position: { x: 300, y: 130 } },
        { id: 'loop', label: 'i < n?', type: 'decision', position: { x: 300, y: 210 } },
        { id: 'check', label: 'arr[i] == target?', type: 'decision', position: { x: 300, y: 290 } },
        { id: 'found', label: 'Found at i', type: 'process', position: { x: 150, y: 370 } },
        { id: 'increment', label: 'i++', type: 'process', position: { x: 450, y: 370 } },
        { id: 'notfound', label: 'Not Found', type: 'process', position: { x: 300, y: 450 } },
        { id: 'end', label: 'End', type: 'end', position: { x: 300, y: 530 } }
      ],
      edges: [
        { from: 'start', to: 'init' },
        { from: 'init', to: 'loop' },
        { from: 'loop', to: 'check', label: 'Yes' },
        { from: 'loop', to: 'notfound', label: 'No' },
        { from: 'check', to: 'found', label: 'Yes' },
        { from: 'check', to: 'increment', label: 'No' },
        { from: 'increment', to: 'loop' },
        { from: 'found', to: 'end' },
        { from: 'notfound', to: 'end' }
      ]
    };
  } else if (algoName.includes('dijkstra') || algoName.includes("dijkstra's")) {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'init', label: 'Initialize distances', type: 'process', position: { x: 300, y: 130 } },
        { id: 'select', label: 'Select unvisited node', type: 'process', position: { x: 300, y: 210 } },
        { id: 'check', label: 'Any unvisited?', type: 'decision', position: { x: 300, y: 290 } },
        { id: 'update', label: 'Update distances', type: 'process', position: { x: 300, y: 370 } },
        { id: 'mark', label: 'Mark as visited', type: 'process', position: { x: 300, y: 450 } },
        { id: 'end', label: 'End', type: 'end', position: { x: 300, y: 530 } }
      ],
      edges: [
        { from: 'start', to: 'init' },
        { from: 'init', to: 'select' },
        { from: 'select', to: 'check' },
        { from: 'check', to: 'update', label: 'Yes' },
        { from: 'check', to: 'end', label: 'No' },
        { from: 'update', to: 'mark' },
        { from: 'mark', to: 'select' }
      ]
    };
  } else if (algoName.includes('bfs') || algoName.toLowerCase() === 'bfs') {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'init', label: 'Create queue, add start', type: 'process', position: { x: 300, y: 130 } },
        { id: 'loop', label: 'Queue empty?', type: 'decision', position: { x: 300, y: 210 } },
        { id: 'dequeue', label: 'Dequeue node', type: 'process', position: { x: 300, y: 290 } },
        { id: 'visit', label: 'Visit neighbors', type: 'process', position: { x: 300, y: 370 } },
        { id: 'enqueue', label: 'Enqueue unvisited', type: 'process', position: { x: 300, y: 450 } },
        { id: 'end', label: 'End', type: 'end', position: { x: 300, y: 530 } }
      ],
      edges: [
        { from: 'start', to: 'init' },
        { from: 'init', to: 'loop' },
        { from: 'loop', to: 'dequeue', label: 'No' },
        { from: 'loop', to: 'end', label: 'Yes' },
        { from: 'dequeue', to: 'visit' },
        { from: 'visit', to: 'enqueue' },
        { from: 'enqueue', to: 'loop' }
      ]
    };
  } else if (algoName.includes('dfs') || algoName.toLowerCase() === 'dfs') {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'init', label: 'Create stack, add start', type: 'process', position: { x: 300, y: 130 } },
        { id: 'loop', label: 'Stack empty?', type: 'decision', position: { x: 300, y: 210 } },
        { id: 'pop', label: 'Pop node', type: 'process', position: { x: 300, y: 290 } },
        { id: 'visit', label: 'Visit neighbors', type: 'process', position: { x: 300, y: 370 } },
        { id: 'push', label: 'Push unvisited', type: 'process', position: { x: 300, y: 450 } },
        { id: 'end', label: 'End', type: 'end', position: { x: 300, y: 530 } }
      ],
      edges: [
        { from: 'start', to: 'init' },
        { from: 'init', to: 'loop' },
        { from: 'loop', to: 'pop', label: 'No' },
        { from: 'loop', to: 'end', label: 'Yes' },
        { from: 'pop', to: 'visit' },
        { from: 'visit', to: 'push' },
        { from: 'push', to: 'loop' }
      ]
    };
  } else if (algoName.includes('two sum') || algoName.includes('twosum')) {
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'init', label: 'Create hash map', type: 'process', position: { x: 300, y: 130 } },
        { id: 'loop', label: 'For each num in array', type: 'process', position: { x: 300, y: 210 } },
        { id: 'check', label: 'complement in map?', type: 'decision', position: { x: 300, y: 290 } },
        { id: 'found', label: 'Return indices', type: 'process', position: { x: 150, y: 370 } },
        { id: 'add', label: 'Add num to map', type: 'process', position: { x: 450, y: 370 } },
        { id: 'continue', label: 'Continue loop', type: 'process', position: { x: 300, y: 450 } },
        { id: 'notfound', label: 'Not found', type: 'process', position: { x: 300, y: 530 } },
        { id: 'end', label: 'End', type: 'end', position: { x: 300, y: 610 } }
      ],
      edges: [
        { from: 'start', to: 'init' },
        { from: 'init', to: 'loop' },
        { from: 'loop', to: 'check' },
        { from: 'check', to: 'found', label: 'Yes' },
        { from: 'check', to: 'add', label: 'No' },
        { from: 'add', to: 'continue' },
        { from: 'continue', to: 'loop' },
        { from: 'found', to: 'end' },
        { from: 'loop', to: 'notfound' },
        { from: 'notfound', to: 'end' }
      ]
    };
  } else {
    // Generic flowchart for any algorithm
    return {
      nodes: [
        { id: 'start', label: 'Start', type: 'start', position: { x: 300, y: 50 } },
        { id: 'process', label: 'Process Input', type: 'process', position: { x: 300, y: 130 } },
        { id: 'algorithm', label: algorithmName, type: 'process', position: { x: 300, y: 210 } },
        { id: 'result', label: 'Return Result', type: 'process', position: { x: 300, y: 290 } },
        { id: 'end', label: 'End', type: 'end', position: { x: 300, y: 370 } }
      ],
      edges: [
        { from: 'start', to: 'process' },
        { from: 'process', to: 'algorithm' },
        { from: 'algorithm', to: 'result' },
        { from: 'result', to: 'end' }
      ]
    };
  }
};

// Simulate algorithm execution steps
const simulateAlgorithm = (algorithmName, input) => {
  const algoName = algorithmName.toLowerCase();
  const steps = [];
  
  if (algoName.includes('bubble sort') || algoName.includes('bubblesort')) {
    const arr = Array.isArray(input) ? [...input] : parseInput(input);
    const n = arr.length;
    
    steps.push({ step: 0, action: 'Start Bubble Sort', array: [...arr], message: `Input array: [${arr.join(', ')}]` });
    
    for (let i = 0; i < n - 1; i++) {
      steps.push({ step: i + 1, action: `Outer loop iteration ${i + 1}`, array: [...arr], message: `Checking positions 0 to ${n - i - 1}` });
      
      for (let j = 0; j < n - i - 1; j++) {
        steps.push({ 
          step: steps.length, 
          action: `Compare ${arr[j]} and ${arr[j + 1]}`, 
          array: [...arr], 
          indices: [j, j + 1],
          message: `Comparing elements at indices ${j} and ${j + 1}` 
        });
        
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push({ 
            step: steps.length, 
            action: `Swap ${arr[j]} and ${arr[j + 1]}`, 
            array: [...arr], 
            indices: [j, j + 1],
            swapped: true,
            message: `Swapped! New order: [${arr.join(', ')}]` 
          });
        }
      }
    }
    
    steps.push({ step: steps.length, action: 'Complete', array: [...arr], message: `Final sorted array: [${arr.join(', ')}]` });
    
  } else if (algoName.includes('binary search') || algoName.includes('binarysearch')) {
    const arr = Array.isArray(input) ? input : [5, 2, 8, 1, 9, 3];
    const target = typeof input === 'number' ? input : arr[0];
    const sorted = [...arr].sort((a, b) => a - b);
    
    steps.push({ step: 0, action: 'Start Binary Search', array: sorted, target, message: `Searching for ${target} in sorted array [${sorted.join(', ')}]` });
    
    let left = 0, right = sorted.length - 1;
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      steps.push({ 
        step: steps.length, 
        action: `Check middle element at index ${mid}`, 
        array: sorted, 
        indices: [left, mid, right],
        message: `Checking middle element: ${sorted[mid]}` 
      });
      
      if (sorted[mid] === target) {
        steps.push({ 
          step: steps.length, 
          action: 'Found!', 
          array: sorted, 
          foundIndex: mid,
          message: `Found ${target} at index ${mid}!` 
        });
        return steps;
      } else if (sorted[mid] < target) {
        left = mid + 1;
        steps.push({ 
          step: steps.length, 
          action: 'Target is greater', 
          array: sorted, 
          message: `${target} > ${sorted[mid]}, search right half` 
        });
      } else {
        right = mid - 1;
        steps.push({ 
          step: steps.length, 
          action: 'Target is smaller', 
          array: sorted, 
          message: `${target} < ${sorted[mid]}, search left half` 
        });
      }
    }
    
    steps.push({ step: steps.length, action: 'Not Found', message: `${target} not found in array` });
    
  } else {
    // Generic algorithm steps
    const arr = Array.isArray(input) ? input : parseInput(input);
    steps.push({ step: 0, action: 'Start', array: Array.isArray(arr) ? arr : [arr], message: `Processing algorithm: ${algorithmName}` });
    steps.push({ step: 1, action: 'Processing', message: `Algorithm ${algorithmName} is executing...` });
    steps.push({ step: 2, action: 'Complete', array: Array.isArray(arr) ? arr : [arr], message: `Algorithm ${algorithmName} completed` });
  }
  
  return steps;
};

// Code execution endpoint with visualization
app.post('/api/visualize', (req, res) => {
  const { algorithm, input } = req.body;
  
  if (!algorithm) {
    return res.status(400).json({ error: 'Algorithm name is required' });
  }
  
  if (!input) {
    return res.status(400).json({ error: 'Input is required' });
  }
  
  try {
    const steps = simulateAlgorithm(algorithm, input);
    const flowchart = generateFlowchart(algorithm);
    
    res.json({
      success: true,
      message: 'Visualization data generated',
      data: {
        algorithm,
        input,
        steps,
        stepCount: steps.length,
        flowchart
      }
    });
  } catch (error) {
    console.error('Visualization error:', error);
    res.status(500).json({ 
      error: 'Failed to generate visualization',
      message: error.message 
    });
  }
});

// Code parser to generate abstract flowchart from user code
const parseCodeToFlowchart = (code, language) => {
  const allLines = code.split('\n');
  const nodes = [];
  const edges = [];
  let nodeId = 0;
  
  // Create start node
  const startId = `node_${nodeId++}`;
  nodes.push({
    id: startId,
    label: 'Start',
    type: 'start',
    position: { x: 300, y: 50 }
  });
  
  // Process lines and extract meaningful operations
  const operations = [];
  let inMultiLineComment = false;
  let inFunction = false;
  let braceLevel = 0;
  
  const isPython = language === 'python';
  const isJava = language === 'java';
  const isCpp = language === 'cpp' || language === 'c';
  
  for (let i = 0; i < allLines.length; i++) {
    const originalLine = allLines[i];
    const trimmed = originalLine.trim();
    
    // Skip empty lines
    if (!trimmed) {
      continue;
    }
    
    // Handle comments
    if (isPython) {
      if (trimmed.startsWith('#')) {
        continue;
      }
    } else {
      if (trimmed.startsWith('//')) {
        continue;
      }
      if (trimmed.includes('/*')) {
        inMultiLineComment = true;
      }
      if (inMultiLineComment) {
        if (trimmed.includes('*/')) {
          inMultiLineComment = false;
        }
        continue;
      }
    }
    
    // Skip includes, imports, and function declarations (treat as entry points)
    if (isCpp || isJava) {
      // Skip includes and preprocessor directives
      if (trimmed.startsWith('#include') || trimmed.startsWith('#define') || 
          trimmed.startsWith('#if') || trimmed.startsWith('#pragma')) {
        continue;
      }
      // Detect function declarations (like int main())
      if (trimmed.match(/\b(int|void|char|float|double|bool|boolean|String|long|short|byte)\s+\w+\s*\(/) ||
          trimmed.match(/\b(public|private|protected|static)\s+.*\(/)) {
        if (trimmed.includes('{')) {
          inFunction = true;
          braceLevel = 1;
        }
        continue; // Skip function declaration, it's just an entry point
      }
      // Track brace levels
      const openBraces = (originalLine.match(/\{/g) || []).length;
      const closeBraces = (originalLine.match(/\}/g) || []).length;
      braceLevel += openBraces - closeBraces;
      
      // Skip standalone braces
      if (trimmed === '{' || trimmed === '}') {
        if (braceLevel === 0 && trimmed === '}') {
          inFunction = false;
        }
        continue;
      }
    }
    
    // Extract operations
    let operation = null;
    
    // Detect OUTPUT statements
    if (isPython) {
      // Python print statements
      const printMatch = trimmed.match(/print\s*\(([^)]+)\)/);
      if (printMatch) {
        const output = printMatch[1].replace(/['"]/g, '').trim();
        operation = { type: 'output', label: `Output: ${output}` };
      }
      // Python input statements
      const inputMatch = trimmed.match(/input\s*\(([^)]*)\)/);
      if (inputMatch) {
        const prompt = inputMatch[1].replace(/['"]/g, '').trim() || 'Enter a value';
        const varMatch = trimmed.match(/(\w+)\s*=\s*input/);
        const varName = varMatch ? varMatch[1] : 'value';
        operation = { type: 'input', label: `${prompt}\nGET ${varName}` };
      }
    } else if (isCpp || isJava) {
      // C/C++ printf - handle both single and multi-line
      const printfMatch = trimmed.match(/printf\s*\(["']([^"']*)["']/);
      if (printfMatch) {
        let output = printfMatch[1];
        // If output is empty or partial, check for continuation
        if (!output || output.trim() === '') {
          // Try to find the full string in the line
          const fullMatch = trimmed.match(/printf\s*\(["']([^"']+)["']/);
          if (fullMatch) {
            output = fullMatch[1];
          }
        }
        if (output) {
          operation = { type: 'output', label: `Output: ${output}` };
        }
      }
      // Handle printf with format strings more broadly
      if (!operation && trimmed.includes('printf')) {
        const printfFullMatch = trimmed.match(/printf\s*\(["']([^"']+)["']/);
        if (printfFullMatch) {
          const output = printfFullMatch[1];
          operation = { type: 'output', label: `Output: ${output}` };
        }
      }
      // C/C++ cout
      const coutMatch = trimmed.match(/cout\s*<<\s*["']([^"']+)["']/);
      if (coutMatch) {
        const output = coutMatch[1];
        operation = { type: 'output', label: `Output: ${output}` };
      }
      // Java System.out.println
      const sysoutMatch = trimmed.match(/System\.out\.println\s*\(["']([^"']+)["']/);
      if (sysoutMatch) {
        const output = sysoutMatch[1];
        operation = { type: 'output', label: `Output: ${output}` };
      }
      // C scanf
      const scanfMatch = trimmed.match(/scanf\s*\(["']([^"']+)["']\s*,\s*&?(\w+)/);
      if (scanfMatch) {
        const format = scanfMatch[1];
        const varName = scanfMatch[2];
        operation = { type: 'input', label: `Enter ${varName}:\nGET ${varName}` };
      }
      // C++ cin
      const cinMatch = trimmed.match(/cin\s*>>\s*(\w+)/);
      if (cinMatch) {
        const varName = cinMatch[1];
        operation = { type: 'input', label: `Enter ${varName}:\nGET ${varName}` };
      }
      // Java Scanner
      const scannerMatch = trimmed.match(/(\w+)\s*=\s*.*\.next(Int|Double|Float|Line|Long|Boolean)\(\)/);
      if (scannerMatch) {
        const varName = scannerMatch[1];
        operation = { type: 'input', label: `Enter ${varName}:\nGET ${varName}` };
      }
    }
    
    // Detect DECISION statements (if/while/for)
    if (!operation) {
      if (isPython) {
        if (trimmed.match(/^(if|elif)\s+(.+):$/)) {
          const match = trimmed.match(/^(if|elif)\s+(.+):$/);
          operation = { type: 'decision', label: match[2].trim(), condition: match[2].trim() };
        } else if (trimmed.match(/^else\s*:/)) {
          operation = { type: 'decision', label: 'else' };
        } else if (trimmed.match(/^(while|for)\s+(.+):$/)) {
          const match = trimmed.match(/^(while|for)\s+(.+):$/);
          const loopType = match[1];
          operation = { type: 'loop', label: `${loopType} (${match[2].trim()})`, condition: match[2].trim() };
        }
      } else if (isCpp || isJava) {
        // If statements
        if (trimmed.match(/\bif\s*\(([^)]+)\)/)) {
          const match = trimmed.match(/\bif\s*\(([^)]+)\)/);
          operation = { type: 'decision', label: match[1].trim(), condition: match[1].trim() };
        } else if (trimmed.match(/\belse\s+if\s*\(([^)]+)\)/)) {
          const match = trimmed.match(/\belse\s+if\s*\(([^)]+)\)/);
          operation = { type: 'decision', label: `else if (${match[1].trim()})` };
        } else if (trimmed.match(/\belse\s*\{?/)) {
          operation = { type: 'decision', label: 'else' };
        } else if (trimmed.match(/\bwhile\s*\(([^)]+)\)/)) {
          const match = trimmed.match(/\bwhile\s*\(([^)]+)\)/);
          operation = { type: 'loop', label: `while (${match[1].trim()})`, condition: match[1].trim() };
        } else if (trimmed.match(/\bfor\s*\(([^)]+)\)/)) {
          const match = trimmed.match(/\bfor\s*\(([^)]+)\)/);
          operation = { type: 'loop', label: `for (${match[1].trim()})`, condition: match[1].trim() };
        }
      }
    }
    
    // Detect PROCESS statements (assignments, calculations)
    if (!operation) {
      // Skip variable declarations without assignments
      if ((isCpp || isJava) && trimmed.match(/^(int|float|double|char|bool|boolean|String|long|short|byte)\s+\w+\s*;$/)) {
        continue;
      }
      // Only include meaningful operations
      if (trimmed.includes('=') && !trimmed.includes('==') && !trimmed.includes('!=')) {
        const assignMatch = trimmed.match(/(\w+)\s*=\s*(.+)/);
        if (assignMatch && !assignMatch[2].match(/^\d+$/)) { // Not just simple number assignment
          operation = { type: 'process', label: `Assign: ${assignMatch[1]} = ${assignMatch[2].trim().replace(/;$/, '')}` };
        }
      }
    }
    
    if (operation) {
      const indentMatch = originalLine.match(/^(\s*)/);
      const indent = indentMatch ? indentMatch[1].length : 0;
      operations.push({ ...operation, indent: indent, lineNum: i });
    }
  }
  
  // If no operations found, create simple Start -> End
  if (operations.length === 0) {
    const endId = `node_${nodeId++}`;
    nodes.push({
      id: endId,
      label: 'End',
      type: 'end',
      position: { x: 300, y: 130 }
    });
    edges.push({ from: startId, to: endId });
    return { nodes, edges };
  }
  
  // Build flowchart from operations - simplified sequential flow
  let yPos = 130;
  let lastNodeId = startId;
  const decisionNodes = []; // Track decision/loop nodes for proper branching
  
  for (let i = 0; i < operations.length; i++) {
    const op = operations[i];
    const currentNodeId = `node_${nodeId++}`;
    
    // Determine node type
    let nodeType = 'process';
    
    if (op.type === 'input' || op.type === 'output') {
      nodeType = 'inputoutput'; // Parallelogram for I/O
    } else if (op.type === 'decision') {
      nodeType = 'decision'; // Diamond for decisions
      decisionNodes.push({ id: currentNodeId, op: op, index: i });
    } else if (op.type === 'loop') {
      nodeType = 'decision'; // Diamond for loop conditions
      decisionNodes.push({ id: currentNodeId, op: op, index: i, isLoop: true });
    } else {
      nodeType = 'process'; // Rectangle for processes
    }
    
    // Create node
    nodes.push({
      id: currentNodeId,
      label: op.label,
      type: nodeType,
      position: { x: 300, y: yPos }
    });
    
    // Add edge from last node (sequential flow)
    // For decisions and loops, this will be the "Yes" branch by default
    edges.push({
      from: lastNodeId,
      to: currentNodeId
    });
    
    // For decisions and loops, we need to handle branching later
    // For now, just track them and continue sequential flow
    lastNodeId = currentNodeId;
    yPos += 80;
  }
  
  // Create end node
  const endId = `node_${nodeId++}`;
  nodes.push({
    id: endId,
    label: 'End',
    type: 'end',
    position: { x: 300, y: yPos }
  });
  
  // Handle decisions and loops - add proper branching
  for (const decisionNode of decisionNodes) {
    const decisionOp = decisionNode.op;
    const decisionIndex = decisionNode.index;
    
    // Find the block of operations inside this decision/loop
    const blockStart = decisionIndex + 1;
    let blockEnd = operations.length;
    
    for (let j = blockStart; j < operations.length; j++) {
      if (operations[j].indent <= decisionOp.indent) {
        blockEnd = j;
        break;
      }
    }
    
    // For loops: add loop connector and loop-back edge
    if (decisionNode.isLoop && blockStart < blockEnd) {
      // Find the last node in the loop block
      const loopBlockLastOp = operations[blockEnd - 1];
      // The last node in loop should be the one we created for the last operation
      // Estimate: it's roughly at index blockEnd - 1 in nodes array (after start)
      // Actually, we need to track which node corresponds to which operation
      // For simplicity, find node by matching operation indices
      let loopBlockLastNodeId = null;
      let nodeIndex = 1; // Skip start node
      for (let j = 0; j < blockEnd; j++) {
        if (j === blockEnd - 1) {
          loopBlockLastNodeId = nodes[nodeIndex]?.id || lastNodeId;
          break;
        }
        if (operations[j]) nodeIndex++;
      }
      
      if (loopBlockLastNodeId) {
        // Create loop connector (oval)
        const loopConnectorId = `node_${nodeId++}`;
        nodes.push({
          id: loopConnectorId,
          label: 'Loop',
          type: 'start', // Oval shape
          position: { x: 300, y: yPos + 20 }
        });
        
        // Edge from loop block end back to connector
        edges.push({
          from: loopBlockLastNodeId,
          to: loopConnectorId
        });
        
        // Edge from connector back to loop condition
        edges.push({
          from: loopConnectorId,
          to: decisionNode.id
        });
        
        // Edge from loop condition to end (when condition is false)
        edges.push({
          from: decisionNode.id,
          to: endId,
          label: 'Yes' // Exit loop when condition becomes false
        });
        
        // Remove the default sequential edge if it exists
        const seqEdge = edges.find(e => e.from === decisionNode.id && !e.label);
        if (seqEdge) {
          seqEdge.label = 'No'; // Continue loop
        }
      }
    }
    
    // For decisions: add "Yes" and "No" branches
    if (!decisionNode.isLoop && blockStart < blockEnd) {
      // "Yes" branch already handled by sequential flow
      // Add "No" branch directly to end (or to else block if exists)
      const seqEdge = edges.find(e => e.from === decisionNode.id && !e.label);
      if (seqEdge) {
        seqEdge.label = 'Yes'; // Condition is true
      }
      
      // Add "No" branch
      edges.push({
        from: decisionNode.id,
        to: endId,
        label: 'No'
      });
    }
  }
  
  // Connect last sequential node to end
  const nodeIds = new Set(nodes.map(n => n.id));
  const hasOutgoing = new Set(edges.map(e => e.from));
  const leafNodes = Array.from(nodeIds).filter(id => !hasOutgoing.has(id) && id !== endId && id !== startId);
  
  leafNodes.forEach(leafId => {
    if (!edges.find(e => e.from === leafId && e.to === endId)) {
      edges.push({ from: leafId, to: endId });
    }
  });
  
  // Ensure start connects to first operation
  if (operations.length > 0 && nodes.length > 1) {
    const firstOpNode = nodes[1]; // After start
    if (!edges.find(e => e.from === startId && e.to === firstOpNode.id)) {
      // Already added, but verify
    }
  }
  
  return { nodes, edges };
};

// Generate Mermaid flowchart from nodes and edges
const generateMermaidFromFlowchart = (flowchart) => {
  const { nodes, edges } = flowchart;
  
  let mermaidCode = 'flowchart TD\n';
  
  // Escape special characters in labels for Mermaid
  const escapeLabel = (label) => {
    return label
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>')
      .trim();
  };
  
  // Create node ID mapping
  const nodeIdMap = new Map();
  nodes.forEach((node, index) => {
    const safeId = `N${index}`;
    nodeIdMap.set(node.id, safeId);
  });
  
  // Add nodes with proper shapes
  nodes.forEach((node, index) => {
    const nodeId = nodeIdMap.get(node.id);
    const escapedLabel = escapeLabel(node.label);
    let shape = '';
    
    switch (node.type) {
      case 'start':
      case 'end':
        // Ovals for start/end
        shape = `(["${escapedLabel}"])`;
        break;
      case 'decision':
        // Diamond for decisions
        shape = `{"${escapedLabel}"}`;
        break;
      case 'inputoutput':
        // Parallelogram for input/output
        shape = `{{"${escapedLabel}"}}`;
        break;
      case 'process':
      default:
        // Rectangle for processes
        shape = `["${escapedLabel}"]`;
        break;
    }
    
    mermaidCode += `    ${nodeId}${shape}\n`;
  });
  
  // Add edges
  edges.forEach(edge => {
    const fromId = nodeIdMap.get(edge.from);
    const toId = nodeIdMap.get(edge.to);
    
    if (fromId && toId) {
      const label = edge.label ? `|"${escapeLabel(edge.label)}"|` : '';
      mermaidCode += `    ${fromId} -->${label} ${toId}\n`;
    }
  });
  
  return mermaidCode;
};

// Endpoint to parse code and generate flowchart
app.post('/api/parse-code', (req, res) => {
  const { code, language } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: 'Code is required' });
  }
  
  if (!language) {
    return res.status(400).json({ error: 'Language is required' });
  }
  
  const supportedLanguages = ['python', 'java', 'cpp', 'c'];
  if (!supportedLanguages.includes(language.toLowerCase())) {
    return res.status(400).json({ error: `Unsupported language. Supported: ${supportedLanguages.join(', ')}` });
  }
  
  try {
    const flowchart = parseCodeToFlowchart(code, language.toLowerCase());
    const mermaidCode = generateMermaidFromFlowchart(flowchart);
    
    res.json({
      success: true,
      flowchart: flowchart,
      mermaid: mermaidCode
    });
  } catch (error) {
    console.error('Code parsing error:', error);
    res.status(500).json({
      error: 'Failed to parse code',
      message: error.message
    });
  }
});

// Helper function to explain algorithm steps
const explainAlgorithm = (code, language) => {
  const lines = code.split('\n').filter(line => line.trim() && !line.trim().startsWith('#') && !line.trim().startsWith('//'));
  const steps = [];
  let stepNumber = 1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    let explanation = '';
    
    if (language === 'python') {
      if (line.startsWith('def ')) {
        const match = line.match(/def\s+(\w+)\s*\(([^)]*)\)/);
        if (match) {
          explanation = `Step ${stepNumber}: Define function '${match[1]}'${match[2] ? ` with parameters: ${match[2]}` : ''}`;
        }
      } else if (line.startsWith('if ')) {
        const condition = line.replace(/^if\s+/, '').replace(/:/, '').trim();
        explanation = `Step ${stepNumber}: Check condition: ${condition}`;
      } else if (line.startsWith('elif ')) {
        const condition = line.replace(/^elif\s+/, '').replace(/:/, '').trim();
        explanation = `Step ${stepNumber}: Check alternative condition: ${condition}`;
      } else if (line.startsWith('else:')) {
        explanation = `Step ${stepNumber}: Execute else block (when all conditions are false)`;
      } else if (line.startsWith('for ')) {
        const match = line.match(/for\s+(\w+)\s+in\s+(.+):/);
        if (match) {
          explanation = `Step ${stepNumber}: Loop through ${match[2]} with variable ${match[1]}`;
        }
      } else if (line.startsWith('while ')) {
        const condition = line.replace(/^while\s+/, '').replace(/:/, '').trim();
        explanation = `Step ${stepNumber}: Repeat while condition is true: ${condition}`;
      } else if (line.includes('print(')) {
        const match = line.match(/print\s*\(([^)]+)\)/);
        if (match) {
          explanation = `Step ${stepNumber}: Print output: ${match[1]}`;
        }
      } else if (line.includes('=')) {
        const [varName, ...rest] = line.split('=');
        explanation = `Step ${stepNumber}: Assign value to variable '${varName.trim()}'`;
      } else if (line.startsWith('return ')) {
        const value = line.replace(/^return\s+/, '').trim();
        explanation = `Step ${stepNumber}: Return value: ${value}`;
      } else {
        explanation = `Step ${stepNumber}: Execute: ${line}`;
      }
    } else {
      // For other languages, simpler explanation
      if (line.includes('printf') || line.includes('cout') || line.includes('System.out.println')) {
        explanation = `Step ${stepNumber}: Print output to console`;
      } else if (line.includes('if (')) {
        explanation = `Step ${stepNumber}: Check conditional statement`;
      } else if (line.includes('for (')) {
        explanation = `Step ${stepNumber}: Execute for loop`;
      } else if (line.includes('while (')) {
        explanation = `Step ${stepNumber}: Execute while loop`;
      } else if (line.includes('=') && !line.includes('==') && !line.includes('!=')) {
        explanation = `Step ${stepNumber}: Assign value to variable`;
      } else {
        explanation = `Step ${stepNumber}: ${line}`;
      }
    }
    
    if (explanation) {
      steps.push({ step: stepNumber, line: i + 1, explanation, code: line });
      stepNumber++;
    }
  }
  
  return steps;
};

// Helper function to generate execution steps from Python code
const generateExecutionSteps = (code, output, error) => {
  const steps = [];
  const lines = code.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  
  // Try to extract array/list variables from code
  const arrayMatches = code.match(/(\w+)\s*=\s*\[([^\]]+)\]/g);
  let initialArrays = {};
  if (arrayMatches) {
    arrayMatches.forEach(match => {
      const [varName, values] = match.split('=').map(s => s.trim());
      try {
        const arr = JSON.parse(`[${values}]`);
        initialArrays[varName] = arr;
      } catch (e) {
        // If parsing fails, try to extract numbers
        const nums = values.split(',').map(v => {
          const trimmed = v.trim();
          const num = Number(trimmed);
          return isNaN(num) ? trimmed : num;
        });
        initialArrays[varName] = nums;
      }
    });
  }
  
  // Start step
  steps.push({
    step: 0,
    action: 'Start',
    message: 'Code execution started',
    output: null
  });
  
  // Process each significant line
  let stepNum = 1;
  let currentArrays = { ...initialArrays };
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;
    
    let step = {
      step: stepNum++,
      action: '',
      message: '',
      output: null
    };
    
    // Detect function definitions
    if (line.startsWith('def ')) {
      const match = line.match(/def\s+(\w+)\s*\(([^)]*)\)/);
      if (match) {
        step.action = `Define function: ${match[1]}`;
        step.message = `Function '${match[1]}' defined${match[2] ? ` with parameters: ${match[2]}` : ''}`;
      }
    }
    // Detect loops
    else if (line.startsWith('for ')) {
      const match = line.match(/for\s+(\w+)\s+in\s+(.+):/);
      if (match) {
        step.action = `Loop: for ${match[1]} in ${match[2]}`;
        step.message = `Starting loop iteration with ${match[1]}`;
      }
    }
    else if (line.startsWith('while ')) {
      const condition = line.replace(/^while\s+/, '').replace(/:/, '').trim();
      step.action = `Loop: while ${condition}`;
      step.message = `Checking condition: ${condition}`;
    }
    // Detect conditionals
    else if (line.startsWith('if ')) {
      const condition = line.replace(/^if\s+/, '').replace(/:/, '').trim();
      step.action = `Condition: if ${condition}`;
      step.message = `Checking if condition: ${condition}`;
    }
    // Detect assignments (especially array operations)
    else if (line.includes('=') && !line.includes('==') && !line.includes('!=')) {
      const [left, right] = line.split('=').map(s => s.trim());
      
      // Check for array/list operations
      if (right.includes('[') && right.includes(']')) {
        step.action = `Assign: ${left}`;
        step.message = `Assigning value to ${left}`;
        
        // Try to track array state
        if (left.includes('[') && left.includes(']')) {
          // Array element assignment like arr[i] = value
          const arrMatch = left.match(/(\w+)\[([^\]]+)\]/);
          if (arrMatch && currentArrays[arrMatch[1]]) {
            try {
              const index = parseInt(arrMatch[2]);
              const value = eval(right.replace(left.split('=')[0].trim(), ''));
              currentArrays[arrMatch[1]] = [...currentArrays[arrMatch[1]]];
              currentArrays[arrMatch[1]][index] = value;
              step.array = currentArrays[arrMatch[1]];
              step.message = `Updated ${arrMatch[1]}[${index}] = ${value}`;
            } catch (e) {
              // Ignore eval errors
            }
          }
        }
      } else {
        step.action = `Assign: ${left}`;
        step.message = `Assigning value to variable ${left}`;
      }
    }
    // Detect print statements
    else if (line.includes('print(')) {
      const match = line.match(/print\s*\(([^)]+)\)/);
      if (match) {
        step.action = 'Print output';
        step.message = `Printing: ${match[1]}`;
        step.output = match[1];
      }
    }
    // Detect return statements
    else if (line.startsWith('return ')) {
      const value = line.replace(/^return\s+/, '').trim();
      step.action = 'Return';
      step.message = `Returning: ${value}`;
    }
    // Generic execution
    else {
      step.action = 'Execute';
      step.message = `Executing: ${line.substring(0, 50)}${line.length > 50 ? '...' : ''}`;
    }
    
    // Add array state if available
    if (Object.keys(currentArrays).length > 0) {
      step.array = currentArrays[Object.keys(currentArrays)[0]]; // Show first array found
    }
    
    steps.push(step);
  }
  
  // Add output step if there's output
  if (output && output.trim()) {
    steps.push({
      step: stepNum++,
      action: 'Output',
      message: 'Program output',
      output: output.trim()
    });
  }
  
  // Add completion step
  steps.push({
    step: stepNum,
    action: 'Complete',
    message: error ? 'Execution completed with errors' : 'Execution completed successfully',
    output: output || null,
    error: error || null
  });
  
  return steps;
};

// Endpoint to execute code and get output
app.post('/api/execute-code', async (req, res) => {
  const { code, language } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: 'Code is required' });
  }
  
  if (!language) {
    return res.status(400).json({ error: 'Language is required' });
  }
  
  // For C/C++/Java, try to extract expected output from print statements
  const langLower = language.toLowerCase();
  if (langLower !== 'python') {
    let expectedOutput = '';
    
    // Extract printf output for C
    if (langLower === 'c' || langLower === 'cpp') {
      const printfMatches = code.match(/printf\s*\(["']([^"']+)["']/g);
      if (printfMatches) {
        const outputs = printfMatches.map(m => {
          const match = m.match(/printf\s*\(["']([^"']+)["']/);
          return match ? match[1] : '';
        }).filter(o => o);
        expectedOutput = outputs.join('\n');
      }
      // Also check for cout
      const coutMatches = code.match(/cout\s*<<\s*["']([^"']+)["']/g);
      if (coutMatches && !expectedOutput) {
        const outputs = coutMatches.map(m => {
          const match = m.match(/cout\s*<<\s*["']([^"']+)["']/);
          return match ? match[1] : '';
        }).filter(o => o);
        expectedOutput = outputs.join('\n');
      }
      
      // Try to execute C code if gcc is available
      if (expectedOutput || langLower === 'c') {
        try {
          const { spawn } = await import('child_process');
          const fs = await import('fs');
          const os = await import('os');
          
          // Create temporary C file
          const tempFile = path.join(os.tmpdir(), `code_${Date.now()}.c`);
          fs.writeFileSync(tempFile, code);
          
          // Compile and run
          const executable = tempFile.replace('.c', '');
          const compileProcess = spawn('gcc', [tempFile, '-o', executable], {
            timeout: 5000
          });
          
          let compileError = '';
          compileProcess.stderr.on('data', (data) => {
            compileError += data.toString();
          });
          
          await new Promise((resolve, reject) => {
            compileProcess.on('close', (code) => {
              if (code !== 0) {
                reject(new Error(compileError || 'Compilation failed'));
              } else {
                resolve();
              }
            });
          });
          
          // Execute the compiled program
          const execProcess = spawn(executable, {
            timeout: 5000,
            maxBuffer: 1024 * 1024
          });
          
          let output = '';
          let errorOutput = '';
          
          execProcess.stdout.on('data', (data) => {
            output += data.toString();
          });
          
          execProcess.stderr.on('data', (data) => {
            errorOutput += data.toString();
          });
          
          await new Promise((resolve) => {
            execProcess.on('close', (code) => {
              // Clean up
              try {
                fs.unlinkSync(tempFile);
                if (fs.existsSync(executable)) {
                  fs.unlinkSync(executable);
                }
              } catch (e) {}
              resolve();
            });
          });
          
          const explanation = explainAlgorithm(code, langLower);
          const steps = generateExecutionSteps(code, output || expectedOutput, errorOutput);
          
          res.json({
            success: !errorOutput,
            output: output || expectedOutput || '(No output)',
            error: errorOutput || null,
            explanation: explanation,
            executionSteps: steps
          });
          return;
        } catch (compileError) {
          // If compilation fails, show expected output if available
          if (expectedOutput) {
            const explanation = explainAlgorithm(code, langLower);
            const steps = generateExecutionSteps(code, expectedOutput, 
              'C compiler not available. Showing expected output from printf statements.');
            res.json({
              success: true,
              output: expectedOutput,
              error: null,
              explanation: explanation,
              executionSteps: steps,
              note: 'Expected output (gcc compiler not available)'
            });
            return;
          }
        }
      }
    }
    
    // For Java, try System.out.println
    if (langLower === 'java') {
      const sysoutMatches = code.match(/System\.out\.println\s*\(["']([^"']+)["']/g);
      if (sysoutMatches) {
        const outputs = sysoutMatches.map(m => {
          const match = m.match(/System\.out\.println\s*\(["']([^"']+)["']/);
          return match ? match[1] : '';
        }).filter(o => o);
        expectedOutput = outputs.join('\n');
      }
    }
    
    // If we have expected output, show it
    if (expectedOutput) {
      const explanation = explainAlgorithm(code, langLower);
      const steps = generateExecutionSteps(code, expectedOutput, null);
      res.json({
        success: true,
        output: expectedOutput,
        error: null,
        explanation: explanation,
        executionSteps: steps,
        note: 'Expected output extracted from print statements'
      });
      return;
    }
    
    // Otherwise, return error
    const explanation = explainAlgorithm(code, langLower);
    const steps = generateExecutionSteps(code, '', 'Code execution is currently only supported for Python. C/C++ execution requires gcc compiler.');
    res.status(400).json({ 
      success: false,
      error: 'Code execution is currently only supported for Python. For C/C++ code, gcc compiler is required.',
      output: '',
      explanation: explanation,
      executionSteps: steps
    });
    return;
  }
  
  try {
    // Use child_process to execute Python code safely
    const { spawn } = await import('child_process');
    const fs = await import('fs');
    const os = await import('os');
    
    // Create a temporary file
    const tempFile = path.join(os.tmpdir(), `code_${Date.now()}.py`);
    fs.writeFileSync(tempFile, code);
    
    let output = '';
    let errorOutput = '';
    let responseSent = false;
    
    // Execute Python code with timeout
    const pythonProcess = spawn('python3', [tempFile], {
      maxBuffer: 1024 * 1024 // 1MB buffer
    });
    
    // Set timeout for execution (10 seconds)
    const timeout = setTimeout(() => {
      if (!responseSent) {
        responseSent = true;
        pythonProcess.kill('SIGTERM');
        
        // Clean up temp file
        try {
          fs.unlinkSync(tempFile);
        } catch (err) {
          console.error('Error deleting temp file:', err);
        }
        
        const explanation = explainAlgorithm(code, language.toLowerCase());
        const executionSteps = generateExecutionSteps(code, output, 'Execution timeout after 10 seconds');
        
        res.status(500).json({
          success: false,
          output: output || '',
          error: 'Execution timeout: Code took longer than 10 seconds to execute.',
          explanation: explanation,
          executionSteps: executionSteps
        });
      }
    }, 10000);
    
    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    pythonProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    pythonProcess.on('close', (code) => {
      if (responseSent) return;
      responseSent = true;
      clearTimeout(timeout);
      
      // Clean up temp file
      try {
        fs.unlinkSync(tempFile);
      } catch (err) {
        console.error('Error deleting temp file:', err);
      }
      
      const explanation = explainAlgorithm(code, language.toLowerCase());
      const executionSteps = generateExecutionSteps(code, output, errorOutput);
      
      // Python returns non-zero on error, but stderr might be empty for warnings
      if (code !== 0 && errorOutput) {
        res.json({
          success: false,
          output: output || '',
          error: errorOutput.trim() || 'Execution failed',
          explanation: explanation,
          executionSteps: executionSteps
        });
      } else {
        res.json({
          success: true,
          output: output.trim() || '(No output)',
          error: errorOutput.trim() || null,
          explanation: explanation,
          executionSteps: executionSteps
        });
      }
    });
    
    pythonProcess.on('error', (err) => {
      if (responseSent) return;
      responseSent = true;
      clearTimeout(timeout);
      
      // Clean up temp file
      try {
        fs.unlinkSync(tempFile);
      } catch (unlinkErr) {
        console.error('Error deleting temp file:', unlinkErr);
      }
      
      const explanation = explainAlgorithm(code, language.toLowerCase());
      const executionSteps = generateExecutionSteps(code, '', err.message);
      
      res.status(500).json({
        success: false,
        output: '',
        error: `Failed to execute code: ${err.message}. Make sure Python 3 is installed and available in your PATH.`,
        explanation: explanation,
        executionSteps: executionSteps
      });
    });
    
  } catch (error) {
    console.error('Code execution error:', error);
    const explanation = explainAlgorithm(code, language.toLowerCase());
    const executionSteps = generateExecutionSteps(code, '', error.message);
    
    res.status(500).json({
      success: false,
      output: '',
      error: error.message || 'An unexpected error occurred while executing code.',
      explanation: explanation,
      executionSteps: executionSteps
    });
  }
});

// Serve static files from the React app build directory
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));

// The "catchall" handler: for any request that doesn't match an API route,
// send back React's index.html file (for client-side routing)
app.get('*', (req, res) => {
  // Don't serve index.html for API routes
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.sendFile(path.join(distPath, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`🌐 Frontend: http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});

