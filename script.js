const PRODUCTION_ORIGIN = 'https://yourdomain.com';

const CASSETTE_SLUGS = {
  cream: '#e8e4df',
  blush: '#d4a5a5',
  brown: '#8b7355',
  grey: '#6b7280',
};

function slugToCassette(slug) {
  return CASSETTE_SLUGS[slug] || CASSETTE_SLUGS.cream;
}

function getGlowStyle(cassetteSlug) {
  const hex = slugToCassette(cassetteSlug);
  return `color-mix(in srgb, ${hex} 40%, transparent)`;
}

function extractTrackId(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const patterns = [
    /spotify\.com\/track\/([a-zA-Z0-9]+)/,
    /spotify:track:([a-zA-Z0-9]+)/,
    /link\.spotify\.com\/[^/]+\/[^/]+\/([a-zA-Z0-9]+)/,
    /^([a-zA-Z0-9]{22})$/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m) return m[1];
  }
  return null;
}

function getParams() {
  const p = new URLSearchParams(window.location.search);
  let message = p.get('msg') || p.get('message') || '';
  try {
    message = decodeURIComponent(message);
  } catch (_) {
    message = '';
  }
  return {
    song: p.get('song') || '',
    cassette: p.get('cassette') || 'cream',
    message: message.trim(),
  };
}

function buildShareUrl(song, cassetteSlug, message) {
  const isLocal = !window.location.origin || window.location.origin === 'null' || window.location.origin.startsWith('file');
  const origin = (window.location.origin.startsWith('http') && window.location.origin !== 'null') ? window.location.origin : PRODUCTION_ORIGIN;
  const path = isLocal ? '/' : ((window.location.pathname || '/').replace(/\?.*$/, '') || '/');
  const url = new URL(path, origin);
  url.searchParams.set('song', song);
  url.searchParams.set('cassette', cassetteSlug);
  if (message?.trim()) url.searchParams.set('msg', encodeURIComponent(message.trim()));
  return url.toString();
}

function buildCurrentUrl(song, cassetteSlug, message) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('song', song || '');
    url.searchParams.set('cassette', cassetteSlug);
    if (message?.trim()) url.searchParams.set('msg', encodeURIComponent(message.trim()));
    else { url.searchParams.delete('msg'); url.searchParams.delete('message'); }
    return url.toString();
  } catch (_) {
    const p = new URLSearchParams();
    p.set('song', song || ''); p.set('cassette', cassetteSlug);
    if (message?.trim()) p.set('msg', encodeURIComponent(message.trim()));
    return '?' + p.toString();
  }
}

function setReelsPlaying(playing) {
  document.querySelectorAll('.reel-spinner').forEach((r) => r.classList.toggle('playing', playing));
}

function createCassetteSvg(params) {
  const { cassette } = params;
  return `
    <div class="cassette-shell cassette-retro" style="--cassette-color:${slugToCassette(cassette)}">
      <div class="cassette-screw tl"></div>
      <div class="cassette-screw tr"></div>
      <div class="cassette-screw bl"></div>
      <div class="cassette-screw br"></div>
      <div class="cassette-header">
        <span class="cassette-a-side">A SIDE</span>
        <span class="cassette-stereo">STEREO</span>
      </div>
      <div class="cassette-window-area">
        <div class="cassette-tape-path"></div>
        <div class="reel-slot left">
          <div class="reel-tape-visible"></div>
          <div class="reel-spinner">
            <div class="reel-spokes"></div>
            <div class="reel-hub"></div>
          </div>
        </div>
        <div class="cassette-counter">Play</div>
        <div class="reel-slot right">
          <div class="reel-tape-visible"></div>
          <div class="reel-spinner">
            <div class="reel-spokes"></div>
            <div class="reel-hub"></div>
          </div>
        </div>
      </div>
      <div class="cassette-specular"></div>
      <div class="cassette-ridge cassette-ridge-t"></div>
      <div class="cassette-ridge cassette-ridge-b"></div>
    </div>
  `;
}

function showCreateView(params) {
  document.getElementById('creator').classList.remove('hidden');
  document.getElementById('tapeView').classList.remove('visible');
  prefillForm(params);
}

function prefillForm(params) {
  const spotify = document.getElementById('spotify');
  const message = document.getElementById('message');
  const cassette = document.getElementById('cassette');
  if (spotify && params.song) spotify.value = `https://open.spotify.com/track/${params.song}`;
  if (message) message.value = params.message || '';
  if (cassette) cassette.value = params.cassette || 'cream';
  document.getElementById('charCount').textContent = (params.message || '').length;
  updateCassetteSwatches(params.cassette || 'cream');
}

function updateCassetteSwatches(activeSlug) {
  document.querySelectorAll('.color-swatch').forEach(btn => btn.classList.toggle('active', btn.dataset.cassette === activeSlug));
}

async function revealText(el, text, ms = 30) {
  el.textContent = '';
  el.classList.add('revealing');
  for (let i = 0; i < text.length; i++) {
    el.textContent += text[i];
    await new Promise(r => setTimeout(r, ms));
  }
  el.classList.remove('revealing');
}

function showTapeView(params) {
  document.getElementById('creator').classList.add('hidden');
  document.getElementById('tapeView').classList.add('visible');

  const shareUrl = buildShareUrl(params.song, params.cassette, params.message);
  document.getElementById('shareUrl').value = shareUrl;

  const loveNoteText = document.getElementById('loveNoteText');
  const messageLabelWrap = document.getElementById('messageLabelWrap');
  if (params.message) {
    messageLabelWrap.style.display = 'block';
    const text = `"${params.message}"`;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) loveNoteText.textContent = text;
    else { loveNoteText.innerHTML = ''; revealText(loveNoteText, text, 25); }
  } else messageLabelWrap.style.display = 'none';

  const cassetteImg = document.getElementById('cassetteImg');
  const cassetteSvg = document.getElementById('cassetteSvg');
  cassetteSvg.innerHTML = createCassetteSvg(params);
  const useSvg = !cassetteImg?.naturalWidth;
  cassetteImg.style.display = useSvg ? 'none' : 'block';
  cassetteSvg.style.display = useSvg ? 'block' : 'none';

  const glow = document.getElementById('cassetteGlow');
  if (glow) glow.style.setProperty('--cassette-glow', getGlowStyle(params.cassette));
  const saveSpotify = document.getElementById('saveSpotify');
  if (saveSpotify) saveSpotify.href = `https://open.spotify.com/track/${params.song}`;
}

window._spotifyQueue = window._spotifyQueue || [];
window.onSpotifyIframeApiReady = (IFrameAPI) => {
  window.Spotify = { IFrameAPI };
  window._spotifyQueue.forEach((fn) => fn(IFrameAPI));
  window._spotifyQueue = [];
};

let _spotifyController = null;

function stopPlayback() {
  if (_spotifyController) { try { _spotifyController.pause(); } catch (_) {} _spotifyController = null; }
  const container = document.getElementById('spotifyEmbed');
  if (container) { const iframe = container.querySelector('iframe'); if (iframe) iframe.src = 'about:blank'; else container.innerHTML = ''; }
  setReelsPlaying(false);
}

function toggleCassettePlayback() {
  if (!_spotifyController) return;
  const playing = document.querySelector('.reel-spinner.playing');
  if (playing) { _spotifyController.pause(); setReelsPlaying(false); }
  else { _spotifyController.resume(); setReelsPlaying(true); }
}

function initSpotifyEmbed(trackId) {
  const container = document.getElementById('spotifyEmbed');
  if (!container) return;

  const run = (IFrameAPI) => {
    IFrameAPI.createController(container, { uri: `spotify:track:${trackId}`, width: '100%', height: 80 }, (ctrl) => {
      _spotifyController = ctrl;
      ctrl.addListener('ready', () => setReelsPlaying(false));
      ctrl.addListener('playback_update', e => setReelsPlaying(!e.data.isPaused));
    });
  };
  window.Spotify?.IFrameAPI ? run(window.Spotify.IFrameAPI) : window._spotifyQueue.push(run);
}

function createHearts() {
  const container = document.getElementById('heartsBg');
  if (!container) return;
  const hearts = ['♥', '♡', '💕', '❤'];
  container.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    const el = document.createElement('span');
    el.className = 'heart';
    el.textContent = hearts[i % hearts.length];
    container.appendChild(el);
  }
}

function copyToClipboard() {
  const input = document.getElementById('shareUrl');
  const tooltip = document.getElementById('copyTooltip');
  const btn = document.getElementById('copyBtn');
  const url = input.value;

  const isLocal = window.location.protocol === 'file:' || window.location.origin === 'null';
  if (isLocal) {
    tooltip.textContent = 'Using placeholder origin — replace with your deployed URL before sharing.';
    tooltip.classList.add('visible', 'warning');
    setTimeout(() => tooltip.classList.remove('visible', 'warning'), 4000);
  }

  navigator.clipboard.writeText(url).then(() => {
    tooltip.textContent = 'Copied!';
    tooltip.classList.remove('warning');
    tooltip.classList.add('visible');
    btn.textContent = 'Copied!';
    setTimeout(() => {
      tooltip.classList.remove('visible');
      btn.textContent = 'Share';
    }, 1500);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const params = getParams();

  document.getElementById('message').addEventListener('input', (e) => {
    document.getElementById('charCount').textContent = e.target.value.length;
  });

  document.querySelectorAll('.color-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slug = btn.dataset.cassette;
      document.getElementById('cassette').value = slug;
      updateCassetteSwatches(slug);
    });
  });

  document.getElementById('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const trackId = extractTrackId(document.getElementById('spotify').value);
    if (!trackId) { alert('Please enter a valid Spotify track link.'); return; }
    const cassetteSlug = document.getElementById('cassette').value;
    const message = document.getElementById('message').value.trim().slice(0, 120);
    const newParams = { song: trackId, cassette: cassetteSlug, message };
    window.history.pushState({}, '', buildCurrentUrl(trackId, cassetteSlug, message));
    showTapeView(newParams);
    initSpotifyEmbed(trackId);
  });

  document.getElementById('backLink').addEventListener('click', (e) => {
    e.preventDefault();
    stopPlayback();
    const url = new URL(window.location.href);
    url.searchParams.delete('song');
    window.history.pushState({}, '', url.toString());
    showCreateView(getParams());
  });

  window.addEventListener('popstate', () => {
    stopPlayback();
    const p = getParams();
    if (p.song) {
      showTapeView(p);
      initSpotifyEmbed(p.song);
    } else {
      showCreateView(p);
    }
  });

  document.getElementById('editLink').addEventListener('click', (e) => {
    e.preventDefault();
    const p = getParams();
    showCreateView(p);
    document.getElementById('message').focus();
  });

  document.getElementById('copyBtn').addEventListener('click', copyToClipboard);

  const cassetteWrapper = document.querySelector('.cassette-wrapper');
  cassetteWrapper?.addEventListener('click', () => { if (getParams().song) toggleCassettePlayback(); });
  cassetteWrapper?.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && getParams().song) { e.preventDefault(); toggleCassettePlayback(); }
  });

  createHearts();

  if (params.song) {
    showTapeView(params);
    initSpotifyEmbed(params.song);
  } else {
    prefillForm(params);
  }
});
