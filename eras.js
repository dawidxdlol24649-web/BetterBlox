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
    header select,header .snowbtn{width:auto;margin:0;padding:6px 10px}
    .flake{position:fixed;top:-20px;color:#fff;text-shadow:0 0 3px #4a78a8;pointer-events:none;z-index:9;animation:fall linear infinite}
    @keyframes fall{to{transform:translate(40px,105vh) rotate(360deg)}}
    @media (prefers-reduced-motion:reduce){.flake{display:none}}`;
  document.head.append(style);

  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Era');
  select.innerHTML = Object.keys(eras).map(y => `<option>${y}</option>`).join('');

  function apply(year) {
    const [bar, go, bg, card, ink, line, radius, font, dark] = eras[year];
    const root = document.documentElement.style;
    Object.entries({ bar, go, bg, card, ink, line, radius, font })
      .forEach(([k, v]) => root.setProperty('--' + k, v));
    root.colorScheme = dark ? 'dark' : 'light';
    select.value = year;
    set('bb_era', year);
  }
  select.onchange = () => apply(select.value);

  const button = document.createElement('button');
  button.className = 'alt snowbtn';
  let flakes = [];
  function snow(on) {
    flakes.forEach(f => f.remove());
    flakes = on ? Array.from({ length: 40 }, () => {
      const f = document.createElement('span');
      f.className = 'flake';
      f.textContent = '❄';
      f.setAttribute('aria-hidden', 'true');
      f.style.cssText = `left:${Math.random() * 95}vw;font-size:${8 + Math.random() * 14}px;` +
        `animation-duration:${6 + Math.random() * 8}s;animation-delay:-${Math.random() * 12}s`;
      document.body.append(f);
      return f;
    }) : [];
    button.textContent = on ? 'Śnieg: wł.' : 'Śnieg: wył.';
    set('bb_snow', on ? '1' : '0');
  }
  button.onclick = () => snow(!flakes.length);

  document.querySelector('header').append(select, button);
  apply(Object.hasOwn(eras, get('bb_era')) ? get('bb_era') : '2016');
  snow(get('bb_snow') !== '0');
})();
