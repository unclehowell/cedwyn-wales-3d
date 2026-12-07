// Speaking face for the fictional guide: opens the portrait's own lips and drops the jaw, so the movement
// stays on the painted mouth. Coordinates are in pixels of the 128 × 192 source image (ghost-guide.webp).
// If the portrait is replaced, re-measure FACE.
export const FACE = {
  width: 128, height: 192,
  left: 54, right: 66,            // mouth corners
  lipLeftY: 51.1, lipRightY: 50.3, // lip line at each corner (the head is slightly tilted)
  chinY: 59,                      // bottom of the region that moves with the jaw
  maxDrop: 1.9                    // widest opening
};
const SCALE = 6, STEP = 1; // canvas pixels per source pixel; column width in canvas pixels

export function createGuideFace(url, onUpdate) {
  const canvas = document.createElement('canvas');
  canvas.width = FACE.width * SCALE; canvas.height = FACE.height * SCALE;
  const g = canvas.getContext('2d');
  let base = null, open = 0;
  function draw(next) {
    open = next;
    if (!base) return;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(base, 0, 0);
    if (open > 0.02) {
      const x0 = FACE.left * SCALE, x1 = FACE.right * SCALE, chin = FACE.chinY * SCALE;
      for (let x = x0; x < x1; x += STEP) {
        const u = (x + STEP / 2 - x0) / (x1 - x0);
        const arch = Math.pow(Math.sin(Math.PI * u), 0.8); // closed at the corners, widest in the middle
        const lip = (FACE.lipLeftY + (FACE.lipRightY - FACE.lipLeftY) * u) * SCALE;
        const drop = open * FACE.maxDrop * SCALE * arch;
        if (drop < 0.3) continue;
        // lower lip and chin slide down, compressing towards the bottom of the chin
        g.drawImage(base, x, lip, STEP, chin - lip, x, lip + drop, STEP, chin - lip - drop);
        // mouth interior, with a soft edge
        const shade = g.createLinearGradient(0, lip - 1, 0, lip + drop + 1);
        shade.addColorStop(0, 'rgba(52,36,44,0.35)'); shade.addColorStop(0.35, 'rgba(36,22,28,0.96)');
        shade.addColorStop(0.8, 'rgba(44,29,36,0.92)'); shade.addColorStop(1, 'rgba(70,52,62,0.2)');
        g.fillStyle = shade; g.fillRect(x, lip - 1, STEP, drop + 2);
      }
    }
    onUpdate();
  }
  const image = new Image();
  image.onload = () => {
    base = document.createElement('canvas'); base.width = canvas.width; base.height = canvas.height;
    const b = base.getContext('2d'); b.imageSmoothingQuality = 'high';
    b.drawImage(image, 0, 0, base.width, base.height);
    draw(open);
  };
  image.onerror = () => console.warn('Guide portrait failed to load:', url);
  image.src = url;
  return { canvas, draw };
}
