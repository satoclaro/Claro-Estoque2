const form = document.querySelector('#equipmentForm');
const contractInput = document.querySelector('#contract');
const movementInput = document.querySelector('#movement');
const equipmentInput = document.querySelector('#equipment');
const barcodeInput = document.querySelector('#barcode');
const recordsList = document.querySelector('#recordsList');
const emptyState = document.querySelector('#emptyState');
const toast = document.querySelector('#toast');
const STORAGE_KEY = 'equipment-daily-records-v1';
const equipmentOptions = ['EMTA (HFC)', 'ONT (GPon)', 'Decoder', 'Smartcard', 'Chip', 'Mesh Wi-Fi'];
let records = readRecords();
let editingId = null;
let activeStream = null;
let scanLoop = null;
let toastTimer;
const todayKey = () => { const now = new Date(); return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-'); };
const dateFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
document.querySelector('#dateLabel').textContent = dateFormatter.format(new Date()).replace(/^./, c => c.toUpperCase());
function readRecords() { try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(data) ? data : []; } catch { return []; } }
function saveRecords() { localStorage.setItem(STORAGE_KEY, JSON.stringify(records)); }
function escapeHTML(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
function formatDeliveryTime(timestamp) {
  if (!timestamp) return '';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(timestamp)).replace(',', ' ·');
}
function renderRecords() {
  const today = records.filter(item => item.day === todayKey()).sort((a, b) => Number(b.created || 0) - Number(a.created || 0));
  document.querySelector('#recordCount').textContent = today.length;
  document.querySelector('#todayCount').textContent = today.length + (today.length === 1 ? ' item' : ' itens');
  emptyState.hidden = today.length > 0;
  recordsList.innerHTML = today.map(item => {
    const deliveryButton = item.movement === 'Reversa' ? '<button class="delivery-button ' + (item.deliveryAt ? 'is-done' : '') + '" data-delivery="' + escapeHTML(item.id) + '" type="button" ' + (item.deliveryAt ? 'disabled' : '') + '>' + (item.deliveryAt ? 'Entrega · ' + escapeHTML(formatDeliveryTime(item.deliveryAt)) : 'Entrega') + '</button>' : '';
    return '<article class="record-card"><strong class="record-contract">Contrato ' + escapeHTML(item.contract) + '</strong><span class="record-equipment">' + escapeHTML(item.equipment) + '</span><span class="record-barcode">' + escapeHTML(item.barcode) + '</span><div class="record-meta"><span class="badge ' + (item.movement === 'Reversa' ? 'reversa' : '') + '">' + escapeHTML(item.movement) + '</span><time class="record-time">' + escapeHTML(item.time) + '</time></div><div class="record-actions"><button class="record-load" data-load="' + escapeHTML(item.id) + '" type="button">Carregar Dados</button>' + deliveryButton + '<button class="record-delete" data-delete="' + escapeHTML(item.id) + '" type="button">Excluir</button></div></article>';
  }).join('');
}
function showToast(message) { toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); }
function resetEditor() { editingId = null; form.reset(); document.querySelector('#formTitle').textContent = 'Novo registro'; document.querySelector('#saveButton').firstElementChild.textContent = 'Adicionar registro'; document.querySelector('#cancelEdit').hidden = true; }
function loadRecord(record) { editingId = record.id; contractInput.value = record.contract || ''; movementInput.value = record.movement || ''; equipmentInput.value = record.equipment || ''; barcodeInput.value = record.barcode || ''; document.querySelector('#formTitle').textContent = 'Editar registro'; document.querySelector('#saveButton').firstElementChild.textContent = 'Salvar alterações'; document.querySelector('#cancelEdit').hidden = false; document.querySelector('.workspace').scrollIntoView({ behavior: 'smooth', block: 'start' }); contractInput.focus({ preventScroll: true }); showToast('Registro carregado para edição'); }
recordsList.addEventListener('click', event => {
  const loadButton = event.target.closest('[data-load]');
  const deliveryButton = event.target.closest('[data-delivery]');
  const deleteButton = event.target.closest('[data-delete]');
  if (loadButton) { const record = records.find(item => String(item.id) === loadButton.dataset.load); if (record) loadRecord(record); return; }
  if (deliveryButton) {
    const record = records.find(item => String(item.id) === deliveryButton.dataset.delivery);
    if (!record || record.deliveryAt) return;
    const deliveredAt = Date.now();
    records = records.map(item => item.id === record.id ? { ...item, deliveryAt: deliveredAt } : item);
    saveRecords(); renderRecords(); showToast('Entrega registrada em ' + formatDeliveryTime(deliveredAt)); return;
  }
  if (deleteButton) {
    const id = deleteButton.dataset.delete;
    if (!window.confirm('Excluir este registro?')) return;
    records = records.filter(item => String(item.id) !== id);
    if (String(editingId) === id) resetEditor();
    saveRecords(); renderRecords(); showToast('Registro excluído');
  }
});
document.querySelector('#cancelEdit').addEventListener('click', () => { resetEditor(); showToast('Edição cancelada'); });
document.querySelector('#pasteContract').addEventListener('click', async () => { try { const text = await navigator.clipboard.readText(); if (!text.trim()) { showToast('A área de transferência está vazia'); return; } contractInput.value = text.trim(); contractInput.focus(); showToast('Número do contrato colado'); } catch { contractInput.focus(); showToast('Permita o acesso à área de transferência'); } });
function recognizeEquipment(rawValue) {
  const raw = String(rawValue || '').trim(); if (!raw) return '';
  const normalized = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const matches = [
    [/\b(EMTA|HFC|CABLE MODEM|MODEM HFC)\b/, 'EMTA (HFC)'],
    [/\b(ONT|GPON|GPON ONT|FIBRA)\b/, 'ONT (GPon)'],
    [/\b(DECODER|DECODE|SET.?TOP.?BOX)\b/, 'Decoder'],
    [/\b(SMART.?CARD|SMARTCARD)\b/, 'Smartcard'],
    [/\b(CHIP|SIM CARD|SIMCARD)\b/, 'Chip'],
    [/\b(MESH|WI.?FI|WIFI)\b/, 'Mesh Wi-Fi']
  ];
  for (const [pattern, equipment] of matches) if (pattern.test(normalized)) return equipment;
  const known = records.filter(item => String(item.barcode || '').trim().toUpperCase() === raw.toUpperCase() && equipmentOptions.includes(item.equipment)).sort((a, b) => Number(b.created || 0) - Number(a.created || 0));
  return known.length ? known[0].equipment : '';
}
function tryRecognizeEquipment() { const found = recognizeEquipment(barcodeInput.value); if (found && equipmentInput.value !== found) { equipmentInput.value = found; showToast('Equipamento identificado: ' + found); } }
barcodeInput.addEventListener('input', tryRecognizeEquipment);
form.addEventListener('submit', event => {
  event.preventDefault(); if (!form.reportValidity()) return;
  const wasEditing = Boolean(editingId);
  const now = new Date();
  const original = editingId ? records.find(item => item.id === editingId) : null;
  const updated = { id: editingId || ((globalThis.crypto && globalThis.crypto.randomUUID) ? globalThis.crypto.randomUUID() : String(Date.now())), day: original?.day || todayKey(), contract: contractInput.value.trim(), movement: movementInput.value, equipment: equipmentInput.value, barcode: barcodeInput.value.trim(), created: now.getTime(), time: new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(now), deliveryAt: original?.deliveryAt || null };
  if (editingId) records = records.map(item => item.id === editingId ? updated : item); else records.push(updated);
  saveRecords(); renderRecords(); resetEditor(); contractInput.focus(); showToast(wasEditing ? 'Registro atualizado' : 'Equipamento registrado');
});
const importInput = document.querySelector('#fileInput');
document.querySelector('#importButton').addEventListener('click', () => importInput.click());
function parseCSV(text) {
  const rows = []; let row = []; let value = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (quoted) { if (c === '"' && text[i + 1] === '"') { value += '"'; i++; } else if (c === '"') quoted = false; else value += c; } else if (c === '"') quoted = true; else if (c === ',') { row.push(value); value = ''; } else if (c.charCodeAt(0) === 10) { row.push(value.replace(/\r$/, '')); if (row.some(cell => cell.trim())) rows.push(row); row = []; value = ''; } else value += c; }
  row.push(value.replace(/\r$/, '')); if (row.some(cell => cell.trim())) rows.push(row); if (rows.length < 2) return [];
  const headers = rows.shift().map(h => h.trim().toLowerCase().replace(/^\uFEFF/, ''));
  return rows.map(cells => { const item = {}; headers.forEach((header, i) => item[header] = cells[i] || ''); return item; });
}
function fieldValue(item, names) { for (const name of names) { const found = Object.keys(item).find(key => key.toLowerCase().trim() === name); if (found != null && item[found] !== '') return item[found]; } return ''; }
importInput.addEventListener('change', async () => {
  const file = importInput.files && importInput.files[0]; if (!file) return;
  try {
    const content = await file.text(); let incoming;
    if (file.name.toLowerCase().endsWith('.csv')) incoming = parseCSV(content);
    else { const parsed = JSON.parse(content); incoming = Array.isArray(parsed) ? parsed : parsed.records; }
    if (!Array.isArray(incoming)) throw new Error('O arquivo JSON precisa conter uma lista de registros.');
    let added = 0;
    for (const item of incoming) {
      if (!item || typeof item !== 'object') continue;
      const contract = String(fieldValue(item, ['contract', 'contrato', 'numero de contrato', 'número de contrato']) || '').trim();
      const barcode = String(fieldValue(item, ['barcode', 'codigo de barras', 'código de barras']) || '').trim();
      const equipment = String(fieldValue(item, ['equipment', 'equipamento']) || '').trim();
      const movement = String(fieldValue(item, ['movement', 'movimentacao', 'movimentação', 'tipo']) || 'Cliente').trim();
      if (!contract || !barcode || !equipmentOptions.includes(equipment) || !['Cliente', 'Reversa'].includes(movement)) continue;
      const day = String(fieldValue(item, ['day', 'data']) || todayKey()).slice(0, 10);
      const duplicate = records.some(old => old.day === day && String(old.contract) === contract && String(old.barcode) === barcode && old.equipment === equipment && old.movement === movement);
      if (duplicate) continue;
      const createdValue = Number(fieldValue(item, ['created', 'timestamp']) || Date.now());
      records.push({ id: String(fieldValue(item, ['id']) || (globalThis.crypto?.randomUUID ? crypto.randomUUID() : String(Date.now() + added))), day: /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : todayKey(), contract, movement, equipment, barcode, created: Number.isFinite(createdValue) ? createdValue : Date.now(), time: String(fieldValue(item, ['time', 'hora']) || new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date())), deliveryAt: Number(fieldValue(item, ['deliveryat', 'delivery_at', 'data de entrega'])) || null }); added++;
    }
    saveRecords(); renderRecords(); showToast(added ? added + ' registro(s) importado(s)' : 'Nenhum registro novo válido encontrado');
  } catch (error) { showToast(error.message || 'Não foi possível importar o arquivo'); }
  importInput.value = '';
});
function downloadFile(filename, contents, type) { const blob = new Blob([contents], { type }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function csvCell(value) { return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"'; }
function exportCSV() { const headers = ['id', 'day', 'time', 'contract', 'movement', 'equipment', 'barcode', 'created', 'deliveryAt']; const lines = [headers.map(csvCell).join(',')]; records.forEach(item => lines.push(headers.map(key => csvCell(item[key])).join(','))); downloadFile('controle-equipamentos.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8'); }
function exportJSON() { downloadFile('controle-equipamentos.json', JSON.stringify({ exportedAt: new Date().toISOString(), records }, null, 2), 'application/json'); }
function exportPDF() {
  const ordered = [...records].sort((a, b) => String(b.day).localeCompare(String(a.day)) || Number(b.created || 0) - Number(a.created || 0));
  const rows = ordered.map(item => '<tr><td>' + escapeHTML(item.day) + ' ' + escapeHTML(item.time) + '</td><td>' + escapeHTML(item.contract) + '</td><td>' + escapeHTML(item.movement) + '</td><td>' + escapeHTML(item.equipment) + '</td><td>' + escapeHTML(item.barcode) + '</td><td>' + escapeHTML(item.deliveryAt ? formatDeliveryTime(item.deliveryAt) : '—') + '</td></tr>').join('');
  document.querySelector('#printArea').innerHTML = '<h1>Controle de equipamentos</h1><div class="print-date">Exportado em ' + escapeHTML(new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date())) + ' · ' + ordered.length + ' registro(s)</div><table><thead><tr><th>Data / hora</th><th>Contrato</th><th>Movimentação</th><th>Equipamento</th><th>Código de barras</th><th>Entrega</th></tr></thead><tbody>' + (rows || '<tr><td colspan="6">Nenhum registro</td></tr>') + '</tbody></table>';
  window.print();
}
document.querySelectorAll('.export-button').forEach(button => button.addEventListener('click', () => { const format = button.dataset.format; if (format === 'json') exportJSON(); else if (format === 'csv') exportCSV(); else exportPDF(); }));
const dialog = document.querySelector('#scannerDialog');
const video = document.querySelector('#camera');
const scannerMessage = document.querySelector('#scannerMessage');
function stopCamera() { if (scanLoop) clearTimeout(scanLoop); scanLoop = null; if (activeStream) activeStream.getTracks().forEach(track => track.stop()); activeStream = null; video.srcObject = null; }
function closeScanner() { stopCamera(); if (dialog.open) dialog.close(); }
document.querySelector('#closeScanner').addEventListener('click', closeScanner);
dialog.addEventListener('click', event => { if (event.target === dialog) closeScanner(); });
document.querySelector('#manualEntry').addEventListener('click', () => { closeScanner(); barcodeInput.focus(); });
document.querySelector('#scanButton').addEventListener('click', async () => {
  if (!('BarcodeDetector' in window)) { showToast('Leitor indisponível neste navegador — digite o código'); barcodeInput.focus(); return; }
  try {
    dialog.showModal(); scannerMessage.textContent = 'Iniciando câmera…';
    const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'itf', 'upc_a', 'upc_e', 'codabar', 'qr_code'] });
    activeStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    video.srcObject = activeStream; await video.play(); scannerMessage.textContent = 'Aponte a câmera para o código de barras';
    const detect = async () => { if (!activeStream || !dialog.open) return; try { const codes = await detector.detect(video); if (codes.length) { barcodeInput.value = codes[0].rawValue; tryRecognizeEquipment(); closeScanner(); barcodeInput.focus(); showToast('Código de barras capturado'); return; } } catch { /* Aguarda o próximo quadro da câmera. */ } scanLoop = setTimeout(detect, 180); };
    detect();
  } catch (error) { closeScanner(); showToast(error.name === 'NotAllowedError' ? 'Permita o acesso à câmera para escanear' : 'Não foi possível abrir a câmera'); }
});
renderRecords();
