#!/usr/bin/env node
"use strict";

function usage() {
  console.log(`Usage: node color-convert.js <hex-color>

Convert a #RGB or #RRGGBB hex color into RGB, HSL, and contrast ratios vs black/white.`);
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h") || args.length === 0) {
  usage();
  process.exit(args.length === 0 ? 1 : 0);
}

let hex = args[0].replace(/^#/, "").trim();
if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
  console.error("Invalid hex color. Use #RGB or #RRGGBB.");
  process.exit(1);
}

const r = parseInt(hex.slice(0, 2), 16);
const g = parseInt(hex.slice(2, 4), 16);
const b = parseInt(hex.slice(4, 6), 16);

const rn = r / 255, gn = g / 255, bn = b / 255;
const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
const l = (max + min) / 2;
let h = 0, s = 0;
if (max !== min) {
  const d = max - min;
  s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
}

const lum = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const rel = 0.2126 * lum(rn) + 0.7152 * lum(gn) + 0.0722 * lum(bn);
const vsWhite = (1.05 / (rel + 0.05)).toFixed(2);
const vsBlack = ((rel + 0.05) / 0.05).toFixed(2);

console.log(`HEX: #${hex.toUpperCase()}`);
console.log(`RGB: rgb(${r}, ${g}, ${b})`);
console.log(`HSL: hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`);
console.log(`Contrast vs #FFFFFF: ${vsWhite}:1`);
console.log(`Contrast vs #000000: ${vsBlack}:1`);
