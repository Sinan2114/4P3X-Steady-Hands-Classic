// 4P3X AI™ · © 2026 Kyzel Kreates™
const $ = (id) => document.getElementById(id);
const num = (value) => String(value).padStart(2, '0');
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function printStudio(context, x, y, width) {
  context.save();
  context.translate(x + width / 2, y + width / 2);
  context.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI * (i / 5 - 0.5);
    const radius = width * (i % 2 ? 0.24 : 0.48);
    context.lineTo(radius * Math.cos(angle), radius * Math.sin(angle));
  }
  context.closePath();
  context.fillStyle = '#ffce47';
  context.fill();
  context.lineWidth = width * 0.05;
  context.strokeStyle = '#122636';
  context.stroke();
  context.restore();
}
