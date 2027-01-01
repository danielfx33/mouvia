(()=>{const hauts=[...document.querySelectorAll(".haut.sur")].map(h=>{let m=h;while(m&&m.tagName!=="MAIN")m=m.nextElementSibling;return[h,m.querySelector(".film"),m.querySelector(".viol")]});const voir=()=>hauts.forEach(([h,film,viol])=>{if(!h.offsetParent&&!h.offsetHeight)return;const b=h.offsetHeight,sur=film?film.getBoundingClientRect().top>b:viol.getBoundingClientRect().bottom>b;h.classList.toggle("sur",sur);h.classList.toggle("pose",!sur);h.classList.toggle("bouge",sur&&scrollY>24)});addEventListener("scroll",voir,{passive:true});addEventListener("resize",voir);addEventListener("vue",voir);voir();document.addEventListener("click",e=>{const m=e.target.closest(".menu-t");if(m&&m.hidePopover&&e.target.closest("a"))m.hidePopover()})})();;
(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = $('.menu-t');
  if (!menu.showPopover) {
    menu.removeAttribute('popover');
    const toggle = $('.haut .b-menu');
    const open = state => {
      menu.classList.toggle('open', state);
      toggle.setAttribute('aria-expanded', String(state));
      (state ? menu.querySelector('button') : toggle).focus();
    };
    toggle.onclick = () => open(true);
    menu.onclick = e => { if (e.target.closest('button,a')) open(false) };
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) open(false);
    });
  }

  if ('IntersectionObserver' in window && !reduced.matches) {
    const appear = new IntersectionObserver(items => {
      for (const item of items) if (item.isIntersecting) {
        item.target.classList.remove('waiting');
        appear.unobserve(item.target);
      }
    }, {rootMargin:'60px'});
    for (const item of all('.reveal')) {
      item.classList.add('waiting');
      appear.observe(item);
    }
  }

  all('.lienform').forEach(form => {
    const field = form.querySelector('input'), error = form.nextElementSibling;
    field.addEventListener('input', () => {
      error.textContent = '';
      field.removeAttribute('aria-invalid');
    });
    form.onsubmit = e => {
      e.preventDefault();
      const raw = field.value.trim();
      try {
        const site = new URL(/^[a-z]+:\/\//i.test(raw) ? raw : 'https://' + raw);
        if (!/^https?:$/.test(site.protocol) || !site.hostname.includes('.') || site.username || site.password) throw Error();
      } catch {
        error.textContent = 'Écris l’adresse de ton site, par exemple ton-site.base44.app';
        field.setAttribute('aria-invalid','true');
        field.focus();
        return;
      }
      try { localStorage.setItem('mouvia.site', raw) } catch {}
      location.assign(form.dataset.lien);
    };
  });

  // Le salon est une démonstration locale, aucune réservation n’est transmise.
  const services = all('#services button');
  $('#book').onclick = () => {
    $('.booking').textContent = 'Choisis une prestation pour cet exemple.';
    services[0].focus();
    $('#services').scrollIntoView({block:'nearest'});
  };
  services.forEach(btn => btn.onclick = () => {
    services.forEach(other => other.setAttribute('aria-pressed',String(btn === other)));
    $('.booking').textContent = btn.querySelector('span').textContent + ' sélectionnée pour l’exemple. Aucune réservation envoyée.';
  });

  const hero = $('#motion'), film = $('#film'), player = $('#leon'), watch = $('.watch');
  const media = all('video,audio');
  media.forEach(m => m.onplay = () => media.forEach(other => {
    if (!m.muted && m !== other && !other.muted && !other.paused) other.pause();
  }));
  function autoFilm() {
    if (film.classList.contains('avec')) return;
    if (reduced.matches || document.hidden || !inView) hero.pause();
    else hero.play().catch(() => {});
  }
  let inView = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === hero) {
          inView = entry.isIntersecting;
          if (!inView) hero.pause();
          else autoFilm();
        } else if (!entry.isIntersecting) entry.target.pause();
      }
    }, {threshold:.04});
    all('video').forEach(m => observer.observe(m));
  }
  reduced.addEventListener('change',autoFilm);
  document.addEventListener('visibilitychange',autoFilm);
  hero.onplaying = () => $('.still').hidden = true;
  $('#sonFilm').onclick = () => {
    hero.muted = hero.loop = false;
    hero.controls = true;
    hero.currentTime = 0;
    film.classList.add('avec');
    hero.play().catch(() => film.classList.remove('avec'));
    hero.focus();
  };
  hero.onended = () => {
    film.classList.remove('avec');
    hero.controls = false;
    hero.muted = hero.loop = true;
    $('.still').hidden = false;
    autoFilm();
  };
  function resetVideo() {
    player.controls = false;
    watch.hidden = false;
    if (document.activeElement === player) watch.focus({preventScroll:true});
  }
  watch.onclick = () => {
    player.controls = true;
    watch.hidden = true;
    player.play().catch(resetVideo);
    player.focus({preventScroll:true});
  };
  player.onended = resetVideo;
  const petits = all('.portrait video');
  const vus = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target; if (v.controls) return;
    if (e.isIntersecting && !reduced.matches) v.play().catch(() => {}); else v.pause();
  }), {threshold:.35});
  petits.forEach(v => {
    vus.observe(v); v.onplay = null;
    v.nextElementSibling.onclick = e => {
      const b = e.currentTarget;
      media.forEach(o => { if (o !== v && !o.muted) o.pause() });
      v.src = b.dataset.film; v.muted = v.loop = false; v.controls = true; b.hidden = true;
      v.play().catch(() => {});
    };
    v.onended = () => { v.controls = false; v.nextElementSibling.hidden = false; v.load() };
  });

  const wave = $('.soundwave'), audios = all('.voices audio');
  const bars = Array.from({length:124}, () => wave.appendChild(document.createElement('i')));
  const position = fraction => {
    wave.style.setProperty('--pos', fraction*100+'%');
    bars.forEach((bar,i) => bar.classList.toggle('past',i/bars.length < fraction));
  };
  function draw(seed) {
    bars.forEach((bar,i) => {
      const x = i+seed*8;
      const envelope = Math.abs(Math.sin(x*.117)*Math.cos(.041*x));
      const texture = .42+.58*Math.abs(Math.sin(32.7*x)*Math.cos(.83*x));
      bar.style.height = (6+Math.pow(envelope,.58)*93*texture)+'%';
    });
  }
  draw(0);
  position(.38);
  audios.forEach((audio,i) => {
    const button = audio.previousElementSibling, message = $('.feedback');
    const press = state => {
      button.setAttribute('aria-pressed',String(state));
      button.setAttribute('aria-label',(state ? 'Pause, ' : 'Écouter ')+button.textContent);
    };
    button.onclick = async () => {
      if (!audio.paused) { audio.pause(); return }
      message.textContent = '';
      audios.forEach(other => {if (other !== audio) other.pause()});
      draw(i);
      try { await audio.play() }
      catch (err) {
        if (err.name !== 'AbortError') message.textContent = 'Extrait indisponible pour le moment.';
        press(false);
      }
    };
    audio.onplaying = () => press(true);
    audio.onpause = () => press(false);
    audio.ontimeupdate = () => {
      if (!audio.paused && audio.duration) position(audio.currentTime/audio.duration);
    };
    audio.onended = () => position(0);
  });

  const groups = all('.series'), tabs = all('.brands button'), arrows = all('.paging button');
  const mobile = matchMedia('(max-width:760px)');
  let selected = 0, slide = 0, startX, startY;
  function show(n) {
    const group = groups[selected];
    slide = (n+group.children.length)%group.children.length;
    const distance = group.children[1].offsetLeft - group.children[0].offsetLeft;
    group.scrollLeft = 0;
    Array.from(group.children).forEach((item,i) => {
      item.style.transform = mobile.matches ? 'translateX('+(-slide*distance)+'px)' : '';
      item.setAttribute('aria-hidden',String(mobile.matches && i !== slide));
    });
    $('.paging span').textContent = (slide+1)+' / '+group.children.length;
  }
  tabs.forEach((tab,i) => tab.onclick = () => {
    selected = i;
    tabs.forEach((button,j) => {
      button.setAttribute('aria-pressed',String(i===j));
      groups[j].hidden = i!==j;
    });
    show(0);
  });
  arrows.forEach((button,i) => button.onclick = () => show(slide+(i?1:-1)));
  const zone = $('.gallery');
  zone.addEventListener('touchstart', e => {
    startX=e.touches[0].clientX;
    startY=e.touches[0].clientY;
  },{passive:true});
  zone.addEventListener('touchend', e => {
    const dx=e.changedTouches[0].clientX-startX, dy=e.changedTouches[0].clientY-startY;
    if (mobile.matches && Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) show(slide-Math.sign(dx));
  },{passive:true});
  window.addEventListener('resize',()=>show(slide));
  show(0);
})();