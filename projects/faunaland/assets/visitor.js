const menuToggle = document.querySelector('.nav-toggle');
const menu = document.querySelector('.nav-menu');

if (menuToggle && menu) {
  menuToggle.addEventListener('click', () => {
    const open = menu.classList.toggle('buka');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) {
      menu.classList.remove('buka');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}
for (const selector of document.querySelectorAll('[data-branch-select]')) {
  selector.addEventListener('change', () => location.assign(selector.value));
}
