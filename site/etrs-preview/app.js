const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
  menu.querySelector('span').textContent = open ? '−' : '＋';
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const illustrations = {
  micrograph: 'Fluorescence microscopy-inspired illustration of cells and fibres',
  histology: 'Histology-inspired illustration of layered skin tissue and collagen',
  scaffold: 'Macro illustration of a porous tissue-engineering scaffold',
};
const heroArt = document.querySelector('.hero-art');
const heroPhoto = heroArt.querySelector('.hero-photo');
const cellDescription = heroArt.getAttribute('aria-label');

function applyPreference(preference, value) {
  document.documentElement.dataset[preference] = value;
  if (preference === 'graphic') {
    heroArt.setAttribute('aria-label', illustrations[value] ?? cellDescription);
    if (value !== 'cells') heroPhoto.src = 'images/hero-' + value + '.webp';
  }
}

for (const preference of ['design', 'logo', 'graphic']) {
  const select = document.querySelector('#' + preference + '-choice');
  const storageKey = 'etrs-preview-' + preference;
  try {
    const saved = localStorage.getItem(storageKey);
    if (Array.from(select.options).some(option => option.value === saved)) select.value = saved;
  } catch {
    // The switches still work when browser storage is disabled.
  }
  applyPreference(preference, select.value);
  select.addEventListener('change', () => {
    applyPreference(preference, select.value);
    try {
      localStorage.setItem(storageKey, select.value);
    } catch {
      // The selected option applies for this visit.
    }
  });
}

document.querySelectorAll('a[href^="https://"]').forEach(link => {
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});
