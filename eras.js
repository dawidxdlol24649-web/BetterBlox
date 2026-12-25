(() => {
  // era: [pasek, przycisk, tło, karta, tekst, ramka, zaokrąglenie, czcionka, ciemna?]
  const eras = {
    2016: ['#35267a', '#127a45', '#e6e9ef', '#fff', '#1d2433', '#c5cad6', '3px', 'Verdana,sans-serif'],
    2018: ['#17425c', '#08706a', '#dfe6e9', '#fff', '#17252d', '#bccbd1', '2px', '"Trebuchet MS",sans-serif'],
    2020: ['#2b2d33', '#1f6feb', '#eef0f2', '#fff', '#22252a', '#d5d8dd', '8px', 'Arial,sans-serif'],
    2022: ['#141a2b', '#5b45d6', '#1b2236', '#262f49', '#f2f4ff', '#3b466a', '10px', 'system-ui,sans-serif', true],
    2024: ['#101314', '#2a55c9', '#181c1e', '#23282b', '#f4f5f5', '#3a4246', '14px', 'system-ui,sans-serif', true],
    2026: ['#24102f', '#a3246b', '#160b1f', '#2a1838', '#fbf3ff', '#4a2d60', '22px', 'system-ui,sans-serif', true]
  };

  const style = document.createElement('style');
  style.textContent = `
    body{font-family:var(--font)}
    .box,button,input,select{border-radius:var(--radius)}
    input,select{background:var(--card);color:var(--ink)}
    select{font:inherit;padding:8px;border:1px solid var(--line)}
    .flake{position:fixed;top:-20px;color:#fff;text-shadow:0 0 3px #4a78a8;pointer-events:none;z-index:9;animation:fall linear infinite}
    @keyframes fall{to{transform:translate(40px,105vh) rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.flake{display:none}}`;
  document.head.append(style);

  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Era');
  select.innerHTML = Object.keys(eras).map(y => `<option>${y

  <script src="theme.js"></script>
