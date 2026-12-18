function captionText(source) {
  if (typeof source !== 'string') throw Error('Provide a string in the subtitles field.');
  if (source.length > 2000000) throw Error('Input is too large. Split the file first.');
  const stamp = /^(?:\d{2,}:)?[0-5]\d:[0-5]\d[,.]\d{3}$/;
  const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',lrm:'',rlm:''};
  function decode(match, name) {
    if (name in entities) return entities[name];
    const value = name.startsWith('#x') ? parseInt(name.slice(2),16) : Number(name.slice(1));
    return value > 0 && value <= 0x10ffff && !(value >= 0xd800 && value <= 0xdfff)
      ? String.fromCodePoint(value) : match;
  }
  const lines = [];
  let skipped = 0;
  const blocks = source.replace(/^\uFEFF/, '').replace(/\r\n?/g,'\n').split(/\n(?:[ \t]*\n)+/);
  for (const block of blocks) {
    const rows = block.trim().split('\n');
    if (!rows[0] || /^(?:WEBVTT|NOTE|STYLE|REGION)(?:\s|$)/.test(rows[0])) continue;
    const start = rows[0].includes('-->') ? 0 : 1;
    const [from,arrow,to] = (rows[start] || '').trim().split(/\s+/);
    if (arrow !== '-->' || !stamp.test(from) || !stamp.test(to)) { skipped++; continue; }
    const text = rows.slice(start+1).join(' ')
      .replace(/<br\s*\/?>/gi,' ')
      .replace(/<\/?(?:b|i|u|c|ruby|rt|v|lang|font)(?:[.\s][^<>]*)?>|<\d[\d:.,]*>/gi,'')
      .replace(/&([a-z]+|#\d+|#x[\da-fA-F]+);/g,decode)
      .replace(/\s+/g,' ').trim();
    if (text) lines.push(text); else skipped++;
  }
  return {text:lines.join('\n'), cues:lines.length, skipped};
}
