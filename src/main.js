import Diagram from 'diagram-js';
import coreModule from 'diagram-js/lib/core';
import modelingModule from 'diagram-js/lib/features/modeling';

// --- Initialize Diagram ---
const diagram = new Diagram({
  canvas: { container: document.getElementById('canvas') },
  modules: [coreModule, modelingModule]
});

const canvas = diagram.get('canvas');
const elementFactory = diagram.get('elementFactory');
const modeling = diagram.get('modeling');
const eventBus = diagram.get('eventBus');

// --- Create Test Environment ---
const root = elementFactory.createRoot();
canvas.setRootElement(root);

// Create two shapes
const shape1 = elementFactory.createShape({ x: 100, y: 100, width: 100, height: 80 });
const shape2 = elementFactory.createShape({ x: 400, y: 100, width: 100, height: 80 });

modeling.createShape(shape1, { x: 150, y: 140 }, root);
modeling.createShape(shape2, { x: 450, y: 140 }, root);

// Create one connection to connect the shapes
modeling.createConnection(shape1, shape2, {
  waypoints: [
    { x: 200, y: 140 },
    { x: 400, y: 140 }
  ]
}, root);

// ==========================================
// ASSIGNMENT 1: CLICK LOGGER LOGIC
// ==========================================

eventBus.on('element.click', function(event) {
  const element = event.element;

  // Optional: Ignore clicks on the root canvas element
  if (element.id === root.id) {
    return; 
  }
  
  // Determine type based on the presence of the waypoints array
  const elementType = element.waypoints ? 'connection' : 'shape';
  
  // Log to the console to meet acceptance criteria
  console.log(`Clicked element - ID: ${element.id}, Type: ${elementType}`);
});

// ==========================================
// ASSIGNMENT 2: HOVER HIGHLIGHT LOGIC
// ==========================================

eventBus.on('element.hover', function(event) {
  // Optional: Ignore the root canvas element so it only logs actual shapes/connections
  if (event.element.id === root.id) {
    return;
  }
  
  console.log(`entered: ${event.element.id}`);
});

eventBus.on('element.out', function(event) {
  if (event.element.id === root.id) {
    return;
  }
  
  console.log(`left: ${event.element.id}`);
});