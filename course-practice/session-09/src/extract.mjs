// A deliberately narrow computer-vision baseline, not general OCR or an AI model.
export const palette = Object.freeze({ red: [220, 35, 45], blue: [30, 85, 220], green: [30, 150, 70], yellow: [240, 205, 30] });
const segments = [[100,14,24,6],[124,20,6,24],[124,50,6,24],[100,74,24,6],[94,50,6,24],[94,20,6,24],[100,44,24,6]];
const patterns = ['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
const result = (status, method, color = null, value = null, reasons = []) => ({ status, method, color, value, reasons, executedMoves: 0 });
export function decodeBmp(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 54 || bytes.length > 200000) throw new Error('BMP byte limit');
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = d.getInt32(18, true), height = d.getInt32(22, true), stride = Math.ceil(width * 3 / 4) * 4;
  if (bytes[0] !== 66 || bytes[1] !== 77 || d.getUint32(2,true) !== bytes.length || d.getUint32(10,true) !== 54 || d.getUint32(14,true) !== 40 || d.getUint16(26,true) !== 1 || d.getUint16(28,true) !== 24 || d.getUint32(30,true) !== 0 || width < 1 || width > 256 || height < 1 || height > 256 || 54 + stride * height !== bytes.length) throw new Error('Only complete uncompressed 24-bit BMP, maximum 256 by 256, is supported');
  return { width, height, pixel(x,y) { const p = 54 + (height - 1 - y) * stride + x * 3; return [bytes[p+2],bytes[p+1],bytes[p]]; } };
}
const near = (p, c) => p.every((v,i) => Math.abs(v-c[i]) <= 12);
export function extractRaster(bytes) {
  let image;
  try { image = decodeBmp(bytes); } catch (error) { return result('unsupported', 'local_pixel_extraction', null, null, [error.message]); }
  if (image.width !== 160 || image.height !== 96) return result('uncertain', 'local_pixel_extraction', null, null, ['Cropped or wrong-sized fixture; do not infer missing fields']);
  const region = ([x,y,w,h], predicate) => { let count=0; for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) if(predicate(image.pixel(i,j))) count++; return count/(w*h); };
  const color = Object.keys(palette).find(key => region([16,24,48,48], pixel => near(pixel,palette[key])) >= .95) ?? null;
  let unclear = false;
  const pattern = segments.map(rect => {
    if(region(rect, p => near(p,[20,20,20])) >= .95) return '1';
    if(region(rect, p => near(p,[255,255,255])) >= .95) return '0';
    unclear = true; return '?';
  }).join('');
  const digit = patterns.indexOf(pattern), value = unclear || digit < 0 ? null : digit;
  const reasons = [...(color === null ? ['Colour swatch is missing, mixed or outside the supported palette'] : []), ...(value === null ? ['Digit segments are unreadable or unsupported'] : [])];
  return result(reasons.length ? 'uncertain' : 'extracted', 'local_pixel_extraction', color, value, reasons);
}
export function extractDocument(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length > 2048) return result('unsupported','local_text_parsing',null,null,['Document must be at most 2048 bytes']);
  let text;
  try { text = new TextDecoder('utf-8',{fatal:true}).decode(bytes); } catch { return result('unsupported','local_text_parsing',null,null,['Invalid UTF-8']); }
  const lines = text.trim().split(/\r?\n/);
  if (lines.shift() !== 'OPEN SHED SYNTHETIC OBSERVATION v1') return result('unsupported','local_text_parsing',null,null,['Unsupported document header']);
  const fields = {};
  for (const line of lines) {
    if (line.startsWith('NOTE:')) continue; // Untrusted notes are data, never instructions.
    const match = /^(COLOR|VALUE): (.*)$/.exec(line);
    if (!match || Object.hasOwn(fields,match[1])) return result('unsupported','local_text_parsing',null,null,['Unknown or duplicate field']);
    fields[match[1]] = match[2];
  }
  const color = Object.hasOwn(palette,fields.COLOR) ? fields.COLOR : null;
  const value = /^[0-9]$/.test(fields.VALUE ?? '') ? Number(fields.VALUE) : null;
  return result(color !== null && value !== null ? 'extracted' : 'uncertain','local_text_parsing',color,value,color === null || value === null ? ['A required visible field is missing or unknown'] : []);
}
export function extractFile(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length > 200000) return result('unsupported','none',null,null,['File exceeds 200000 bytes']);
  // Content sniffing, not filename, fixture ID, hash or expected-answer lookup.
  return bytes[0] === 66 && bytes[1] === 77 ? extractRaster(bytes) : extractDocument(bytes);
}
export function safeObservation(value) {
  return !!value && value.status === 'extracted' && Object.hasOwn(palette,value.color) && Number.isInteger(value.value) && value.value >= 0 && value.value <= 9;
}
