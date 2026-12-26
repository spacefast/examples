// The studio sample uploads its generated artwork to the same private bucket as client work.
const blends = [
  ["#ceeba9", "#234b32", "Pistachio"],
  ["#ff976c", "#651f1e", "Apricot"],
  ["#fff1c0", "#613523", "Oat latte"],
];

function paintLabel(ctx: CanvasRenderingContext2D, color: string, ink: string, name: string) {
  ctx.fillStyle = color;
  ctx.fillRect(-160, -322, 320, 644);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.font = "bold 18px Arial, sans-serif";
  ctx.fillText("C O L D   B R E W", 0, -246);
  ctx.font = "900 158px Arial, sans-serif";
  ctx.letterSpacing = "-11px";
  ctx.fillText("Rill", -8, -93);
  ctx.letterSpacing = "0px";
  ctx.save();
  ctx.translate(0, 40);
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -62, 16, 51, 0.18, 0, 2 * Math.PI);
    ctx.fill();
    ctx.rotate(Math.PI / 6);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();
  ctx.font = "bold 30px Arial, sans-serif";
  ctx.fillText(name, 0, 228);
  ctx.font = "17px Arial, sans-serif";
  ctx.fillText("Coffee   /   250 ml", 0, 268);
}

function can(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, i: number) {
  const [color, ink, name] = blends[i];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const metal = ctx.createLinearGradient(-150, 0, 150, 0);
  ["#858479", "#f7f8f2", "#acafa3", "#fbfcf8", "#626462", "#c1c1b6"].forEach((value, k) =>
    metal.addColorStop(k / 5, value),
  );
  ctx.fillStyle = metal;
  ctx.shadowColor = "#4b280c3b";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetX = 29;
  ctx.shadowOffsetY = 62;
  ctx.beginPath();
  ctx.roundRect(-138, -355, 276, 710, 15);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.beginPath();
  ctx.moveTo(-137, -343);
  ctx.bezierCurveTo(-136, -320, -160, -325, -160, -288);
  ctx.lineTo(-160, 295);
  ctx.bezierCurveTo(-160, 330, -140, 320, -136, 344);
  ctx.lineTo(136, 344);
  ctx.bezierCurveTo(140, 320, 160, 330, 160, 295);
  ctx.lineTo(160, -288);
  ctx.bezierCurveTo(160, -325, 136, -320, 137, -343);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(-160, -344, 320, 688);
  paintLabel(ctx, color, ink, name);
  const light = ctx.createLinearGradient(-160, 0, 160, 0);
  [
    "#6431004a",
    "#ffe4cc30",
    "#fffde84a",
    "#ffffff00",
    "#00000000",
    "#00000008",
    "#3b160024",
    "#3b160042",
    "#3b160063",
    "#ffeddd42",
  ].forEach((v, k) => light.addColorStop(k / 9, v));
  ctx.fillStyle = light;
  ctx.fillRect(-160, -344, 320, 688);
  for (const side of [-1, 1]) {
    const rim = ctx.createLinearGradient(0, side * 288, 0, side * 344);
    rim.addColorStop(0, "transparent");
    rim.addColorStop(0.3, "#ffffff44");
    rim.addColorStop(0.73, "#6f31041a");
    rim.addColorStop(1, "#3b16004d");
    ctx.fillStyle = rim;
    ctx.fillRect(-160, side * 288, 320, side * 56);
  }
  ctx.restore();
}

export async function makeProof(variant: "cover" | "mark" | "label") {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Open this example in a browser with canvas support.");
  const tint = ctx.createLinearGradient(0, 0, 1440, 1100);
  tint.addColorStop(0, "#fff6dc");
  tint.addColorStop(1, "#dcc6a6");
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 1440, 1100);
  if (variant === "cover") {
    can(ctx, 326, 556, -0.16, 0);
    can(ctx, 1112, 556, 0.16, 2);
    can(ctx, 720, 493, 0, 1);
  } else if (variant === "label") {
    for (const [i, [color, ink, name]] of blends.entries()) {
      ctx.save();
      ctx.translate(335 + i * 385, 550);
      paintLabel(ctx, color, ink, name);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = "#234b32";
    ctx.fillRect(0, 0, 1440, 1100);
    ctx.fillStyle = "#ceeba9";
    ctx.textAlign = "center";
    ctx.font = "900 460px Arial, sans-serif";
    ctx.letterSpacing = "-35px";
    ctx.fillText("Rill", 696, 697);
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Unable to create the example artwork.");
  return new File([blob], `rill-${variant}.png`, { type: blob.type });
}
