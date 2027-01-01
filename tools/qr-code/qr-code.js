// vendor/qrcode.js: qrcode-generator 2.0.4 (MIT, Kazuhiko Arase)
qrcode.stringToBytes = (text) => Array.from(new TextEncoder().encode(text));

function drawQr(canvas, text, level, targetSize) {
  const qr = qrcode(0, level);
  qr.addData(text);
  qr.make();

  const margin = 4; // 규격에서 요구하는 바깥 여백(칸 수)
  const count = qr.getModuleCount();
  const cell = Math.max(1, Math.round(targetSize / (count + margin * 2)));
  canvas.width = canvas.height = (count + margin * 2) * cell;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#000';
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (qr.isDark(row, col)) context.fillRect((col + margin) * cell, (row + margin) * cell, cell, cell);
    }
  }
}
