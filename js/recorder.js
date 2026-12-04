// Nahrávání vlastní výslovnosti: nahraješ se, pak si pustíš sebe a vzor hned po sobě.
// Nahrávka zůstává jen v paměti telefonu (nikam se neposílá) a zmizí při dalším slově.
let mr = null, stream = null, chunks = [], url = null, key = null, timer = null;
let onChange = () => {};

export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
export const isRecording = () => mr?.state === 'recording';
export const hasRec = k => !!url && key === k;
export function clearRec() { if (url) URL.revokeObjectURL(url); url = null; key = null; }

// spustí nahrávání (max. 8 s); cb se zavolá po zastavení, aby se mohlo překreslit
export async function recStart(k, cb) {
  if (isRecording()) return;
  onChange = cb || (() => {});
  stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  chunks = []; mr = new MediaRecorder(stream);
  mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  mr.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    clearRec();
    url = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/mp4' })); key = k;
    onChange();
  };
  mr.start();
  clearTimeout(timer); timer = setTimeout(recStop, 8000);
}
export function recStop() { clearTimeout(timer); if (isRecording()) mr.stop(); }

export function playMine() {
  return new Promise(res => {
    if (!url) return res();
    const a = new Audio(url); a.onended = a.onerror = () => res();
    a.play().catch(() => res());
  });
}

// lišta s tlačítky; attr = název data-atributu akcí (data-a, data-snd…), akce: recgo / recmine / recboth
export function recBar(attr, k, note = true) {
  if (!canRecord()) return '';
  const rec = isRecording(), has = hasRec(k);
  return `<div class="recbar">
    <button class="btn ${rec ? 'danger' : 'soft'}" data-${attr}="recgo">${rec ? '⏹ Zastavit' : has ? '🎙️ Znovu' : '🎙️ Nahraj se'}</button>
    ${has && !rec ? `<button class="btn soft" data-${attr}="recmine">▶ Já</button><button class="btn primary" data-${attr}="recboth">↔ Vzor + já</button>` : ''}
  </div>${note && !has && !rec ? '<p class="muted small center-text">Nahraj se a porovnej se vzorem – nahrávka zůstane jen v telefonu.</p>' : ''}`;
}

// obsluha akcí: say = přehrání vzoru (vrací slib), redraw = překreslení
export async function recAct(a, k, say, redraw) {
  if (a === 'recgo') {
    if (isRecording()) return recStop();
    try { await recStart(k, redraw); redraw(); } catch { alert('Mikrofon nemá povolení – povol ho v nastavení prohlížeče.'); }
    return;
  }
  if (a === 'recmine') return playMine();
  if (a === 'recboth') { await say(); await new Promise(r => setTimeout(r, 400)); return playMine(); }
}
