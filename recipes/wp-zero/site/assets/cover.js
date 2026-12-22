// Gives a cover the strongest color in its own photo. The cover starts in ink and
// stays that way if the photo's host doesn't let a page read its pixels.

const size = 24;

function load(address) {
  const url = new URL(address);
  // Jetpack's image host can send a copy that is a few hundred bytes.
  if (/^i\d\.wp\.com$/.test(url.hostname)) url.search = `?resize=${size},${size}&ssl=1`;
  const photo = new Image();
  photo.crossOrigin = "anonymous";
  photo.src = url.href;
  return photo.decode().then(() => photo);
}

/** The average of the most common strong hue, or null for a photo without one. */
function strongest(photo) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(photo, 0, 0, size, size);
  const { data } = context.getImageData(0, 0, size, size);
  const hues = Array.from({ length: 12 }, () => ({ weight: 0, red: 0, green: 0, blue: 0 }));
  for (let i = 0; i < data.length; i += 4) {
    const [red, green, blue] = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(red, green, blue);
    const range = max - Math.min(red, green, blue);
    if (range < 40) continue;
    const turn =
      max === red ? ((green - blue) / range + 6) % 6 : max === green ? (blue - red) / range + 2 : (red - green) / range + 4;
    const hue = hues[Math.floor(turn * 2) % 12];
    hue.weight += range;
    hue.red += red * range;
    hue.green += green * range;
    hue.blue += blue * range;
  }
  const top = hues.reduce((best, hue) => (hue.weight > best.weight ? hue : best));
  if (top.weight < size * size * 4) return null;
  return [top.red, top.green, top.blue].map((sum) => Math.round(sum / top.weight));
}

function luminance(color) {
  const [red, green, blue] = color.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const cover = document.querySelector("[data-cover]");
if (cover?.dataset.cover) {
  load(cover.dataset.cover)
    .then((photo) => {
      const color = strongest(photo);
      if (!color) return;
      const page = document.documentElement.style;
      page.setProperty("--cover", `rgb(${color.join(" ")})`);
      // Whichever of white and black reads better. One of them always passes 4.5 to 1.
      page.setProperty("--on-cover", 1.05 / (luminance(color) + 0.05) >= 4.5 ? "#fff" : "#000");
    })
    .catch(() => {});
}
