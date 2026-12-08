const english = document.documentElement.lang === 'en';
const tr = (pt, en) => english ? en : pt;
const scene = document.querySelector('.stack-scene');
const ring = scene.querySelector('.stack-ring');
const cardStep = 360 / scene.querySelectorAll('.stack-card').length;
let dragged = false;
let resumeRotation = (preserveDrag = false) => {};
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  scene.tabIndex = 0;
  scene.setAttribute('aria-label', tr('Tecnologias. Arraste para girar ou use as setas do teclado.','Technologies. Drag to rotate or use the arrow keys.'));
  let angle = 0, pointer = null, startX = 0, startY = 0, startAngle = 0, controlled = false;
  let glide = null, resumeTimer = 0;
  let lastX = 0, lastMove = 0, velocity = 0;
  let glideStart = 0, glideTarget = 0;
  function takeControl() {
    clearTimeout(resumeTimer);
    if (glide) {
      angle = glideStart + (glideTarget - glideStart) * (glide.effect.getComputedTiming().progress ?? 0);
      glide.cancel();
      glide = null;
      render();
    }
    if (controlled) return;
    controlled = true;
    const animation = ring.getAnimations()[0];
    angle = animation ? (Number(animation.currentTime) % 32000) / 32000 * 360 : 0;
    ring.style.animation = 'none';
    render();
  }
  function render() {
    ring.style.transform = `rotateX(-8deg) rotateY(${angle}deg)`;
    ring.style.setProperty("--orbit-angle", `${angle}deg`);
  }
  function glideTo(target, duration, resumeAfter = false) {
    glideStart = angle;
    glideTarget = target;
    glide = ring.animate([
      {transform: `rotateX(-8deg) rotateY(${angle}deg)`, "--orbit-angle": `${angle}deg`},
      {transform: `rotateX(-8deg) rotateY(${target}deg)`, "--orbit-angle": `${target}deg`}
    ], {duration, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards'});
    glide.onfinish = () => {
      angle = target;
      render();
      glide.cancel();
      glide = null;
      if (resumeAfter) resumeTimer = setTimeout(() => resumeRotation(true), 1100);
    };
  }
  resumeRotation = (preserveDrag = false) => {
    takeControl();
    const time = ((angle % 360 + 360) % 360) / 360 * 32000;
    controlled = false;
    pointer = null;
    dragged = preserveDrag && dragged;
    ring.style.animation = '';
    ring.style.transform = '';
    ring.style.removeProperty('--orbit-angle');
    const animation = ring.getAnimations()[0];
    if (animation) animation.currentTime = time;
  };
  scene.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    takeControl();
    pointer = event.pointerId; startX = event.clientX; startY = event.clientY; startAngle = angle;
    lastX = startX; lastMove = event.timeStamp; velocity = 0;
    dragged = false;
  });
  scene.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer || (event.pointerType === 'mouse' && event.buttons !== 1)) return;
    if (!dragged) {
      const dx=Math.abs(event.clientX-startX),dy=Math.abs(event.clientY-startY);
      if (dx < 6 || dy > dx) return;
      dragged = true;
      scene.setPointerCapture(pointer);
    }
    scene.classList.add('dragging');
    if (event.timeStamp > lastMove) {
      const speed = (event.clientX - lastX) / (event.timeStamp - lastMove);
      velocity = velocity * .4 + speed * .6;
    }
    lastX = event.clientX;
    lastMove = event.timeStamp;
    angle = startAngle + (event.clientX - startX) * .4;
    render();
  });
  function release(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    scene.classList.remove('dragging');
    if (!dragged || event.type !== 'pointerup') {
      resumeRotation(true);
      return;
    }
    const momentum = event.timeStamp - lastMove < 100
      ? Math.max(-cardStep * 2, Math.min(cardStep * 2, velocity * 100))
      : 0;
    const target = Math.round((angle + momentum) / cardStep) * cardStep;
    glideTo(target, 720, true);
  }
  scene.addEventListener('pointerup', release);
  scene.addEventListener('pointercancel', release);
  scene.addEventListener('lostpointercapture', event => { if (event.target === scene) release(event); });
  scene.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const pendingTarget = glide ? glideTarget : null;
    takeControl();
    const current = pendingTarget ?? Math.round(angle / cardStep) * cardStep;
    glideTo(current + (event.key === 'ArrowRight' ? -cardStep : cardStep), 420);
  });
  scene.addEventListener('focusin', event => {
    const card = event.target.closest('.stack-card');
    if (!card || pointer !== null || !card.matches(':focus-visible')) return;
    takeControl();
    const front = -Number(card.style.getPropertyValue('--index')) * cardStep;
    glideTo(front + 360 * Math.round((angle - front) / 360), 420);
  });
}

const details = {
  JavaScript: ['A base das minhas integrações', 'Utilizo JavaScript em aplicações web, APIs e automações, conectando necessidades de operação à lógica de software.', ['Manipulação de dados', 'Integrações entre sistemas', 'Desenvolvimento web'], 'Projeto RESTful', 'https://github.com/alucardtdrk/Projeto-Restful'],
  'Node.js': ['Lógica de negócio no servidor', 'Minha experiência com Node.js envolve APIs REST e integrações. No projeto RESTful, pratiquei rotas e operações de gerenciamento de usuários com Express.', ['APIs REST', 'Express', 'Operações CRUD'], 'Projeto RESTful', 'https://github.com/alucardtdrk/Projeto-Restful'],
  TypeScript: ['Clareza nos contratos do código', 'O Fluxora utiliza TypeScript em uma aplicação que conecta interface e servidor para acompanhar automações n8n.', ['Tipagem', 'Integração entre interface e API', 'Organização do código'], 'Fluxora', 'https://github.com/alucardtdrk/Fluxora'],
  n8n: ['Processos conectados de ponta a ponta', 'Tenho conhecimento avançado em n8n, com experiência em automações financeiras e operacionais, integrações com APIs e webhooks.', ['Cobranças e conciliação bancária', 'Onboarding e offboarding', 'Pipefy e Conta Azul'], 'Fluxora', 'https://github.com/alucardtdrk/Fluxora'],
  React: ['Interfaces para acompanhar a operação', 'No Fluxora, React compõe a interface que organiza a visão geral, o catálogo de workflows e o histórico de execuções das automações.', ['Componentes de interface', 'Visualização de dados operacionais', 'Estados de carregamento e ausência de dados'], 'Fluxora', 'https://github.com/alucardtdrk/Fluxora'],
  'Next.js': ['Aplicações completas para a operação', 'Utilizo Next.js nas aplicações de reservas de sala e reset de senha de terceiros, conectando interfaces, rotas de API e automações n8n.', ['Rotas de API e lógica no servidor', 'Autenticação Google no reset de terceiros', 'Integrações com n8n e serviços corporativos'], null, null],
  'Firebase / Firestore': ['Estado e persistência das reservas', 'Na aplicação de reservas de sala, utilizo Firebase/Firestore para armazenar o estado das reservas e apoiar o controle de confirmações e cancelamentos.', ['Persistência de dados no Firestore', 'Integração pelo servidor com Firebase Admin', 'Estado das reservas conectado ao fluxo n8n'], null, null],
  PostgreSQL: ['Dados como parte da solução', 'PostgreSQL faz parte do meu repertório de tecnologias de banco de dados. É uma competência complementar ao meu foco em desenvolvimento e integração de sistemas.', ['Banco de dados relacional', 'Organização de dados', 'Desenvolvimento de sistemas'], null, null],
  Git: ['Evolução do código com histórico', 'Utilizo Git no versionamento dos meus projetos e tenho formação complementar em Git e GitHub pela Rocketseat.', ['Versionamento', 'Histórico de alterações', 'Organização dos projetos'], 'Meus repositórios', 'https://github.com/alucardtdrk?tab=repositories'],
  GitHub: ['Projetos que mostram minha evolução', 'Mantenho projetos públicos no GitHub como parte da minha evolução em desenvolvimento, incluindo o Fluxora e a API RESTful.', ['Repositórios públicos', 'Documentação dos projetos', 'Compartilhamento de código'], 'Conhecer meu GitHub', 'https://github.com/alucardtdrk']
};
const englishDetails = {
  JavaScript: ['The foundation of my integrations', 'I use JavaScript in web applications, APIs and automation to connect operational needs with software logic.', ['Data processing', 'Systems integration', 'Web development'], 'RESTful API project'],
  'Node.js': ['Server-side business logic', 'I use Node.js for REST APIs and integrations. The RESTful project applies Express routes to user management.', ['REST APIs', 'Express', 'CRUD operations'], 'RESTful API project'],
  TypeScript: ['Clear contracts in code', 'Fluxora uses TypeScript across its interface and server integration for monitoring n8n.', ['Types', 'Interface and API integration', 'Code organization'], 'Fluxora'],
  n8n: ['Connected workflows', 'I use n8n in financial and operational workflows, API integrations and webhooks.', ['Billing and bank reconciliation', 'Onboarding and offboarding', 'Pipefy and Conta Azul'], 'Fluxora'],
  React: ['Interfaces for operations', 'React is used in Fluxora to present the workflow catalog and execution history.', ['UI components', 'Operational data', 'Loading and empty states'], 'Fluxora'],
  'Next.js': ['Full-stack applications', 'I used Next.js for room bookings and third-party password resets.', ['Server routes', 'Google authentication', 'n8n integration'], null],
  'Firebase / Firestore': ['Reservation state', 'Firestore stores room reservation state for confirmations and cancellations.', ['Data persistence', 'Firebase Admin', 'n8n integration'], null],
  PostgreSQL: ['Relational data', 'PostgreSQL is part of my database toolkit for development and systems integration.', ['Relational databases', 'Data organization', 'Software development'], null],
  Git: ['Version history', 'I use Git to version my projects and completed complementary Git and GitHub training.', ['Version control', 'Change history', 'Project organization'], 'My repositories'],
  GitHub: ['Public projects', 'I keep public projects on GitHub, including Fluxora and the RESTful API.', ['Open repositories', 'Documentation', 'Code sharing'], 'View my GitHub']
};

const dialog = document.createElement('dialog');
dialog.className = 'skill-dialog';
dialog.setAttribute('aria-labelledby', 'skill-name');
dialog.innerHTML = '<button type="button" class="skill-close" aria-label="' + tr('Fechar detalhes','Close details') + '">×</button><span class="skill-icon" aria-hidden="true"></span><div class="eyebrow">' + tr('Tecnologia na prática','Technology in practice') + '</div><h2 id="skill-name"></h2><h3 class="skill-subtitle"></h3><p class="skill-description"></p><ul class="skill-topics"></ul><a class="button skill-project" target="_blank" rel="noopener noreferrer"></a>';
document.body.append(dialog);
function closeSkill() {
  if (!dialog.open || dialog.classList.contains('skill-closing')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dialog.close();
    return;
  }
  dialog.classList.add('skill-closing');
  const exit = dialog.getAnimations().find(animation => animation.animationName === 'skill-exit');
  if (exit) exit.finished.then(() => dialog.close(), () => dialog.close());
  else dialog.close();
}
dialog.querySelector('.skill-close').addEventListener('click', closeSkill);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeSkill();
});
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeSkill(); } });
dialog.addEventListener('close', () => {
  dialog.classList.remove('skill-closing');
  document.body.classList.remove('skill-open');
  resumeRotation();
});
scene.addEventListener('click', event => {
  const card = event.target.closest('.stack-card');
  if (!card || (dragged && event.detail !== 0)) return;
  const name = card.querySelector('span').textContent;
  const [subtitle, description, topics, label] = english ? englishDetails[name] : details[name];
  const url = details[name][4];
  const icon = card.querySelector('.stack-icon').cloneNode(true);
  icon.setAttribute('class', 'skill-icon');
  icon.setAttribute('width', '58');
  icon.setAttribute('height', '58');
  dialog.querySelector('.skill-icon').replaceWith(icon);
  dialog.querySelector('#skill-name').textContent = name;
  dialog.querySelector('.skill-subtitle').textContent = subtitle;
  dialog.querySelector('.skill-description').textContent = description;
  dialog.querySelector('.skill-topics').replaceChildren(...topics.map(text => { const li = document.createElement('li'); li.textContent = text; return li; }));
  const link = dialog.querySelector('.skill-project');
  link.hidden = !url;
  if (url) { link.href = url; link.textContent = label; link.insertAdjacentHTML('beforeend', '<svg class="link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>'); }
  document.body.classList.add('skill-open');
  dialog.showModal();
});

let stackVisible=false;
function updateStackPlayback(){
  ring.style.animationPlayState=stackVisible&&!document.hidden&&!document.body.classList.contains('skill-open')&&!document.body.classList.contains('automation-open')?'running':'paused';
}
new IntersectionObserver(entries=>{stackVisible=entries[0].isIntersecting;updateStackPlayback();}).observe(scene);
document.addEventListener('visibilitychange',updateStackPlayback);
new MutationObserver(updateStackPlayback).observe(document.body,{attributes:true,attributeFilter:['class']});
updateStackPlayback();
