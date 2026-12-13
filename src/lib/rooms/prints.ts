export const prints = [
  ["SAM", "ALTMAN", "#ff733c"],
  ["ELON", "MUSK", "#a6c8ff"],
  ["JENSEN", "HUANG", "#c8ee4a"],
];
export function paintPrint(
  ctx: CanvasRenderingContext2D,
  i: number,
  h: number,
) {
  const [a, b, c] = prints[i];
  ctx.fillStyle = c;
  ctx.fillRect(0, 0, ctx.canvas.width, h);
  ctx.fillStyle = "#0d1723";
  ctx.font = "bold 132px Arial";
  ctx.fillText(a, 51, 172);
  ctx.fillText(b, 51, 293);
  ctx.strokeStyle = "#111527";
  ctx.lineWidth = 8;
  for (let j = 0; j < 26; j++) {
    ctx.beginPath();
    if (i === 0) ctx.ellipse(475, 664, 334, 76 + j * 2, j * 0.12, 0, 7);
    else if (i === 1) ctx.ellipse(477, 650, 375, 64 + j * 7, -0.59, 0, 7);
    else ctx.rect(100 + j * 13, 372 + j * 12, 739 - j * 26, 586 - j * 24);
    ctx.stroke();
  }
  ctx.font = "35px monospace";
  ctx.fillText("K / 0" + (i + 1) + "      STUDIO EDITIONS", 60, h - 51);
}
