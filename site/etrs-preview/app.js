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

for (const preference of ['design', 'logo']) {
  const select = document.querySelector('#' + preference + '-choice');
  const storageKey = 'etrs-preview-' + preference;
  try {
    const saved = localStorage.getItem(storageKey);
    if (Array.from(select.options).some(option => option.value === saved)) select.value = saved;
  } catch {
    // The switches still work when browser storage is disabled.
  }
  document.documentElement.dataset[preference] = select.value;
  select.addEventListener('change', () => {
    document.documentElement.dataset[preference] = select.value;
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
