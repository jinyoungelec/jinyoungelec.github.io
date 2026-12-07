const menuToggle = document.querySelector('.menu-toggle')
const menu = document.querySelector('.site-nav')

if (menuToggle && menu) {
  const mobile = window.matchMedia('(max-width: 1000px)')
  const setMenuOpen = (open) => {
    menuToggle.setAttribute('aria-expanded', String(open))
    menu.hidden = mobile.matches && !open
  }

  const syncMenu = () => {
    menuToggle.hidden = !mobile.matches
    setMenuOpen(false)
  }

  syncMenu()
  mobile.addEventListener('change', syncMenu)
  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false')
  })
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a') && mobile.matches) {
      setMenuOpen(false)
      document.getElementById(event.target.closest('a').hash.slice(1))?.focus()
    }
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false)
      menuToggle.focus()
    }
  })
}
