// src/utils/dijkstra.js
import graph from "../constants/campusGraph.json";

export function getRouteCoordinates(startId, endId) {
  if (!startId || !endId || startId === endId) return [];

  const distances = {};
  const previous = {};
  const queue = new Set(Object.keys(graph.nodes));

  // Initialize
  for (const node in graph.nodes) {
    distances[node] = Infinity;
    previous[node] = null;
  }
  distances[startId] = 0;

  while (queue.size > 0) {
    // Find node with min distance
    let minNode = null;
    queue.forEach((node) => {
      if (!minNode || distances[node] < distances[minNode]) minNode = node;
    });
    if (minNode === endId) break;

    queue.delete(minNode);

    // Find neighbors
    graph.edges.forEach((edge) => {
      if (edge.from === minNode || edge.to === minNode) {
        const neighbor = edge.from === minNode ? edge.to : edge.from;
        if (!queue.has(neighbor)) return;

        const alt = distances[minNode] + edge.distance;
        if (alt < distances[neighbor]) {
          distances[neighbor] = alt;
          previous[neighbor] = minNode;
        }
      }
    });
  }

  // Build path
  const path = [];
  let current = endId;
  while (current) {
    path.unshift(current);
    current = previous[current];
  }

  if (path[0] !== startId) return []; // No path found

  return path.map((id) => {
    const node = graph.nodes[id];
    return { latitude: node.lat, longitude: node.lng };
  });
}