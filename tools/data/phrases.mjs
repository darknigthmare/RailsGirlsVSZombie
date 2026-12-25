// Relève les textes d'un fichier source : chaînes simples, et gabarits avec « {} » à la place des valeurs. Sert aux tests de traduction.
export function phrases(code) {
  const out = []; let i = 0;
  const regexBefore = () => /[(,=:[!&|?{};\n]\s*$|return\s*$/.test(code.slice(Math.max(0, i - 12), i));
  function template(tag) { let text = ''; const start = i++; while (i < code.length && code[i] !== '`') { if (code[i] === '\\') { text += code[i + 1]; i += 2; } else if (code[i] === '$' && code[i + 1] === '{') { i += 2; text += '{}'; walk('}'); i++; } else text += code[i++]; } i++; out.push({ at: start, tag, text, template: true }); }
  function walk(end) {
    let depth = 0; while (i < code.length) {
      const c = code[i]; if (end && c === end && !depth) return; if (c === '{') depth++; if (c === '}') depth--;
      if (c === '/' && code[i + 1] === '/') { while (i < code.length && code[i] !== '\n') i++; continue; } if (c === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i) + 2; continue; }
      if (c === '/' && regexBefore()) { let cls = false; i++; while (code[i] !== '/' || cls) { if (code[i] === '\\') i++; else if (code[i] === '[') cls = true; else if (code[i] === ']') cls = false; i++; } i++; continue; }
      if (c === "'" || c === '"') { const start = i++; let text = ''; while (code[i] !== c) { if (code[i] === '\\') i++; text += code[i++]; } i++; out.push({ at: start, text }); continue; }
      if (c === '`') { template(/(?:^|[^\w.])L$/.test(code.slice(Math.max(0, i - 2), i))); continue; } i++;
    }
  }
  walk(); return out;
}
