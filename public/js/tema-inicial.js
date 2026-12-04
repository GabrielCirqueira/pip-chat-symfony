(function () {
  var salvo = localStorage.getItem('theme')
  var escuro =
    salvo === 'dark' ||
    (salvo !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.add(escuro ? 'dark' : 'light')
})()
