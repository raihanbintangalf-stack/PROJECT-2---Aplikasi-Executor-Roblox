// ==================== KONFIGURASI PIN ====================
const CORRECT_PIN = '1402';
let currentPin = '';

// ==================== ELEMEN DOM ====================
const lockScreen = document.getElementById('lock-screen');
const mainContent = document.getElementById('main-content');
const pinDots = document.querySelectorAll('.pin-dot');
const lockError = document.getElementById('lock-error');
const bgMusic = document.getElementById('bg-music');
const vinyl = document.getElementById('vinyl');
const btnPlayPause = document.getElementById('btn-play-pause');
const polaroidCards = document.querySelectorAll('[data-flippable]');

let isPlaying = false;

// ==================== INPUT PIN ====================
document.querySelectorAll('.key').forEach((key) => {
  key.addEventListener('click', () => {
    const digit = key.dataset.digit;
    const action = key.dataset.action;

    if (action === 'backspace') {
      currentPin = currentPin.slice(0, -1);
    } else if (action === 'submit') {
      checkPin();
      return;
    } else if (digit && currentPin.length < 4) {
      currentPin += digit;
    }

    updatePinDisplay();
  });
});

function updatePinDisplay() {
  pinDots.forEach((dot, index) => {
    if (index < currentPin.length) {
      dot.classList.add('filled');
    } else {
      dot.classList.remove('filled');
    }
  });
}

// ==================== VALIDASI PIN ====================
function checkPin() {
  if (currentPin === CORRECT_PIN) {
    unlock();
  } else {
    wrongPin();
  }
}

function wrongPin() {
  lockScreen.classList.add('shake');
  lockError.style.display = 'block';

  setTimeout(() => {
    lockScreen.classList.remove('shake');
  }, 500);

  setTimeout(() => {
    currentPin = '';
    updatePinDisplay();
    lockError.style.display = 'none';
  }, 800);
}

function unlock() {
  // Fade-out layar kunci
  lockScreen.style.opacity = '0';
  lockScreen.style.pointerEvents = 'none';

  setTimeout(() => {
    lockScreen.style.display = 'none';
    mainContent.style.display = 'block';

    // Fade-in konten utama
    requestAnimationFrame(() => {
      mainContent.style.opacity = '0';
      mainContent.style.transition = 'opacity 0.8s ease';
      setTimeout(() => {
        mainContent.style.opacity = '1';
      }, 50);
    });

    // Putar musik otomatis
    playMusic();
  }, 600);
}

// ==================== KONTROL MUSIK ====================
function playMusic() {
  const playPromise = bgMusic.play();

  if (playPromise !== undefined) {
    playPromise.catch((error) => {
      console.log('Audio tidak dapat diputar otomatis:', error);
      isPlaying = false;
      updatePlayButton();
    });
  }

  isPlaying = true;
  vinyl.classList.add('spinning');
  updatePlayButton();
}

function toggleMusic() {
  if (isPlaying && !bgMusic.paused) {
    bgMusic.pause();
    isPlaying = false;
    vinyl.classList.remove('spinning');
  } else {
    bgMusic.play().catch((error) => {
      console.log('Audio gagal diputar:', error);
    });
    isPlaying = true;
    vinyl.classList.add('spinning');
  }
  updatePlayButton();
}

function updatePlayButton() {
  if (isPlaying && !bgMusic.paused) {
    btnPlayPause.classList.add('playing');
  } else {
    btnPlayPause.classList.remove('playing');
  }
}

btnPlayPause.addEventListener('click', toggleMusic);

// Vinyl juga bisa diklik untuk toggle
vinyl.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleMusic();
});

bgMusic.addEventListener('ended', () => {
  isPlaying = false;
  vinyl.classList.remove('spinning');
  updatePlayButton();
});

// ==================== POLAROID FLIP ====================
polaroidCards.forEach((card) => {
  card.addEventListener('click', () => {
    card.classList.toggle('flipped');
  });
});

// Inisialisasi tampilan PIN
updatePinDisplay();