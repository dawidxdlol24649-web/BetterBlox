const logo = size => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="BetterBlox">
  <path fill="#ffb000" stroke="#3b1c00" stroke-width="4" d="M10 22h14V10h18v12h16V10h18v12h14v70H10z"/>
  <path fill="#fff" stroke="#3b1c00" stroke-width="4" fill-rule="evenodd"
    d="M28 34h32l12 10v8l-6 5 8 7v10L62 84H28zM42 45v7h14v-7zM42 64v9h16v-9z"/></svg>`;

const face = color => `<svg class="face" viewBox="0 0 60 60" aria-hidden="true">
  <rect x="10" y="8" width="40" height="44" rx="12" fill="${color}"/>
  <circle cx="23" cy="26" r="3"/><circle cx="37" cy="26" r="3"/>
  <path d="M21 36q9 9 18 0" fill="none" stroke="#000" stroke-width="3"/></svg>`;

document.head.insertAdjacentHTML('beforeend', `<style>
  header .logo{display:flex;align-items:center;gap:6px}
  main{max-width:1000px}
  .banner{background:#f68802;color:#fff;text-align:center;padding:18px;font-size:20px}
  .row{display:flex;gap:16px;overflow-x:auto;padding-bottom:8px}
  .friend{flex:0 0 84px;text-align:center;font-size:12px;color:inherit;text-decoration:none;overflow:hidden}
  .face{width:80px;height:80px;border-radius:50%;background:#8884}
  .plus{display:grid;place-items:center;width:80px;height:80px;border-radius:50%;background:#8884;font-si
