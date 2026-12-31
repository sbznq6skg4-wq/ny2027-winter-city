const audio = new Audio('/assets/music.mp3');
audio.loop = true;

document.getElementById('play-music').onclick = () => {
  audio.paused ? audio.play() : audio.pause();
};

document.getElementById('volume').oninput = e => audio.volume = e.target.value;

document.getElementById('start-game').onclick = () => {
  document.getElementById('landing').style.display = 'none';
  document.getElementById('game').style.display = 'block';
  startWorld();
};

document.getElementById('snow-toggle').onclick = () => {
  if (window.world) {
    const on = snowParticles ? !snowParticles.visible : true;
    window.world.setSnow(on);
  }
};

document.getElementById('wish-btn').onclick = () => {
  document.getElementById('wish-modal').style.display = 'flex';
};

document.getElementById('send-wish').onclick = () => {
  const text = document.getElementById('wish-text').value.trim();
  if (text && window.socket) window.socket.emit('wish', text);
  document.getElementById('wish-modal').style.display = 'none';
};

document.querySelectorAll('.close-modal').forEach(b => {
  b.onclick = () => b.closest('.modal').style.display = 'none';
});
