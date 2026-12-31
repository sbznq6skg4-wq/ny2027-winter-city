// UI: landing, music, snow, modals, dialogs
const landing = document.getElementById('landing');
const gameDiv = document.getElementById('game');
const videos = [document.getElementById('v1'), document.getElementById('v2')];
let currentVideo = 0;
let snowOn = true;
let musicPlaying = false;
const audio = new Audio('/assets/music.mp3');
audio.loop = true;
audio.volume = 0.5;

// Video carousel (user must place greeting1.mp4 / greeting2.mp4 in assets/videos/)
function setupVideos() {
  videos[0].src = '/assets/videos/greeting1.mp4';
  videos[1].src = '/assets/videos/greeting2.mp4';
  videos.forEach(v => { v.muted = true; v.play().catch(() => {}); });
  setInterval(() => {
    videos[currentVideo].style.display = 'none';
    currentVideo = (currentVideo + 1) % 2;
    videos[currentVideo].style.display = 'block';
    videos[currentVideo].play().catch(() => {});
  }, 8000);
}
setupVideos();

document.getElementById('mute-videos').onclick = () => {
  videos.forEach(v => v.muted = !v.muted);
  document.getElementById('mute-videos').textContent = videos[0].muted ? '🔇' : '🔊';
};

// Music
document.getElementById('play-music').onclick = () => {
  if (musicPlaying) { audio.pause(); musicPlaying = false; }
  else { audio.play().catch(() => {}); musicPlaying = true; }
  document.getElementById('play-music').textContent = musicPlaying ? '⏸' : '▶';
};
document.getElementById('volume').oninput = (e) => { audio.volume = e.target.value; };

// Snow toggle (visual only; world stays snowy)
document.getElementById('snow-toggle').onclick = () => {
  snowOn = !snowOn;
  document.getElementById('snow-toggle').textContent = snowOn ? '❄️ Qor: ON' : '❄️ Qor: OFF';
  if (window.world) window.world.setSnow(snowOn);
};

// Start game
document.getElementById('start-game').onclick = () => {
  landing.style.display = 'none';
  gameDiv.style.display = 'block';
  if (window.startWorld) window.startWorld();
};

document.getElementById('back-to-landing').onclick = () => {
  gameDiv.style.display = 'none';
  landing.style.display = 'flex';
};

// Wish modal
document.getElementById('wish-btn').onclick = () => {
  document.getElementById('wish-modal').style.display = 'flex';
};
document.getElementById('send-wish').onclick = () => {
  const text = document.getElementById('wish-text').value.trim();
  if (text && window.socket) window.socket.emit('wish', text);
  document.getElementById('wish-modal').style.display = 'none';
  document.getElementById('wish-text').value = '';
};

// Dialog buttons (pre-recorded audio in assets/audio/)
document.querySelectorAll('#dialog-buttons button').forEach(btn => {
  btn.onclick = () => {
    const key = btn.dataset.dialog;
    const sounds = { salom: 'hello.mp3', ny: 'ny2027.mp3', lessons: 'lessons.mp3' };
    const a = new Audio('/assets/audio/' + (sounds[key] || 'cold.mp3'));
    a.play().catch(() => {});
    // Also show text
    alert(key === 'salom' ? 'Salom! Yangi yilingiz bilan!' : key === 'ny' ? 'Yangi yil 2027 muborak!' : 'Darslar qiziqarli bo‘ladi!');
  };
});

// Inventory
document.querySelectorAll('#inventory button').forEach(btn => {
  btn.onclick = () => {
    const item = btn.dataset.item;
    if (window.world) window.world.useItem(item);
  };
});

// Close modals
document.querySelectorAll('.close-modal').forEach(b => b.onclick = () => {
  b.closest('.modal').style.display = 'none';
});

// Prompt history & comment (simple local)
document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') document.getElementById('prompt-history').style.display = 'flex';
  if (e.key === 'c' || e.key === 'C') document.getElementById('comment-modal').style.display = 'flex';
});
document.getElementById('save-comment').onclick = () => {
  const t = document.getElementById('comment-text').value;
  localStorage.setItem('ny2027-comment', t);
  document.getElementById('comment-modal').style.display = 'none';
};
