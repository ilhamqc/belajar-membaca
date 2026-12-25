// ============================================
// DATA & VARIABEL GLOBAL
// ============================================
const consonants = 'BCDFGHJKLMNPRSTVWXYZ'.split('');
const vowels = 'AIUEO'.split('');

let selectedConsonants = new Set();
let selectedVowels = new Set();
let generatedSyllables = [];
let currentWordList = [];
let idVoice = null;
let isSpeakingAll = false;
let currentMode = 'practice'; // 'practice' atau 'learn'

// ============================================
// TEXT-TO-SPEECH (SUARA)
// ============================================

// Load suara bahasa Indonesia
function loadVoices() {
  const voices = speechSynthesis.getVoices();
  idVoice = voices.find(v => v.lang === 'id-ID') 
         || voices.find(v => v.lang.startsWith('id'))
         || voices[0];
}
speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();

// Fungsi bicara anime-style
function speak(text, isWord = false) {
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'id-ID';
  utter.pitch = isWord ? 1.6 : 1.8;
  utter.rate = isWord ? 0.95 : 1.0;
  utter.volume = 1.0;
  if (idVoice) utter.voice = idVoice;
  speechSynthesis.speak(utter);
  return utter;
}

// Fungsi bicara bertahap untuk mode belajar
function speakStepByStep(consonant, vowel, syllable, card) {
  speechSynthesis.cancel();
  card.classList.add('speaking');
  
  // Step 1: Sebut konsonan
  const utter1 = new SpeechSynthesisUtterance(consonant);
  utter1.lang = 'id-ID';
  utter1.pitch = 1.8;
  utter1.rate = 0.9;
  if (idVoice) utter1.voice = idVoice;
  
  utter1.onend = () => {
    // Step 2: Sebut vokal (jeda 500ms)
    setTimeout(() => {
      const utter2 = new SpeechSynthesisUtterance(vowel);
      utter2.lang = 'id-ID';
      utter2.pitch = 1.8;
      utter2.rate = 0.9;
      if (idVoice) utter2.voice = idVoice;
      
      utter2.onend = () => {
        // Step 3: Gabung jadi suku kata (jeda 500ms)
        setTimeout(() => {
          // Tampilkan hasil merge
          const merged = card.querySelector('.merged-syllable');
          const plus = card.querySelector('.plus-sign');
          const equals = card.querySelector('.equals-sign');
          const consLetter = card.querySelector('.consonant-letter');
          const vowLetter = card.querySelector('.vowel-letter');
          
          if (merged && plus && equals) {
            merged.classList.add('show');
            plus.style.opacity = '0';
            equals.style.opacity = '0';
            consLetter.style.fontSize = '1.5rem';
            vowLetter.style.fontSize = '1.5rem';
          }
          
          const utter3 = new SpeechSynthesisUtterance(syllable);
          utter3.lang = 'id-ID';
          utter3.pitch = 1.6;
          utter3.rate = 0.95;
          if (idVoice) utter3.voice = idVoice;
          
          utter3.onend = () => {
            setTimeout(() => {
              card.classList.remove('speaking');
              // Reset visual
              if (merged) merged.classList.remove('show');
              if (plus) plus.style.opacity = '1';
              if (equals) equals.style.opacity = '1';
              if (consLetter) consLetter.style.fontSize = '2.5rem';
              if (vowLetter) vowLetter.style.fontSize = '2.5rem';
            }, 1000);
          };
          
          speechSynthesis.speak(utter3);
        }, 500);
      };
      
      speechSynthesis.speak(utter2);
    }, 500);
  };
  
  speechSynthesis.speak(utter1);
}

// ============================================
// RENDER GRID HURUF
// ============================================

// Render grid konsonan
function renderConsonants() {
  const grid = document.getElementById('consonantGrid');
  grid.innerHTML = '';
  consonants.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'letter-btn';
    btn.textContent = c;
    btn.onclick = () => toggleLetter(c, btn, 'consonant');
    grid.appendChild(btn);
  });
}

// Render grid vokal
function renderVowels() {
  const grid = document.getElementById('vowelGrid');
  grid.innerHTML = '';
  vowels.forEach(v => {
    const btn = document.createElement('button');
    btn.className = 'letter-btn';
    btn.textContent = v;
    btn.onclick = () => toggleLetter(v, btn, 'vowel');
    grid.appendChild(btn);
  });
}

// Toggle huruf (pilih/batal pilih)
function toggleLetter(letter, btn, type) {
  const set = type === 'consonant' ? selectedConsonants : selectedVowels;
  if (set.has(letter)) {
    set.delete(letter);
    btn.classList.remove('selected');
  } else {
    set.add(letter);
    btn.classList.add('selected');
  }
}

// ============================================
// GENERATE SUKU KATA
// ============================================

function generateSyllables() {
  if (selectedConsonants.size === 0 || selectedVowels.size === 0) {
    alert('Pilih minimal 1 konsonan dan 1 vokal!');
    return;
  }

  generatedSyllables = [];
  selectedConsonants.forEach(c => {
    selectedVowels.forEach(v => {
      generatedSyllables.push({
        consonant: c.toLowerCase(),
        vowel: v.toLowerCase(),
        syllable: c.toLowerCase() + v.toLowerCase()
      });
    });
  });

  renderSyllables();
  document.getElementById('shuffleBtn').disabled = false;
  
  // Auto generate batch pertama (hanya di mode latihan)
  if (currentMode === 'practice') {
    generateWordBatch();
  }
}

// Render suku kata sesuai mode
function renderSyllables() {
  const container = document.getElementById('syllableContainer');
  const title = document.getElementById('syllableTitle');
  
  if (currentMode === 'practice') {
    title.textContent = 'Suku Kata';
    container.innerHTML = '<div class="syllable-grid" id="syllableGrid"></div>';
    const grid = document.getElementById('syllableGrid');

    generatedSyllables.forEach(item => {
      const card = document.createElement('button');
      card.className = 'syllable-card';
      card.textContent = item.syllable;
      card.onclick = () => {
        card.classList.add('speaking');
        speak(item.syllable);
        setTimeout(() => card.classList.remove('speaking'), 500);
      };
      grid.appendChild(card);
    });
  } else {
    // Mode belajar
    title.textContent = 'Cara Membaca Suku Kata';
    container.innerHTML = '<div class="syllable-grid" id="syllableGrid"></div>';
    const grid = document.getElementById('syllableGrid');

    generatedSyllables.forEach(item => {
      const card = document.createElement('button');
      card.className = 'learn-card';
      card.innerHTML = `
        <div class="letter-display">
          <span class="consonant-letter">${item.consonant.toUpperCase()}</span>
          <span class="plus-sign">+</span>
          <span class="vowel-letter">${item.vowel.toUpperCase()}</span>
          <span class="equals-sign">=</span>
          <span class="merged-syllable">${item.syllable}</span>
        </div>
        <div class="learn-hint">Klik untuk lihat cara baca</div>
      `;
      card.onclick = () => {
        speakStepByStep(item.consonant, item.vowel, item.syllable, card);
      };
      grid.appendChild(card);
    });
  }
}

// ============================================
// BATCH KATA ACAK
// ============================================

function generateWordBatch() {
  if (generatedSyllables.length === 0) {
    alert('Generate suku kata dulu!');
    return;
  }

  const syllablesPerWord = parseInt(document.getElementById('syllableCount').value);
  const wordCount = parseInt(document.getElementById('wordCount').value);
  
  const totalPossible = Math.pow(generatedSyllables.length, syllablesPerWord);
  const actualCount = Math.min(wordCount, totalPossible);

  const uniqueWords = new Set();
  let attempts = 0;
  const maxAttempts = actualCount * 10;
  
  while (uniqueWords.size < actualCount && attempts < maxAttempts) {
    const wordSyllables = [];
    for (let i = 0; i < syllablesPerWord; i++) {
      const randomIndex = Math.floor(Math.random() * generatedSyllables.length);
      wordSyllables.push(generatedSyllables[randomIndex].syllable);
    }
    const word = wordSyllables.join('');
    uniqueWords.add(word);
    attempts++;
  }

  currentWordList = Array.from(uniqueWords).map(w => ({
    text: w,
    syllables: w.match(/.{1,2}/g)
  }));

  renderWordBatch();
}

// Render batch kata
function renderWordBatch() {
  const grid = document.getElementById('wordGrid');
  grid.innerHTML = '';
  
  currentWordList.forEach((wordObj, idx) => {
    const card = document.createElement('button');
    card.className = 'word-card';
    
    let coloredText = '';
    wordObj.syllables.forEach((syl, i) => {
      const colorClass = `syllable-${(i % 5) + 1}`;
      coloredText += `<span class="${colorClass}">${syl}</span>`;
    });
    
    card.innerHTML = `
      <p class="word-text">${coloredText}</p>
      <p class="word-breakdown">${wordObj.syllables.join(' - ')}</p>
    `;
    
    card.onclick = () => {
      card.classList.add('speaking');
      speak(wordObj.text, true);
      setTimeout(() => card.classList.remove('speaking'), 600);
    };
    
    card.style.animationDelay = `${idx * 0.05}s`;
    grid.appendChild(card);
  });

  document.getElementById('wordSection').style.display = 'block';
  document.getElementById('batchInfo').textContent = 
    `${currentWordList.length} kata acak • Klik kartu untuk dengar`;
}

// Dengarkan semua kata berurutan
function speakAllWords() {
  if (currentWordList.length === 0 || isSpeakingAll) return;
  isSpeakingAll = true;
  
  let index = 0;
  const cards = document.querySelectorAll('.word-card');
  
  function speakNext() {
    if (index >= currentWordList.length) {
      isSpeakingAll = false;
      return;
    }
    
    const wordObj = currentWordList[index];
    const card = cards[index];
    
    card.classList.add('speaking');
    const utter = speak(wordObj.text, true);
    
    utter.onend = () => {
      card.classList.remove('speaking');
      index++;
      setTimeout(speakNext, 400);
    };
  }
  
  speakNext();
}

// ============================================
// MODE SWITCHER & EVENT LISTENERS
// ============================================

// Setup mode switcher
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMode = btn.dataset.mode;
    
    // Toggle visibility
    const settingsSection = document.getElementById('settingsSection');
    const wordSection = document.getElementById('wordSection');
    const shuffleBtn = document.getElementById('shuffleBtn');
    
    if (currentMode === 'learn') {
      settingsSection.style.display = 'none';
      wordSection.style.display = 'none';
      shuffleBtn.style.display = 'none';
    } else {
      settingsSection.style.display = 'block';
      shuffleBtn.style.display = 'inline-block';
      if (generatedSyllables.length > 0) {
        wordSection.style.display = 'block';
      }
    }
    
    // Re-render jika sudah ada data
    if (generatedSyllables.length > 0) {
      renderSyllables();
    }
  };
});

// Slider update
document.getElementById('syllableCount').oninput = function() {
  document.getElementById('countDisplay').textContent = this.value;
};
document.getElementById('wordCount').oninput = function() {
  document.getElementById('wordCountDisplay').textContent = this.value;
};

// ============================================
// INISIALISASI
// ============================================
renderConsonants();
renderVowels();
