import Diagram from 'diagram-js';
import coreModule from 'diagram-js/lib/core';
import modelingModule from 'diagram-js/lib/features/modeling';

// --- DOM Elements ---
const hoverStateEl = document.getElementById('hover-state');
const detailIdEl = document.getElementById('detail-id');
const detailTypeEl = document.getElementById('detail-type');
const detailMetricsEl = document.getElementById('detail-metrics');
const detailConnectionsEl = document.getElementById('detail-connections');
const historyListEl = document.getElementById('history-list');
const pinBtn = document.getElementById('pin-btn');

// --- State Variables ---
let isPinned = false;
let clickHistory = [];

// --- Initialize Diagram ---
const diagram = new Diagram({
  canvas: { container: document.getElementById('canvas') },
  modules: [coreModule, modelingModule]
});

const canvas = diagram.get('canvas');
const elementFactory = diagram.get('elementFactory');
const modeling = diagram.get('modeling');
const eventBus = diagram.get('eventBus');

// Create Root
const root = elementFactory.createRoot();
canvas.setRootElement(root);

// Create 3 Shapes
const shape1 = elementFactory.createShape({ x: 100, y: 100, width: 100, height: 80 });
const shape2 = elementFactory.createShape({ x: 300, y: 100, width: 100, height: 80 });
const shape3 = elementFactory.createShape({ x: 200, y: 250, width: 100, height: 80 });

modeling.createShape(shape1, { x: 150, y: 140 }, root);
modeling.createShape(shape2, { x: 350, y: 140 }, root);
modeling.createShape(shape3, { x: 250, y: 290 }, root);

// Create 1 Connection
modeling.createConnection(shape1, shape2, {
  waypoints: [
    { x: 200, y: 140 },
    { x: 300, y: 140 }
  ]
}, root);


// --- Feature: Pin Button ---
pinBtn.addEventListener('click', () => {
  isPinned = !isPinned;
  pinBtn.textContent = `Pin Current Element: ${isPinned ? 'ON' : 'OFF'}`;
  pinBtn.classList.toggle('pinned', isPinned);
});


// --- Feature: Click Logger & Inspector ---
eventBus.on('element.click', (event) => {
  const element = event.element;

  // Ignore root element clicks or if inspector is pinned
  if (element.id === root.id || isPinned) return;

  // 1. Update Details
  detailIdEl.textContent = `ID: ${element.id}`;
  
  if (element.waypoints) {
    // It's a connection
    detailTypeEl.textContent = `Type: Connection`;
    detailMetricsEl.textContent = `Waypoints: ${element.waypoints.length}`;
    detailConnectionsEl.textContent = `Connections: Source (${element.source.id}) → Target (${element.target.id})`;
  } else {
    // It's a shape
    detailTypeEl.textContent = `Type: Shape`;
    detailMetricsEl.textContent = `Pos: (${element.x}, ${element.y}) | Size: ${element.width}x${element.height}`;
    detailConnectionsEl.textContent = `Connections: ${element.incoming.length} In, ${element.outgoing.length} Out`;
  }

  // 2. Update History (Max 5)
  if (clickHistory[0] !== element.id) {
    clickHistory.unshift(element.id);
    if (clickHistory.length > 5) clickHistory.pop();
    renderHistory();
  }
});

function renderHistory() {
  historyListEl.innerHTML = '';
  clickHistory.forEach(id => {
    const li = document.createElement('li');
    li.textContent = id;
    historyListEl.appendChild(li);
  });
}


// --- Feature: Custom Hover Events ---
// Emit custom hover event
eventBus.on('element.hover', (event) => {
  if (event.element.id !== root.id) {
    eventBus.fire('inspector.preview', { id: event.element.id });
  }
});

// Emit custom out event
eventBus.on('element.out', (event) => {
  if (event.element.id !== root.id) {
    eventBus.fire('inspector.clearPreview');
  }
});

// Listen to the custom events to update the DOM
eventBus.on('inspector.preview', (event) => {
  hoverStateEl.innerHTML = `<em>Hovering: ${event.id}</em>`;
});

eventBus.on('inspector.clearPreview', () => {
  hoverStateEl.innerHTML = `<em>Hovering: None</em>`;
});