const $ = (s) => document.querySelector(s);
const pages = [...document.querySelectorAll('.page')];
const navLinks = [...document.querySelectorAll('.nav-link')];
let toastTimer;

function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}
function showPage(id) {
  const target = document.getElementById(id) ? id : 'dashboard';
  pages.forEach(p => p.classList.toggle('active-page', p.id === target));
  navLinks.forEach(a => a.classList.toggle('active', a.dataset.page === target || a.dataset.go === target));
  $('#pageName').textContent = target === 'create' ? 'Create AM Prem' : target.charAt(0).toUpperCase() + target.slice(1);
  $('#sidebar').classList.remove('open');
  window.scrollTo({top: 0, behavior: 'smooth'});
}
function openSupport() {
  if (!sessionStorage.getItem('supportPromptSeen')) {
    $('#supportModal').classList.remove('hidden');
    sessionStorage.setItem('supportPromptSeen', '1');
  }
}
function enterPreview(identity) {
  // UI preview only. This is deliberately not real authentication.
  $('#authScreen').classList.add('hidden');
  $('#appShell').classList.remove('hidden');
  const short = (identity || 'Member').trim().split('@')[0].slice(0, 14) || 'Member';
  $('#avatar').textContent = short.charAt(0).toUpperCase();
  $('#profileAvatar').textContent = short.charAt(0).toUpperCase();
  $('#profileName').textContent = short;
  notify('Mode pratinjau terbuka. Login sungguhan belum terhubung.');
  setTimeout(openSupport, 650);
}
document.querySelectorAll('[data-auth-tab]').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-auth-tab]').forEach(b => b.classList.toggle('active', b === btn));
  $('#loginForm').classList.toggle('hidden', btn.dataset.authTab !== 'login');
  $('#registerForm').classList.toggle('hidden', btn.dataset.authTab !== 'register');
}));
$('#loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  if (!data.get('identity') || !data.get('password')) return;
  enterPreview(data.get('identity'));
});
$('#registerForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  if (data.get('password') !== data.get('confirm')) return notify('Konfirmasi password tidak sama.');
  if (String(data.get('password')).length < 8) return notify('Password minimal 8 karakter.');
  enterPreview(data.get('identity'));
});
$('#logoutBtn').addEventListener('click', () => {
  $('#appShell').classList.add('hidden');
  $('#authScreen').classList.remove('hidden');
  $('#loginForm').reset();
  $('#registerForm').reset();
  notify('Keluar dari mode pratinjau.');
});
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.dataset.go || a.getAttribute('href').slice(1);
  if (document.getElementById(id)) { e.preventDefault(); history.replaceState(null, '', `#${id}`); showPage(id); }
}));
$('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
document.querySelectorAll('[data-coming]').forEach(btn => btn.addEventListener('click', () => notify(`${btn.dataset.coming}: integrasi fitur belum dipasang.`)));
async function callAlightEndpoint(endpoint, payload, button, idleText) {
  const statusBox = $('#amStatus');
  button.disabled = true;
  button.textContent = 'MEMPROSES...';
  statusBox.className = 'api-status';
  statusBox.textContent = 'Menghubungi server...';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    const success = response.ok && result.status !== false;
    statusBox.classList.add(success ? 'success' : 'error');
    statusBox.textContent = result.message || (success ? 'Permintaan berhasil diproses.' : 'Permintaan gagal diproses.');
    if (result.data?.note) statusBox.textContent += ` ${result.data.note}`;
    if (!success) notify(result.message || 'Permintaan gagal.');
    else notify('Respons API diterima.');
  } catch (error) {
    statusBox.classList.add('error');
    statusBox.textContent = 'Tidak dapat menghubungi backend. Pastikan website sudah dideploy dengan file API terbaru.';
    notify('Koneksi ke backend gagal.');
  } finally {
    button.disabled = false;
    button.textContent = idleText;
  }
}

$('#sendMagicLinkBtn').addEventListener('click', () => {
  const email = $('#amEmail').value.trim();
  if (!email) return notify('Masukkan email Alight Motion terlebih dahulu.');
  callAlightEndpoint('/api/alight/send', { email }, $('#sendMagicLinkBtn'), 'KIRIM MAGIC LINK →');
});
$('#verifyMagicLinkBtn').addEventListener('click', () => {
  const email = $('#amEmail').value.trim();
  const link = $('#amMagicLink').value.trim();
  if (!email) return notify('Masukkan email yang menerima Magic Link.');
  if (!link) return notify('Tempel Magic Link dari email terlebih dahulu.');
  callAlightEndpoint('/api/alight/verify', { email, link }, $('#verifyMagicLinkBtn'), 'VERIFIKASI MAGIC LINK');
});
$('#closeSupport').addEventListener('click', () => $('#supportModal').classList.add('hidden'));
$('#skipSupport').addEventListener('click', () => $('#supportModal').classList.add('hidden'));
$('#showQrisBtn').addEventListener('click', () => { $('#supportModal').classList.add('hidden'); $('#qrisModal').classList.remove('hidden'); });
$('#closeQris').addEventListener('click', () => $('#qrisModal').classList.add('hidden'));
$('#backSupport').addEventListener('click', () => { $('#qrisModal').classList.add('hidden'); $('#supportModal').classList.remove('hidden'); });
window.addEventListener('hashchange', () => showPage(location.hash.slice(1)));
