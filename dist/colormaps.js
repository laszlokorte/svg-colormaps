const svgns = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(svgns, "svg");
svg.setAttribute("width", "0");
svg.setAttribute("height", "0");
const defs = document.createElementNS(svgns, "defs");
svg.appendChild(defs);
document.body.appendChild(svg);

const mapDataLoad = await new Promise((res, rej) => {
  const cmap = new Image();
  cmap.src = "./build.png";
  cmap.onload = () => {
    res(cmap);
  };
  cmap.onerror = (e) => {
    rej(e);
  };
});
const mapNamesLoad = fetch("build.json").then((r) =>
  r.json().then((j) => j.names),
);

const [mapData, mapNames] = await Promise.all([mapDataLoad, mapNamesLoad]);

const canvas = document.createElement("canvas");
canvas.width = 256;
canvas.height = mapData.height;
const ctx = canvas.getContext("2d", {
  willReadFrequently: true,
});

ctx.drawImage(
  mapData,
  0,
  0,
  mapData.width,
  mapData.height,
  0,
  0,
  256,
  mapData.height,
);
let j = 0;
for (const n of mapNames) {
  const filter = document.createElementNS(svgns, "filter");
  filter.setAttribute("id", "cmap-" + n);
  filter.setAttribute("color-interpolation-filters", "sRGB");
  defs.appendChild(filter);

  const feComponentTransfer = document.createElementNS(
    svgns,
    "feComponentTransfer",
  );
  filter.appendChild(feComponentTransfer);
  const data = ctx.getImageData(0, 1 * j, canvas.width, 1).data;

  const r = [],
    g = [],
    b = [];

  for (let i = 0; i < canvas.width; i++) {
    r.push((data[i * 4] / 255).toFixed(6));
    g.push((data[i * 4 + 1] / 255).toFixed(6));
    b.push((data[i * 4 + 2] / 255).toFixed(6));
  }
  for (const [c, t] of Object.entries({
    R: r,
    G: g,
    B: b,
  })) {
    const feFunc = document.createElementNS(svgns, "feFunc" + c);
    feFunc.setAttribute("type", "table");
    feFunc.setAttribute("tableValues", t.join(" "));
    feComponentTransfer.appendChild(feFunc);
  }
  j += 1;
}
if (window.cmapLoaded) {
  window.cmapLoaded(mapNames);
}
