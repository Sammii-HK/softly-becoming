import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appleIconSvg, buildIco, faviconSvg } from "../src/lib/brand/favicon";

test("favicon SVGs are well formed and have no live text", () => {
  for (const s of [faviconSvg(), appleIconSvg()]) {
    assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 200 200">/);
    assert.ok(s.endsWith("</svg>") && !s.includes("<text") && !/NaN|undefined/.test(s));
  }
});

test("ico container holds each PNG at the right offset", () => {
  const png = (n: number) => Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(n)]);
  const ico = buildIco([{ size: 16, data: png(10) }, { size: 32, data: png(20) }]);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 2);
  for (const [i, len] of [[0, 14], [1, 24]]) {
    const off = ico.readUInt32LE(6 + 16 * i + 12);
    assert.equal(ico.readUInt32LE(6 + 16 * i + 8), len);
    assert.equal(ico.subarray(off, off + 4).toString("hex"), "89504e47");
  }
});

test("the installed site favicon is a real multi-size ico", () => {
  const ico = readFileSync("src/app/favicon.ico");
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 3);
  assert.equal(readFileSync("src/app/icon.svg", "utf8"), faviconSvg());
});
