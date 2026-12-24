(() => {
  const key = 'concept.theme'
  const root = document.documentElement
  function apply(light) {
    root.dataset.theme = light ? 'light' : 'dark'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#faf8f3' : '#050505')
  }
  try { apply(localStorage.getItem(key) !== 'dark') } catch { apply(false) }
  document.addEventListener('click', event => {
    if (!event.target.closest?.('.theme-switch')) return
    apply(root.dataset.theme !== 'light')
    try { localStorage.setItem(key, root.dataset.theme) } catch { /* Смена темы доступна без хранилища */ }
  })
  window.addEventListener('storage', e => { if (e.key === key) apply(e.newValue === 'light') })
})()
