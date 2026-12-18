const el = id => document.getElementById(id);
const input = el('input'), output = el('output'), message = el('message');
let revision = 0;
function render() {
  revision++;
  let result = {text:'', cues:0, skipped:0};
  if (new Blob([input.value]).size > 2000000) message.textContent = 'File too large. Use 2 MB or less.';
  else {
    result = captionText(input.value);
    message.textContent = !input.value.trim() ? 'No account or upload required.'
      : !result.cues ? 'No readable cues. Check the SRT or WebVTT timestamps.'
      : result.skipped ? `Skipped ${result.skipped} empty or invalid block(s). Review before saving.`
      : 'One line per cue. Repeated dialogue is preserved.';
  }
  output.value = result.text;
  el('count').textContent = result.cues ? `${result.cues} ${result.cues === 1 ? 'cue' : 'cues'}` : '';
  el('copy').disabled = el('save').disabled = !result.text;
}
input.addEventListener('input',render);
el('file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  input.value = ''; render();
  const current = revision;
  if (file.size > 2000000) { message.textContent='File too large. Use 2 MB or less.'; return; }
  try {
    const text = await file.text();
    if (current === revision) { input.value = text; render(); }
  } catch {
    if (current === revision) message.textContent='Could not read file. Paste the subtitles instead.';
  }
};
el('reset').onclick = () => { input.value=''; render(); input.focus(); };
el('demo').onclick = () => {
  input.value = '1\n00:00:00,500 --> 00:00:02,000\nThe first train leaves at dawn.\n\n2\n00:00:02,050 --> 00:00:05,900\n<i>Helsinki</i> is still asleep.';
  render();
};
el('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(output.value); message.textContent='Transcript copied.'; }
  catch { output.select(); message.textContent='Text selected. Use your device’s copy command.'; }
};
el('save').onclick = () => {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([output.value+'\n'],{type:'text/plain;charset=utf-8'}));
  link.download='transcript.txt'; link.click(); setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
