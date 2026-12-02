const [{ createClient }, config] = await Promise.all([
  import('https://esm.sh/@supabase/supabase-js@2'),
  import('./supabase-config.js')
]);
const supabase = createClient(config.SUPABASE_URL, config.SUPABASE_PUBLISHABLE_KEY);

const $ = (selector) => document.querySelector(selector);
const modal = $('#modal');
const modalContent = $('#modal-content');
const toastNode = $('#toast');
let currentUser = null;
let isAdmin = false;
let toastTimer;

function toast(message) {
  toastNode.textContent = message;
  toastNode.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastNode.classList.remove('show'), 3500);
}
function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function showModal(html) {
  modalContent.innerHTML = html;
  modal.showModal();
}
function updateAccount() {
  $('#account-label').textContent = currentUser ? (currentUser.user_metadata?.name || currentUser.email) : 'Entrar';
  const avatar = $('.avatar-mini');
  if (avatar) avatar.textContent = currentUser ? (currentUser.user_metadata?.name || currentUser.email || '?').slice(0, 1).toUpperCase() : '?';
  let adminLink = $('#admin-link');
  if (isAdmin && !adminLink) {
    adminLink = document.createElement('a');
    adminLink.id = 'admin-link';
    adminLink.href = '#admin';
    adminLink.textContent = 'Painel da equipe';
    adminLink.addEventListener('click', (event) => { event.preventDefault(); openAdmin(); });
    $('.main-nav').append(adminLink);
  } else if (!isAdmin && adminLink) adminLink.remove();
}

async function refreshSession(session) {
  currentUser = session?.user || null;
  isAdmin = false;
  if (currentUser) {
    const { data, error } = await supabase.from('profiles').select('role').eq('id', currentUser.id).maybeSingle();
    if (error) console.error('Não foi possível verificar o perfil:', error.message);
    isAdmin = data?.role === 'admin';
  }
  updateAccount();
  await Promise.all([renderWorks(), renderUpdates()]);
}

function openLogin() {
  if (currentUser) {
    showModal(`<span class="section-kicker">SUA CONTA</span><h2>Olá, ${escapeHtml(currentUser.user_metadata?.name || currentUser.email)}!</h2><p>${isAdmin ? 'Sua conta tem acesso administrativo.' : 'Você está conectado.'}</p><button class="primary-button" id="logout-button">Sair da conta</button>`);
    $('#logout-button').addEventListener('click', async () => {
      const { error } = await supabase.auth.signOut();
      if (error) return toast(error.message);
      modal.close();
      await refreshSession(null);
      toast('Você saiu da sua conta.');
    });
    return;
  }
  showModal(`<span class="section-kicker">SUA CONTA</span><h2 id="auth-heading">Entrar</h2><p id="auth-message">Entre ou crie uma conta para participar da comunidade.</p><form id="auth-form" class="site-form"><label id="name-wrap" class="hidden">Nome<input name="name" autocomplete="name"></label><label>E-mail<input name="email" type="email" autocomplete="email" required></label><label>Senha<input name="password" type="password" autocomplete="current-password" minlength="8" required></label><button class="primary-button" id="auth-submit" type="submit">Entrar</button></form><button class="text-link auth-switch" id="auth-switch" type="button">Ainda não tem conta? Criar conta</button>`);
  let registering = false;
  $('#auth-switch').addEventListener('click', () => {
    registering = !registering;
    $('#auth-heading').textContent = registering ? 'Criar conta' : 'Entrar';
    $('#auth-submit').textContent = registering ? 'Criar conta' : 'Entrar';
    $('#name-wrap').classList.toggle('hidden', !registering);
    $('#name-wrap input').required = registering;
    $('#auth-switch').textContent = registering ? 'Já tem conta? Entrar' : 'Ainda não tem conta? Criar conta';
  });
  $('#auth-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim().toLowerCase();
    const password = String(form.get('password'));
    const button = $('#auth-submit');
    button.disabled = true;
    try {
      if (registering) {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name: String(form.get('name')).trim() } } });
        if (error) throw error;
        if (!data.session) {
          $('#auth-message').textContent = 'Confira seu e-mail para confirmar a conta e depois entre. Se não encontrar, verifique o spam.';
          toast('Enviamos um link de confirmação para seu e-mail.');
        } else {
          modal.close();
          await refreshSession(data.session);
          toast(isAdmin ? 'Acesso administrativo liberado.' : 'Conta criada com sucesso.');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        modal.close();
        await refreshSession(data.session);
        toast(isAdmin ? 'Bem-vinda à área administrativa.' : 'Login realizado.');
      }
    } catch (error) {
      $('#auth-message').textContent = error.message || 'Não foi possível autenticar. Tente novamente.';
    } finally { button.disabled = false; }
  });
}

async function renderWorks() {
  const grid = $('#catalog-grid');
  if (!grid) return;
  const { data, error } = await supabase.from('works').select('id,title,description,cover_url,genres,work_type,status').order('created_at', { ascending: false });
  if (error) {
    grid.replaceChildren();
    $('#empty-state').textContent = 'Não foi possível carregar o catálogo. Confira a configuração do Supabase.';
    $('#empty-state').classList.remove('hidden');
    console.error(error);
    return;
  }
  const search = ($('#search-input')?.value || '').trim().toLocaleLowerCase('pt-BR');
  const selectedFilter = $('.filter-chip.selected')?.dataset.filter || 'Todos';
  const selectedGenre = $('.genre-chip.active')?.dataset.genre || 'Todos';
  const visible = (data || []).filter((work) => {
    const matchesText = !search || `${work.title} ${work.description || ''} ${(work.genres || []).join(' ')}`.toLocaleLowerCase('pt-BR').includes(search);
    const matchesStatus = selectedFilter === 'Todos' || (selectedFilter === 'Manhwa' ? work.work_type === 'Manhwa' : work.status === selectedFilter);
    const matchesGenre = selectedGenre === 'Todos' || (work.genres || []).includes(selectedGenre);
    return matchesText && matchesStatus && matchesGenre;
  });
  grid.innerHTML = visible.map((work) => `<article class="manga-card"><button class="work-open" data-id="${escapeHtml(work.id)}" aria-label="Ver ${escapeHtml(work.title)}"><div class="manga-cover">${work.cover_url ? `<img src="${escapeHtml(work.cover_url)}" alt="Capa de ${escapeHtml(work.title)}" loading="lazy">` : '<span class="cover-placeholder">GHS</span>'}<span class="cover-status">${escapeHtml(work.status)}</span></div><div class="manga-info"><span class="section-kicker">${escapeHtml(work.work_type || 'Mangá')}</span><h3>${escapeHtml(work.title)}</h3><p>${escapeHtml((work.genres || []).join(' · '))}</p></div></button></article>`).join('');
  grid.querySelectorAll('.work-open').forEach((button) => button.addEventListener('click', () => {
    const work = visible.find((item) => item.id === button.dataset.id);
    if (work) showModal(`<span class="section-kicker">${escapeHtml(work.work_type || 'Mangá')} · ${escapeHtml(work.status)}</span><h2>${escapeHtml(work.title)}</h2>${work.cover_url ? `<img class="modal-cover" src="${escapeHtml(work.cover_url)}" alt="Capa de ${escapeHtml(work.title)}">` : ''}<p>${escapeHtml(work.description || 'Sem sinopse disponível.')}</p><p>${escapeHtml((work.genres || []).join(' · '))}</p>`);
  }));
  $('#empty-state').textContent = 'Nenhuma obra encontrada. Tente outros filtros ou volte em breve.';
  $('#empty-state').classList.toggle('hidden', visible.length > 0);
  $('#show-more')?.classList.add('hidden');
}

async function renderUpdates() {
  const panel = $('#updates-list');
  if (!panel) return;
  const { data, error } = await supabase.from('chapters').select('id,chapter_number,title,published_at,works(title)').order('published_at', { ascending: false }).limit(8);
  if (error) {
    panel.innerHTML = '<p class="empty-state">Atualizações indisponíveis no momento.</p>';
    return;
  }
  panel.innerHTML = data?.length ? data.map((chapter) => `<article class="update-item"><div><span class="section-kicker">${escapeHtml(chapter.works?.title || 'Obra')}</span><h3>${escapeHtml(chapter.title || `Capítulo ${chapter.chapter_number}`)}</h3></div><time>${new Date(chapter.published_at).toLocaleDateString('pt-BR')}</time></article>`).join('') : '<p class="empty-state">Nenhuma atualização publicada no momento.</p>';
}

async function openAdmin() {
  if (!currentUser || !isAdmin) return toast('Esta área é restrita à conta administradora.');
  showModal(`<span class="section-kicker">ÁREA DA EQUIPE</span><h2>Painel administrativo</h2><p>Publique e gerencie as obras do catálogo.</p><form id="work-form" class="site-form"><label>Título<input name="title" maxlength="160" required></label><label>Sinopse<textarea name="description" rows="3" maxlength="3000"></textarea></label><label>Gêneros (separados por vírgula)<input name="genres" placeholder="Ação, Fantasia"></label><label>Tipo<select name="work_type"><option>Mangá</option><option>Manhwa</option><option>Manhua</option><option>Outro</option></select></label><label>Status<select name="status"><option>Em andamento</option><option>Concluídos</option></select></label><label>Capa (imagem)<input name="cover" type="file" accept="image/png,image/jpeg,image/webp,image/avif"></label><button class="primary-button" type="submit">Publicar obra</button></form><h3>Obras cadastradas</h3><div id="admin-works">Carregando…</div>`);
  $('#work-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      let cover_url = null;
      const file = fields.get('cover');
      if (file?.size) {
        if (file.size > 5 * 1024 * 1024) throw new Error('A imagem deve ter no máximo 5 MB.');
        const extension = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        const path = `${currentUser.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from('covers').upload(path, file, { upsert: false, contentType: file.type });
        if (uploadError) throw uploadError;
        cover_url = supabase.storage.from('covers').getPublicUrl(path).data.publicUrl;
      }
      const payload = { title: String(fields.get('title')).trim(), description: String(fields.get('description') || '').trim(), genres: String(fields.get('genres') || '').split(',').map((item) => item.trim()).filter(Boolean), work_type: fields.get('work_type'), status: fields.get('status'), cover_url, created_by: currentUser.id };
      const { error } = await supabase.from('works').insert(payload);
      if (error) throw error;
      toast('Obra publicada no catálogo.');
      await renderWorks();
      await loadAdminWorks();
      form.reset();
    } catch (error) { toast(error.message || 'Não foi possível publicar.'); }
    finally { submit.disabled = false; }
  });
  await loadAdminWorks();
}

async function loadAdminWorks() {
  const node = $('#admin-works');
  if (!node) return;
  const { data, error } = await supabase.from('works').select('id,title,status').order('created_at', { ascending: false });
  if (error) { node.textContent = error.message; return; }
  node.innerHTML = data?.length ? data.map((work) => `<div class="admin-work"><span>${escapeHtml(work.title)} · ${escapeHtml(work.status)}</span><button type="button" data-delete="${escapeHtml(work.id)}">Excluir</button></div>`).join('') : '<p>Ainda não há obras cadastradas.</p>';
  node.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', async () => {
    if (!confirm('Excluir esta obra do catálogo?')) return;
    const { error: deleteError } = await supabase.from('works').delete().eq('id', button.dataset.delete);
    if (deleteError) toast(deleteError.message);
    else { toast('Obra excluída.'); await renderWorks(); await loadAdminWorks(); }
  }));
}

function openSuggestion() {
  showModal('<span class="section-kicker">FÓRUM DA COMUNIDADE</span><h2>Tem uma ideia?</h2><p>Envie sua sugestão de obra para a equipe analisar.</p><form id="suggestion-form" class="site-form"><label>Sugestão<textarea name="suggestion" rows="4" maxlength="2000" required></textarea></label><button class="primary-button">Enviar sugestão</button></form>');
  $('#suggestion-form').addEventListener('submit', (event) => { event.preventDefault(); toast('Obrigada pela sugestão!'); modal.close(); });
}
function openProfile() {
  showModal(`<span class="section-kicker">SUA ESTANTE</span><h2>${currentUser ? `Perfil de ${escapeHtml(currentUser.user_metadata?.name || currentUser.email)}` : 'Entre para montar sua estante'}</h2><p>${currentUser ? 'A estante pessoal ficará disponível em uma próxima atualização.' : 'Faça login para acompanhar novidades da comunidade.'}</p>${currentUser ? '' : '<button class="primary-button" id="profile-login">Entrar / criar conta</button>'}`);
  $('#profile-login')?.addEventListener('click', openLogin);
}

$('#modal-close')?.addEventListener('click', () => modal.close());
$('.modal-close')?.addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => { if (event.target === modal) modal.close(); });
$('#login-open')?.addEventListener('click', openLogin);
$('#search-focus')?.addEventListener('click', () => { $('#search-input').focus(); $('#catalogo').scrollIntoView({ behavior: 'smooth' }); });
$('#search-input')?.addEventListener('input', renderWorks);
document.querySelectorAll('.filter-chip').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('.filter-chip').forEach((item) => item.classList.remove('selected'));
  button.classList.add('selected'); renderWorks();
}));
document.querySelectorAll('.genre-chip').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('.genre-chip').forEach((item) => item.classList.remove('active'));
  button.classList.add('active'); renderWorks();
}));
$('#show-more')?.addEventListener('click', () => toast('Não há mais obras disponíveis.'));
$('#suggest-open')?.addEventListener('click', openSuggestion);
$('#forum-open')?.addEventListener('click', openSuggestion);
$('#profile-open')?.addEventListener('click', openProfile);
$('#newsletter-form')?.addEventListener('submit', (event) => { event.preventDefault(); toast('Obrigada! O cadastro de novidades será ativado em breve.'); event.currentTarget.reset(); });
$('#menu-toggle')?.addEventListener('click', () => $('.main-nav').classList.toggle('open'));

const { data: { session } } = await supabase.auth.getSession();
await refreshSession(session);
supabase.auth.onAuthStateChange((_event, nextSession) => { void refreshSession(nextSession); });
