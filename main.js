// Cuarzo website
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Nav background once scrolled
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll (?static shows everything at once, e.g. for page captures)
  if (location.search.includes('static') || !('IntersectionObserver' in window)) document.documentElement.classList.add('static');
  const io = new IntersectionObserver(entries => {
    for (const e of entries)
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (el.parentElement.classList.contains('stats') ? (i % 4) * 90 : 0) + 'ms';
    io.observe(el);
  });

  // Hero: cycle through desktop moments, and tilt with the pointer
  const layers = $$('.hero-shot .cycle');
  let step = -1;
  setInterval(() => {
    layers.forEach(l => l.classList.remove('on'));
    step = (step + 1) % (layers.length + 1);
    if (step < layers.length) layers[step].classList.add('on');
  }, 3200);

  const hero = $('.hero-shot');
  const frame = $('.hero-shot .frame');
  if (matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
      frame.style.setProperty('--rx', (-y * 4).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', () => { frame.style.setProperty('--ry', '0deg'); frame.style.setProperty('--rx', '0deg'); });
  }

  // Apps
  const apps = {
    mail: {
      title: 'Mail',
      text: 'All your accounts over IMAP or POP, with conversations, drafts, attachments and rich HTML messages. New mail is told even while Mail is closed.',
      points: ['Conversations and flags', 'Attachments shown inline', 'Rich text composer'],
      shots: [['mail_main', 'A rich HTML message'], ['mail_review', 'A message with an attachment']],
    },
    calendar: {
      title: 'Calendar',
      text: 'Day, week, month and year views for all your calendars, in sync over CalDAV, with alerts that fire even while the app is closed.',
      points: ['Colored calendars', 'Event details in a popover', 'Alerts through Taskd'],
      shots: [['calendar_week', 'Week view'], ['calendar_popover', 'Event details'], ['calendar_month', 'Month view']],
    },
    contacts: {
      title: 'Contacts',
      text: 'Everyone you know, in lists and smart lists, in sync with your Internet accounts over CardDAV.',
      points: ['Lists and smart lists', 'Birthdays, addresses, notes', 'My Card'],
      shots: [['contacts_university', 'A rich contact card'], ['contacts_band', 'A list'], ['contacts_birthdays', 'Birthdays Soon smart list']],
    },
    reminders: {
      title: 'Reminders',
      text: 'What you have to do, in lists with icons and colors, with subtasks, flags, tags and alerts even while it\'s closed.',
      points: ['Today, Scheduled, Flagged and All', 'Subtasks, notes and #tags', 'In sync over CalDAV'],
      shots: [['reminders_today', 'Today'], ['reminders_album', 'A list with subtasks']],
    },
    retina: {
      title: 'Retina',
      text: 'An image and PDF viewer and editor in the spirit of Preview: zoom, slideshows, PDF highlights and notes, markup, crop, color adjustments and export.',
      points: ['Pictures and PDFs in one window', 'Markup: shapes, arrows, text and notes', 'Crop, adjust colors and export'],
      shots: [['retina_light', 'Retina showing Torres del Paine'], ['retina_dark', 'Retina in dark mode']],
    },
    settings: {
      title: 'System Settings',
      text: 'Every setting in a searchable sidebar: appearance, wallpapers that follow the time of day, displays, notifications, accessibility and more.',
      points: ['Day and night wallpapers', 'Per-display scaling and oversampling', 'Per-app notification permissions'],
      shots: [['settings_wallpaper', 'Wallpaper'], ['settings_appearance', 'Appearance'], ['settings_displays', 'Displays'], ['settings_notifications', 'Notifications'], ['settings_accessibility', 'Accessibility'], ['settings_sound', 'Sound'], ['settings_accounts', 'Internet Accounts'], ['settings_keyboard', 'Keyboard'], ['settings_trackpad', 'Trackpad'], ['settings_mouse', 'Mouse']],
    },
    levels: {
      title: 'Levels Pro',
      text: 'A digital audio workstation with audio and software instrument tracks, a mixer, Drummer tracks and CLAP plug-ins.',
      points: ['Logic-style Tracks area and Mixer', 'CLAP plug-ins with Kay interfaces', 'Templates to start right away'],
      shots: [['lv_project', 'A full song'], ['lv_mixer', 'Mixer'], ['lv_pianoroll', 'Piano Roll'], ['lv_synth', 'ABSynth']],
    },
  };

  const stage = $('#app-stage');
  const field = n => $(`[data-field="${n}"]`, stage);
  const img = field('img');
  const setShot = (name, alt) => {
    if (img.src.endsWith(name + '.webp')) return;
    img.classList.add('fading');
    const next = new Image();
    next.src = `assets/shots/${name}.webp`;
    next.decode().catch(() => {}).then(() => {
      img.src = next.src; img.alt = alt;
      img.classList.remove('fading');
    });
  };
  const showApp = key => {
    const a = apps[key];
    $$('#apps-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.app === key));
    field('title').textContent = a.title;
    field('text').textContent = a.text;
    field('points').innerHTML = a.points.map(p => `<li>${p}</li>`).join('');
    const thumbs = field('thumbs');
    thumbs.innerHTML = '';
    a.shots.forEach(([name, alt], i) => {
      const b = document.createElement('button');
      b.innerHTML = `<img src="assets/shots/thumbs/${name}.webp" alt="${alt}">`;
      b.title = alt;
      if (!i) b.classList.add('on');
      b.onclick = () => { $$('button', thumbs).forEach(t => t.classList.remove('on')); b.classList.add('on'); setShot(name, alt); };
      thumbs.append(b);
    });
    setShot(a.shots[0][0], a.shots[0][1]);
  };
  $$('#apps-tabs button').forEach(b => b.addEventListener('click', () => showApp(b.dataset.app)));
  showApp('mail');

  // Light / dark comparison
  const compare = $('#compare'), handle = $('.compare-handle', compare);
  const setPos = p => {
    p = Math.max(0, Math.min(100, p));
    compare.style.setProperty('--pos', p + '%');
    handle.setAttribute('aria-valuenow', Math.round(p));
  };
  let dragging = false;
  const fromEvent = e => { const r = compare.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100); };
  compare.addEventListener('pointerdown', e => { dragging = true; compare.setPointerCapture(e.pointerId); fromEvent(e); });
  compare.addEventListener('pointermove', e => dragging && fromEvent(e));
  compare.addEventListener('pointerup', () => dragging = false);
  handle.addEventListener('keydown', e => {
    const now = parseFloat(handle.getAttribute('aria-valuenow'));
    if (e.key === 'ArrowLeft') setPos(now - 5);
    if (e.key === 'ArrowRight') setPos(now + 5);
  });
  // A gentle sweep the first time it's seen, so people know it moves
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    let t0;
    const sweep = t => {
      t0 ??= t;
      const k = Math.min(1, (t - t0) / 1800);
      if (dragging) return;
      setPos(50 + Math.sin(k * Math.PI * 2) * 22);
      if (k < 1) requestAnimationFrame(sweep);
    };
    requestAnimationFrame(sweep);
  }, { threshold: 0.6 }).observe(compare);

  // Lightbox for every screenshot
  const lb = $('#lightbox'), lbImg = $('img', lb);
  const open = src => { lbImg.src = src; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); };
  const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
  document.addEventListener('click', e => {
    const fig = e.target.closest('.shot, .card, .hero-shot .frame');
    if (!fig) return;
    const shown = [...fig.querySelectorAll('img')].reverse().find(i => !i.classList.contains('cycle') || i.classList.contains('on')) || fig.querySelector('img');
    open(shown.currentSrc || shown.src);
  });
  lb.addEventListener('click', close);
  addEventListener('keydown', e => e.key === 'Escape' && close());


  // Install commands per distribution (from PACKAGES.md and BUILD.md)
  const OBS = 'https://download.opensuse.org/repositories/home:/cuarzo';
  const apt = repo => `curl -fsSL ${OBS}/${repo}/Release.key | sudo gpg --dearmor -o /etc/apt/keyrings/cuarzo.gpg
echo 'deb [signed-by=/etc/apt/keyrings/cuarzo.gpg] ${OBS}/${repo}/ /' | sudo tee /etc/apt/sources.list.d/cuarzo.list
sudo apt update
sudo apt install cuarzo-desktop`;
  const install = {
    fedora: ['Install on Fedora 45', `sudo dnf config-manager addrepo --from-repofile=${OBS}/Fedora_45/home:cuarzo.repo
sudo dnf install cuarzo-desktop`],
    debian: ['Install on Debian 13 (trixie)', apt('Debian_13')],
    rpi: ['Install on Raspberry Pi OS 64-bit (trixie), Raspberry Pi 5', apt('Debian_13')],
    ubuntu: ['Install on Ubuntu 26.04', apt('xUbuntu_26.04')],
    arch: ['Install on Arch Linux', `key=$(curl -fsSL ${OBS}/Arch/x86_64/home_cuarzo_Arch.key)
fingerprint=$(gpg --quiet --with-colons --import-options show-only --import --fingerprint <<< "$key" | awk -F: '$1 == "fpr" { print $10 }')
sudo pacman-key --init
sudo pacman-key --add - <<< "$key"
sudo pacman-key --lsign-key "$fingerprint"
printf '\\n[home_cuarzo_Arch]\\nServer = ${OBS}/Arch/$arch\\n' | sudo tee -a /etc/pacman.conf
sudo pacman -Sy cuarzo-desktop`],
    source: ['Build from source', $('#code-text').textContent.trim()],
  };
  const codeText = $('#code-text'), codeTitle = $('#code-title'), codeNote = $('#code-note');
  // One line per command: long ones wrap, indented under a prompt (drawn by CSS, never copied)
  let shownCode = '';
  const setCode = code => {
    shownCode = code;
    codeText.replaceChildren(...code.split('\n').map(line => {
      const l = document.createElement('span');
      l.className = 'cmd';
      l.textContent = line;
      return l;
    }));
  };
  setCode(install.source[1]);
  $$('#distros button').forEach(b => b.addEventListener('click', () => {
    const [title, code] = install[b.dataset.os];
    $$('#distros button').forEach(o => o.setAttribute('aria-selected', o === b));
    codeText.classList.add('fading');
    setTimeout(() => {
      codeTitle.textContent = title;
      setCode(code);
      codeNote.hidden = b.dataset.os === 'source';
      codeText.classList.remove('fading');
    }, 150);
  }));
  codeNote.hidden = true;
  // ?os=fedora (debian, ubuntu, rpi, arch) opens on that distribution's commands
  const os = new URLSearchParams(location.search).get('os');
  if (os && install[os]) $(`#distros [data-os="${os}"]`).click();

  // Copy the commands shown
  $('#copy').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(shownCode); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Select and copy'; }
    setTimeout(() => e.target.textContent = 'Copy', 1600);
  });
})();
