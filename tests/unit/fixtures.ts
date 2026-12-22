const box = { x: 40, y: 40, w: 120, h: 80, color: '#103f38', width: 3 }
export const drawingFixture = [
  { ...box, kind: 'rect' }, { ...box, kind: 'ellipse', x: 200 }, { ...box, kind: 'arrow', y: 200 },
  { ...box, kind: 'text', text: 'Família', y: 300 }, { ...box, kind: 'pen', points: [[0, 0], [10, 12], [30, 5]] },
]
