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
  // Putar musik segera setelah PIN benar (konteks klik pengguna)
  playMusic();

  // Fade-out layar kunci
  lockScreen.style.opacity = '0';
  lockScreen.style.pointerEvents = 'none';

  setTimeout(() => {
    lockScreen.style.display = 'none';
    mainContent.style.display = 'block';
    // Quiz ditampilkan setelah klik tombol "Lanjut ke kuis"

    // Fade-in konten utama
    requestAnimationFrame(() => {
      mainContent.style.opacity = '0';
      mainContent.style.transition = 'opacity 0.8s ease';
      setTimeout(() => {
        mainContent.style.opacity = '1';
      }, 50);
    });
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
// ==================== BABAK 3: MEMORY QUEST ====================
const quizData = [
  {
    question: "Apa warna kesukuan kita?",
    options: ["Merah", "Krem & Terakota", "Biru Neon", "Hijau Muda"],
    correct: 1,
    feedbackCorrect: "Benar! Itu warna scrapbook kita untuk Clara 🤍",
    feedbackWrong: "Salah! Coba lagi ya, ingat warna krimnya~"
  },
  {
    question: "Kapan pertama kali kita bertemu?",
    options: ["14.02.2024", "05.05.2024", "12.08.2024", "14.02.2025"],
    correct: 0,
    feedbackCorrect: "Tepat! Hari pertama kita dengan Clara tak terlupakan",
    feedbackWrong: "Masih salah. Ingat kembali hari pertama kita ya, Adek~"
  },
  {
    question: "Apa minuman kesukaan kita saat malam minggu?",
    options: ["Kopi", "Teh", "Cokelat Panas", "Jus Jeruk"],
    correct: 2,
    feedbackCorrect: "Bener banget! Cokelat panas dan film dengan Clara 🍫",
    feedbackWrong: "Ups, salah. Ini minuman hangat yang kita nikmati bareng~"
  },
  {
    question: "Apa hadiah yang aku berikan hari ini?",
    options: ["Bunga", "Sekatrik", "Scrapbook Digital ini", "Sepatu"],
    correct: 2,
    feedbackCorrect: "Benar! Semua ini untukmu, Clara ❤",
    feedbackWrong: "Salah! Coba lihat di layar ini ya~"
  }
];

let currentQuestion = 0;

const qCurrent = document.getElementById('q-current');
const qTotal = document.getElementById('q-total');
const progressFill = document.getElementById('progress-fill');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const quizFeedback = document.getElementById('quiz-feedback');
const quizCard = document.getElementById('quiz-card');
const quizComplete = document.getElementById('quiz-complete');
const btnScrollNext = document.getElementById('btn-scroll-next');

qTotal.textContent = quizData.length;

function loadQuestion() {
  const q = quizData[currentQuestion];
  qCurrent.textContent = currentQuestion + 1;
  progressFill.style.width = ((currentQuestion) / quizData.length * 100) + '%';
  questionText.textContent = q.question;
  optionsContainer.innerHTML = '';
  quizFeedback.style.display = 'none';
  quizFeedback.className = 'quiz-feedback';

  q.options.forEach((opt, index) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt;
    btn.dataset.index = index;
    btn.addEventListener('click', () => handleAnswer(index, btn));
    optionsContainer.appendChild(btn);
  });
}

function handleAnswer(selectedIndex, btn) {
  const q = quizData[currentQuestion];
  const buttons = optionsContainer.querySelectorAll('.option-btn');

  buttons.forEach(b => b.classList.add('disabled'));

  if (selectedIndex === q.correct) {
    btn.classList.add('correct');
    quizFeedback.textContent = q.feedbackCorrect;
    quizFeedback.className = 'quiz-feedback show';
    setTimeout(() => {
      currentQuestion++;
      if (currentQuestion < quizData.length) {
        loadQuestion();
      } else {
        completeQuiz();
      }
    }, 1200);
  } else {
    btn.classList.add('wrong');
    quizFeedback.textContent = q.feedbackWrong;
    quizFeedback.className = 'quiz-feedback show';
    btn.classList.add('shake');
    setTimeout(() => {
      btn.classList.remove('shake', 'wrong');
      buttons.forEach(b => b.classList.remove('disabled'));
    }, 800);
  }
}

function completeQuiz() {
  quizCard.style.display = 'none';
  quizComplete.style.display = 'block';
  progressFill.style.width = '100%';

  const confetti = document.getElementById('confetti');
  const colors = ['#D97757', '#EAB308'];
  for (let i = 0; i < 30; i++) {
    const piece = document.createElement('div');
    piece.style.position = 'absolute';
    piece.style.width = '8px';
    piece.style.height = '8px';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.left = Math.random() * 100 + '%';
    piece.style.top = Math.random() * 100 + '%';
    piece.style.borderRadius = '50%';
    piece.style.animation = `confettiFall ${Math.random() * 2 + 1}s ease-out`;
    confetti.appendChild(piece);
  }

  btnScrollNext.addEventListener('click', () => {
    document.getElementById('babak4-envelope').style.display = 'block';
    document.getElementById('babak4-envelope').scrollIntoView({ behavior: 'smooth' });
  });
}
// ==================== BABAK 4: AMPLOP & VOUCHER ====================
const envelope = document.getElementById('envelope');
const envelopeBack = document.getElementById('envelope-back');
const letterContent = document.getElementById('letter-content');
const envelopeHint = document.querySelector('.envelope-hint');

const loveLetter = `Hari ini adalah hari spesial untuk kita, Clara.

Terima kasih telah ada dalam hidupku, telah menjadi penyemangatku setiap hari, dan telah membuat setiap momen menjadi lebih berwarna.

Aku harap scrapbook digital kecil ini bisa mengingatkanmu pada semua kenangan indah yang telah kita kumpulkan bersama.

Selamat ulang tahun, Adek. Semoga tahun ini penuh dengan kebahagiaan, kehangatan, dan cinta yang tak ada habisnya.

Selalu untukmu,
Aku ❤`;

let isEnvelopeOpened = false;

envelope.addEventListener('click', () => {
  if (isEnvelopeOpened) return;
  isEnvelopeOpened = true;

  envelope.classList.add('opening');
  envelopeHint.style.display = 'none';

  setTimeout(() => {
    envelopeBack.style.display = 'flex';
    typeWriter(letterContent, loveLetter, 35);
  }, 800);
});

function typeWriter(element, text, speed) {
  let i = 0;
  element.textContent = '';
  element.style.display = 'block';

  function type() {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
      element.parentElement.scrollTop = element.parentElement.scrollHeight;
      setTimeout(type, speed);
    }
  }
  type();
}

// Vouchers
const vouchers = [
  { code: "LOVE1402", title: "Dinner Romantis", desc: "Makan malam tanggal malam bersama Clara di restoran favorit kita", expiry: "Berlaku s/d 14.02.2026" },
  { code: "HUGS2025", title: "Pelukan Bebas", desc: "Satu pelukan hangat untuk Adek kapan saja yang dia inginkan", expiry: "Berlaku s/d 14.08.2025" },
  { code: "CINE2025", title: "Nonton Bareng", desc: "Tiket nonton bioskop dengan cemilan lengkap untuk Clara", expiry: "Berlaku s/d 31.12.2025" }
];

const vouchersEl = document.getElementById('vouchers');

vouchers.forEach((v) => {
  const card = document.createElement('div');
  card.className = 'voucher-card';
  card.innerHTML = `
    <div class="voucher-card-content">
      <span class="voucher-code">${v.code}</span>
      <h3 class="voucher-title-text">${v.title}</h3>
      <p class="voucher-desc">${v.desc}</p>
      <span class="voucher-expiry">${v.expiry}</span>
      <button class="btn-claim">Klaim Voucher</button>
    </div>
  `;
  vouchersEl.appendChild(card);
});

vouchersEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-claim');
  if (!btn) return;

  const card = btn.closest('.voucher-card');
  if (card.classList.contains('claimed')) return;

  card.classList.add('claimed');
  btn.classList.add('claimed');
  btn.textContent = 'DIKLAIM ✓';

  const content = card.querySelector('.voucher-card-content');
  const stamp = document.createElement('span');
  stamp.className = 'claim-stamp';
  stamp.textContent = '✓ DIKLAIM';
  content.appendChild(stamp);

  const msg = document.createElement('p');
  msg.className = 'claim-message';
  msg.textContent = 'Screenshot tiket ini dan kirim ke aku buat ditukerin!';
  content.appendChild(msg);
});

// Tombol "Lanjut ke kuis" — tampilkan section quiz
const btnLanjutKuis = document.getElementById('btn-lanjut-kuis');
const babakQuiz = document.getElementById('babak3-quiz');

btnLanjutKuis.addEventListener('click', () => {
  babakQuiz.style.display = 'block';
  babakQuiz.scrollIntoView({ behavior: 'smooth' });
  loadQuestion();
});

// ==================== PRANK GATE / FAKE ERROR SCREEN ====================
const prankGate = document.getElementById('prank-gate');
const prankStageError = document.getElementById('prank-stage-error');
const prankStageVerify = document.getElementById('prank-stage-verify');
const btnOk = document.getElementById('btn-ok');
const btnVerify = document.getElementById('btn-verify');
const verifyInput = document.getElementById('verify-input');
const verifyMsg = document.getElementById('verify-msg');

const CORRECT_NAME = 'raihan bintang al fathan';

// Sembunyikan lock screen dan main content saat pertama kali dimuat
document.getElementById('lock-screen').style.display = 'none';
document.getElementById('main-content').style.display = 'none';

// Suara "TETOT" menggunakan Web Audio API (tanpa file eksternal)
function playTetotSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const ctx = new AudioContext();
  const now = ctx.currentTime;

  // Nada rendah ganda (sawtooth-like buzzer)
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(150, now);
  osc1.frequency.exponentialRampToValueAtTime(100, now + 0.15);

  osc2.type = 'square';
  osc2.frequency.setValueAtTime(120, now);
  osc2.frequency.exponentialRampToValueAtTime(80, now + 0.15);

  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + 0.3);
  osc2.stop(now + 0.3);
}

// Tahap 1: Klik OK -> pindah ke verifikasi
btnOk.addEventListener('click', () => {
  prankStageError.classList.add('hidden');
  setTimeout(() => {
    prankStageError.style.display = 'none';
    prankStageVerify.style.display = 'block';
    requestAnimationFrame(() => {
      prankStageVerify.classList.remove('hidden');
      verifyInput.focus();
    });
  }, 400);
});

// Tahap 2: Klik Verifikasi / Masuk
btnVerify.addEventListener('click', () => {
  const jawaban = verifyInput.value.trim().toLowerCase();

  if (jawaban === CORRECT_NAME) {
    // Benar
    verifyMsg.textContent = 'Akses Diterima!';
    verifyMsg.className = 'verify-msg success';
    verifyMsg.style.display = 'block';
    verifyInput.classList.remove('shake');

    setTimeout(() => {
      prankStageVerify.classList.add('hidden');
      setTimeout(() => {
        prankGate.style.opacity = '0';
        prankGate.style.pointerEvents = 'none';
        setTimeout(() => {
          prankGate.style.display = 'none';
          document.getElementById('lock-screen').style.display = 'flex';
          document.getElementById('main-content').style.display = 'block';
          requestAnimationFrame(() => {
            document.getElementById('lock-screen').style.opacity = '1';
            document.getElementById('main-content').style.opacity = '1';
            document.getElementById('main-content').style.transition = 'opacity 0.8s ease';
          });
        }, 400);
      }, 400);
    }, 800);
  } else {
    // Salah
    playTetotSound();
    verifyInput.classList.add('shake');
    verifyMsg.textContent = 'TETOT! Nama Clara Febiana lupa?! Coba lagi!';
    verifyMsg.className = 'verify-msg error';
    verifyMsg.style.display = 'block';

    setTimeout(() => {
      verifyInput.classList.remove('shake');
    }, 500);
  }
});

// Enter key di input juga memicu verifikasi
verifyInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    btnVerify.click();
  }
});