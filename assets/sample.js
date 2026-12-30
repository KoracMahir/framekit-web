if(new URLSearchParams(location.search).has('wire'))document.documentElement.classList.add('wire')

if(new URLSearchParams(location.search).has('qa')){
 addEventListener('error',e=>{if(document.body&&e.message)document.body.dataset.error=e.message})
 addEventListener('unhandledrejection',e=>{if(document.body)document.body.dataset.error=String(e.reason)})
}
