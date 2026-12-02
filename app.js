const works = [
  { title: 'O Eco de Outra Dimensão', author: 'M. Aoki', type: 'Manhwa', genres: ['Fantasia','Aventura'], status: 'Em andamento', chapter: 'Cap. 18', rating: '9.4', tone: 0, label: 'NOVO' },
  { title: 'Jardim das Luas', author: 'Luna Mori', type: 'Mangá', genres: ['Romance','Drama'], status: 'Em andamento', chapter: 'Cap. 42', rating: '9.1', tone: 1, label: 'POPULAR' },
  { title: 'Contrato com o Caos', author: 'Y. Han', type: 'Manhwa', genres: ['Ação','Fantasia'], status: 'Em andamento', chapter: 'Cap. 27', rating: '9.6', tone: 2, label: 'HOT' },
  { title: 'A Última Estação', author: 'K. Shiro', type: 'Mangá', genres: ['Mistério','Drama'], status: 'Concluídos', chapter: 'Completo · 36 caps.', rating: '8.9', tone: 3, label: 'COMPLETO' },
  { title: 'Maré de Vidro', author: 'S. Yuna', type: 'Manhwa', genres: ['Romance','Fantasia'], status: 'Em andamento', chapter: 'Cap. 15', rating: '9.0', tone: 4, label: 'NOVO' },
  { title: 'Arquivo Zero', author: 'Ren K.', type: 'Mangá', genres: ['Ação','Mistério'], status: 'Em andamento', chapter: 'Cap. 63', rating: '9.3', tone: 5, label: 'POPULAR' },
  { title: 'Coração de Cometa', author: 'A. Nari', type: 'Manhwa', genres: ['Romance','Drama'], status: 'Concluídos', chapter: 'Completo · 51 caps.', rating: '9.2', tone: 6, label: 'COMPLETO' },
  { title: 'Lenda do Horizonte', author: 'D. Seo', type: 'Manhwa', genres: ['Ação','Fantasia'], status: 'Em andamento', chapter: 'Cap. 34', rating: '9.5', tone: 7, label: 'EM ALTA' },
  { title: 'Café Depois da Chuva', author: 'Mika S.', type: 'Mangá', genres: ['Romance','Drama'], status: 'Em andamento', chapter: 'Cap. 21', rating: '8.8', tone: 8, label: 'NOVO' },
  { title: 'Pequenos Deuses', author: 'H. Min', type: 'Manhwa', genres: ['Fantasia','Mistério'], status: 'Concluídos', chapter: 'Completo · 29 caps.', rating: '9.0', tone: 9, label: 'COMPLETO' }
];
const updates = [
  {title:'O Eco de Outra Dimensão', chapter:'Capítulo 18 — A porta azul', type:'Manhwa', time:'há 2 horas', tone:0},
  {title:'Jardim das Luas', chapter:'Capítulo 42 — Flores ao vento', type:'Mangá', time:'há 8 horas', tone:1},
  {title:'Lenda do Horizonte', chapter:'Capítulo 34 — O juramento', type:'Manhwa', time:'ontem', tone:7},
  {title:'Arquivo Zero', chapter:'Capítulo 63 — Ponto cego', type:'Mangá', time:'ontem', tone:5}
];
const grid=document.querySelector('#catalog-grid');
let filter='Todos', genre='Todos', query='', showAll=false;
const saved=()=>{try{return JSON.parse(localStorage.getItem('ghs-reading')||'{}')}catch{return {}}};
function renderWorks(){
  const list=works.filter(w=>{
    const hay=[w.title,w.author,w.type,...w.genres].join(' ').toLocaleLowerCase('pt-BR');
    const matchesQuery=hay.includes(query.toLocaleLowerCase('pt-BR'));
    const matchesGenre=genre==='Todos'||w.genres.includes(genre);
    const matchesFilter=filter==='Todos'||(filter==='Manhwa'?w.type==='Manhwa':w.status===filter);
    return matchesQuery&&matchesGenre&&matchesFilter;
  });
  grid.replaceChildren();
  list.forEach((w)=>{
    const originalIndex=works.indexOf(w); const card=document.createElement('article'); card.className='manga-card';
    const cover=document.createElement('div');cover.className=`manga-cover cover-${w.tone}`;
    const badge=document.createElement('span');badge.className='cover-tag';badge.textContent=w.label;
    const word=document.createElement('strong');word.className='cover-word';word.textContent=w.title.split(' ').slice(0,3).join('\n');
    const index=document.createElement('span');index.className='cover-index';index.textContent=`GH SCAN  /  ${String(originalIndex+1).padStart(2,'0')}`;
    cover.append(badge,word,index);
    const meta=document.createElement('div');meta.className='manga-meta';
    const title=document.createElement('div');title.className='manga-title';title.textContent=w.title;
    const sub=document.createElement('div');sub.className='manga-subtitle';sub.textContent=`${w.type} · ${w.author}`;
    const bottom=document.createElement('div');bottom.className='manga-bottom';
    const status=document.createElement('span');status.className=`status-pill ${w.status==='Concluídos'?'complete':''}`;status.textContent=w.chapter;
    const rating=document.createElement('span');rating.className='rating';rating.textContent=`★ ${w.rating}`;bottom.append(status,rating);meta.append(title,sub,bottom);card.append(cover,meta);
    card.addEventListener('click',()=>openWork(w));grid.append(card);
  });
  document.querySelector('#empty-state').classList.toggle('hidden',list.length>0);
  document.querySelector('#show-more').classList.toggle('hidden',query.length>0||genre!=='Todos'||filter!=='Todos');
  document.querySelectorAll('.manga-card').forEach((el,i)=>{if(!showAll&&i>=5)el.classList.add('more-card')});
}
function renderUpdates(){const node=document.querySelector('#updates-list');updates.forEach(u=>{const row=document.createElement('div');row.className='update-row';const cover=document.createElement('div');cover.className=`update-cover cover-${u.tone}`;cover.textContent=u.title.split(' ').map(x=>x[0]).slice(0,2).join('');const info=document.createElement('div');const title=document.createElement('div');title.className='update-title';title.textContent=u.title;const chapter=document.createElement('div');chapter.className='update-chapter';chapter.textContent=u.chapter;info.append(title,chapter);const type=document.createElement('span');type.className='update-type';type.textContent=u.type;const date=document.createElement('span');date.className='update-date';date.textContent=u.time;const arrow=document.createElement('span');arrow.className='update-arrow';arrow.textContent='↗';row.append(cover,info,type,date,arrow);node.append(row)})}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2800)}
const modal=document.querySelector('#modal');const modalContent=document.querySelector('#modal-content');
function showModal(html){modalContent.innerHTML=html;modal.showModal()}
document.querySelector('.modal-close').addEventListener('click',()=>modal.close());modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
function openWork(w){const lists=saved();const active=!!lists[w.title];showModal(`<span class="section-kicker">${w.type.toUpperCase()} · ${w.genres.join(' · ').toUpperCase()}</span><h2>${w.title}</h2><p>Uma história de ${w.author}. ${w.status==='Concluídos'?'Obra completa para maratonar.':'Acompanhe os próximos capítulos e converse com outros leitores.'}</p><p><strong>★ ${w.rating}</strong> &nbsp;·&nbsp; ${w.chapter} &nbsp;·&nbsp; ${w.status}</p><button class="primary-button" id="read-demo">Ver capítulos <span>↗</span></button> <button class="outline-button" id="save-work">${active?'✓ Na sua estante':'＋ Adicionar à estante'}</button><div style="margin-top:22px;border-top:1px solid #ffffff18;padding-top:18px"><span class="section-kicker">COMENTÁRIOS</span><div id="comment-list" style="font-size:11px;color:#b9bfd0;margin:12px 0">Ainda não há comentários. Comece a conversa.</div><form id="comment-form" class="modal-form"><label>Deixe um comentário<textarea name="comment" required maxlength="400" placeholder="O que achou da história?"></textarea></label><button class="primary-button">Publicar comentário <span>↗</span></button></form></div>`);
 document.querySelector('#read-demo').addEventListener('click',()=>toast('Leitor de capítulos será conectado na próxima etapa.'));
 document.querySelector('#save-work').addEventListener('click',()=>{const current=saved();if(current[w.title])delete current[w.title];else current[w.title]='Quero ler';localStorage.setItem('ghs-reading',JSON.stringify(current));toast(current[w.title]?'Adicionado à sua estante!':'Removido da estante.');openWork(w)});
 document.querySelector('#comment-form').addEventListener('submit',e=>{e.preventDefault();const value=new FormData(e.currentTarget).get('comment').trim();if(value){const comments=JSON.parse(localStorage.getItem('ghs-comments')||'{}');comments[w.title]=[...(comments[w.title]||[]),value];localStorage.setItem('ghs-comments',JSON.stringify(comments));modal.close();toast('Comentário salvo neste dispositivo.')}});
 const comments=JSON.parse(localStorage.getItem('ghs-comments')||'{}');if(comments[w.title]?.length)document.querySelector('#comment-list').textContent=comments[w.title].slice(-3).join(' · ');
}
function openLogin(){const user=JSON.parse(localStorage.getItem('ghs-user')||'null');showModal(user?`<span class="section-kicker">SUA CONTA</span><h2>Olá, ${escapeHtml(user.name)}!</h2><p>Este perfil de demonstração fica salvo somente neste navegador. Para ter login seguro entre dispositivos, será necessário conectar um serviço de autenticação.</p><button class="outline-button" id="logout">Sair da conta</button>`:`<span class="section-kicker">BEM-VINDA(O) AO UNIVERSO GHS</span><h2>Entre na comunidade.</h2><p>Crie um perfil local de demonstração para organizar sua estante.</p><form id="login-form" class="modal-form"><label>Seu nome<input name="name" required maxlength="35" placeholder="Como podemos te chamar?"></label><label>E-mail<input name="email" type="email" required placeholder="voce@email.com"></label><button class="primary-button">Continuar <span>↗</span></button></form><p class="modal-note">Protótipo: este formulário não cria uma conta real nem envia seus dados.</p>`);
 const form=document.querySelector('#login-form');if(form)form.addEventListener('submit',e=>{e.preventDefault();const data=new FormData(form);const user={name:data.get('name').trim(),email:data.get('email').trim()};localStorage.setItem('ghs-user',JSON.stringify(user));modal.close();updateAccount();toast(`Bem-vinda(o), ${user.name}!`)});
 const logout=document.querySelector('#logout');if(logout)logout.addEventListener('click',()=>{localStorage.removeItem('ghs-user');modal.close();updateAccount();toast('Você saiu da demonstração.')});
}
function escapeHtml(text){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function updateAccount(){const user=JSON.parse(localStorage.getItem('ghs-user')||'null');document.querySelector('#account-label').textContent=user?user.name:'Entrar';document.querySelector('.avatar-mini').textContent=user?user.name.charAt(0).toUpperCase():'?'}
function openSuggestion(){showModal(`<span class="section-kicker">FÓRUM DA COMUNIDADE</span><h2>Tem uma ideia?</h2><p>Sugira uma obra para a equipe analisar ou conte o que gostaria de ver por aqui.</p><form id="suggest-form" class="modal-form"><label>Assunto<select name="kind"><option>Indicação de obra</option><option>Ideia para o site</option><option>Outro assunto</option></select></label><label>Sua sugestão<textarea name="suggestion" required maxlength="500" placeholder="Escreva sua sugestão... "></textarea></label><button class="primary-button">Enviar sugestão <span>↗</span></button></form><p class="modal-note">Demonstração: a sugestão fica salva somente neste navegador; o fórum público precisa de backend e moderação.</p>`);document.querySelector('#suggest-form').addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.currentTarget);const all=JSON.parse(localStorage.getItem('ghs-suggestions')||'[]');all.push({kind:data.get('kind'),text:data.get('suggestion'),date:new Date().toISOString()});localStorage.setItem('ghs-suggestions',JSON.stringify(all));modal.close();toast('Sugestão salva neste dispositivo. Obrigado!')})}
function openAdmin(){showModal(`<span class="section-kicker">ÁREA DA EQUIPE</span><h2>Painel administrativo</h2><p>O painel está planejado para publicar obras, cadastrar capítulos, capas e datas de atualização. O repositório começa como protótipo visual: não há autenticação, banco de dados ou permissão de administrador configurados.</p><div class="modal-note">Para garantir que somente administradores publiquem, a validação de função precisa acontecer no servidor (por exemplo, Supabase Auth + políticas RLS). Não coloque senha de admin no JavaScript do navegador.</div><p>Conteúdo publicado deve ser próprio, licenciado ou compartilhado com autorização dos titulares.</p><button class="primary-button" id="admin-ok">Entendi <span>→</span></button>`);document.querySelector('#admin-ok').addEventListener('click',()=>modal.close())}
function openProfile(){const user=JSON.parse(localStorage.getItem('ghs-user')||'null');const list=saved();showModal(`<span class="section-kicker">SUA ESTANTE</span><h2>${user?`Perfil de ${escapeHtml(user.name)}`:'Personalize seu perfil'}</h2><p>${user?'Gerencie sua lista de leitura neste navegador.':'Entre ou crie um perfil de demonstração para acompanhar suas leituras.'}</p>${Object.keys(list).length?`<div class="modal-note">${Object.entries(list).map(([name,state])=>`📖 ${escapeHtml(name)} — ${escapeHtml(state)}`).join('<br>')}</div>`:'<div class="modal-note">Sua estante está vazia. Abra uma obra do catálogo e adicione à sua lista.</div>'}<button class="primary-button" id="profile-login">${user?'Explorar catálogo':'Entrar / criar perfil'} <span>↗</span></button><p class="modal-note">Perfil, foto e listas sincronizadas entre dispositivos precisam de cadastro e armazenamento no servidor.</p>`);document.querySelector('#profile-login').addEventListener('click',()=>{modal.close();if(!user)openLogin();else document.querySelector('#catalogo').scrollIntoView({behavior:'smooth'})})}
document.querySelector('#search-input').addEventListener('input',e=>{query=e.target.value;renderWorks()});
document.querySelectorAll('.filter-chip').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter-chip').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');filter=b.dataset.filter;renderWorks()}));
document.querySelectorAll('.genre-chip').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.genre-chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');genre=b.dataset.genre;renderWorks()}));
document.querySelector('#show-more').addEventListener('click',()=>{showAll=true;document.querySelectorAll('.manga-card').forEach(el=>el.classList.remove('more-card'));toast('Você chegou ao fim do catálogo de demonstração.')});
document.querySelector('#search-focus').addEventListener('click',()=>{document.querySelector('#search-input').focus();document.querySelector('#catalogo').scrollIntoView({behavior:'smooth'})});document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();document.querySelector('#search-input').focus()}});
document.querySelector('#login-open').addEventListener('click',openLogin);document.querySelector('#suggest-open').addEventListener('click',openSuggestion);document.querySelector('#forum-open').addEventListener('click',openSuggestion);document.querySelector('#profile-open').addEventListener('click',openProfile);
document.querySelector('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();toast('Valeu! O cadastro de novidades será conectado em breve.');e.currentTarget.reset()});
document.querySelector('#menu-toggle').addEventListener('click',()=>document.querySelector('.main-nav').classList.toggle('open'));
const adminLink=document.createElement('a');adminLink.href='#admin';adminLink.textContent='Equipe';adminLink.addEventListener('click',e=>{e.preventDefault();openAdmin()});document.querySelector('.main-nav').append(adminLink);
renderWorks();renderUpdates();updateAccount();
