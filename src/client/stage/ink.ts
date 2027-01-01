function stroke(g: CanvasRenderingContext2D, alpha: number, width: number) {
  g.globalAlpha = alpha;
  g.strokeStyle = "#ffffff";
  g.fillStyle = "#ffffff";
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
}

/** White ink on a clear plate. No letters. The title art stays in HTML. */
export function drawInk(kind: "sky" | "far" | "mid" | "near"): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const g = canvas.getContext("2d");
  if (!g) return canvas;

  if (kind === "sky") {
    stroke(g, 0.28, 2);
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.moveTo(0, 90 + i * 36);
      g.bezierCurveTo(360, 50 + i * 28, 820, 130 + i * 18, 1280, 70 + i * 24);
      g.stroke();
    }
  }

  if (kind === "far") {
    stroke(g, 0.55, 3);
    g.beginPath();
    g.moveTo(0, 520);
    g.lineTo(180, 390);
    g.lineTo(340, 470);
    g.lineTo(560, 280);
    g.lineTo(760, 430);
    g.lineTo(980, 250);
    g.lineTo(1280, 420);
    g.stroke();
    stroke(g, 0.35, 2);
    g.beginPath();
    g.moveTo(0, 560);
    g.quadraticCurveTo(640, 470, 1280, 560);
    g.stroke();
  }

  if (kind === "mid") {
    stroke(g, 0.8, 3);
    const blocks = [
      [80, 360, 90, 220],
      [190, 300, 70, 280],
      [290, 250, 120, 330],
      [440, 320, 60, 260],
      [530, 180, 80, 400],
      [640, 280, 140, 300],
      [810, 220, 70, 360],
      [910, 340, 110, 240],
      [1050, 260, 90, 320],
    ];
    for (const [x, y, w, h] of blocks) {
      g.strokeRect(x!, y!, w!, h!);
      g.beginPath();
      g.moveTo(x! + 16, y! + 24);
      g.lineTo(x! + w! - 16, y! + 24);
      g.stroke();
    }
  }

  if (kind === "near") {
    stroke(g, 0.9, 4);
    g.beginPath();
    g.moveTo(0, 640);
    g.lineTo(1280, 600);
    g.stroke();
    const palms = [160, 420, 700, 980, 1180];
    for (const x of palms) {
      g.beginPath();
      g.moveTo(x, 640);
      g.quadraticCurveTo(x + 20, 420, x - 10, 280);
      g.stroke();
      g.beginPath();
      g.moveTo(x - 10, 280);
      g.quadraticCurveTo(x - 80, 300, x - 110, 250);
      g.moveTo(x - 10, 280);
      g.quadraticCurveTo(x + 70, 250, x + 120, 290);
      g.moveTo(x - 10, 280);
      g.quadraticCurveTo(x + 10, 200, x + 30, 180);
      g.stroke();
    }
  }

  return canvas;
}
