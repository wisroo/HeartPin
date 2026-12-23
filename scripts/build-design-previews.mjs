// Build file://-friendly viewers from archived design sources, without CDN JS/Babel.
import { readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { build } from "esbuild";

const root = resolve("docs/design-reference");
const dataUrl = async (path, mime) => `data:${mime};base64,${(await readFile(path)).toString("base64")}`;
const leaflet = resolve("node_modules/leaflet/dist");
const markers = {};
for (const name of ["marker-icon.png", "marker-icon-2x.png", "marker-shadow.png"]) {
  markers[name] = await dataUrl(`${leaflet}/images/${name}`, "image/png");
}
let mapCss = await readFile(`${leaflet}/leaflet.css`, "utf8");
for (const name of ["layers.png", "layers-2x.png", ...Object.keys(markers)]) {
  mapCss = mapCss.replaceAll(`images/${name}`, await dataUrl(`${leaflet}/images/${name}`, "image/png"));
}
for (const [source, output] of [
  ["HeartPin-Mobile.source.html", "HeartPin-Mobile.html"],
  ["web-original/HeartPin.html", "HeartPin-Web.html"],
]) {
  const sourcePath = resolve(root, source);
  const folder = dirname(sourcePath);
  let html = await readFile(sourcePath, "utf8");
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1]).filter((url) => !url.startsWith("http"));
  let code = `import ReactRuntime from 'react'; import * as DOMRuntime from 'react-dom/client'; import Leaflet from 'leaflet';
window.React = ReactRuntime; window.ReactDOM = DOMRuntime; window.L = Leaflet;
Leaflet.Icon.Default.mergeOptions(${JSON.stringify({ iconUrl: markers['marker-icon.png'], iconRetinaUrl: markers['marker-icon-2x.png'], shadowUrl: markers['marker-shadow.png'] })});\n`;
  for (const script of scripts) code += `${await readFile(resolve(folder, script), "utf8")}\n`;
  for (const [asset, mime] of [["bara.webp", "image/webp"], ["nyong.jpeg", "image/jpeg"]]) {
    code = code.replaceAll(`assets/${asset}`, await dataUrl(resolve(folder, "assets", asset), mime));
  }
  const result = await build({ stdin: { contents: code, loader: "jsx", resolveDir: process.cwd() }, bundle: true, write: false, format: "iife", minify: true, define: { "process.env.NODE_ENV": '"production"' } });
  html = html.replace(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/g, "").replace(/<link[^>]+href="https:\/\/unpkg.com\/leaflet[^>]*>/g, "");
  html = html.replace("</head>", () => `<style>${mapCss}</style></head>`);
  const js = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
  html = html.replace("</body>", () => `<script>${js}</script></body>`);
  await writeFile(resolve(root, output), html.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, ""));
  console.log(`Built ${output}`);
}
