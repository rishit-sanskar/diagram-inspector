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

const elementRegistry = diagram.get('elementRegistry');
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

// 1. Listen for the built-in 'shape.added' event
eventBus.on('shape.added', function(event) {
  
  // Use the elementRegistry to count elements that do not have waypoints (shapes)
  // Note: We also exclude the root element so we are only counting actual drawn shapes
  const shapes = elementRegistry.filter(el => !el.waypoints && el.id !== root.id);
  
  // 2. Fire your custom event and pass the total as the payload
  eventBus.fire('myapp.shapeCount', { total: shapes.length });
});

// 3. Set up a separate listener for your custom event
eventBus.on('myapp.shapeCount', function(event) {
  // Log the payload value to the console
  console.log(`Running total of shapes: ${event.total}`);
});

// --- Add this near your other DOM element selections at the top ---
const addShapeBtn = document.getElementById('add-shape-btn');


// --- Add this anywhere in your main.js file ---
addShapeBtn.addEventListener('click', () => {
  // Create a new shape definition
  const newShape = elementFactory.createShape({ 
    width: 100, 
    height: 80 
  });
  
  // Pick a random X and Y coordinate so they don't stack perfectly on top of each other
  const randomX = Math.floor(Math.random() * 400) + 100;
  const randomY = Math.floor(Math.random() * 400) + 100;

  // Add it to the canvas! This automatically fires the 'shape.added' event
  modeling.createShape(newShape, { x: randomX, y: randomY }, root);
});

function onFirstClick(event) {
  // Optional: Ignore clicks on the root canvas background
  if (event.element.id === root.id) {
    return;
  }

  // Log your message
  console.log(`First click detected on element: ${event.element.id}. You won't see this again!`);

  // 2. Unregister THIS exact function immediately after it runs
  eventBus.off('element.click', onFirstClick);
}

// 3. Register the listener
eventBus.on('element.click', onFirstClick);