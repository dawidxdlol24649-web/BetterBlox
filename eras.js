
(() => {
  'use strict';

  const eras = {
    2016: {
      blue: '#0072bc',
      button: '#00884a',
      page: '#f2f2f2',
      panel: '#ffffff',
      text: '#191919',
      border: '#c3c3c3',
      radius: '3px',
      font: 'Verdana, sans-serif'
    },
    2018: {
      blue: '#17425c',
      button: '#08706a',
      page: '#dfe6e9',
      panel: '#ffffff',
      text: '#17252d',
      border: '#bccbd1',
      radius: '2px',
      font: '"Trebuchet MS", sans-serif'
    },
    2020: {
      blue: '#2b2d33',
      button: '#1f6feb',
      page: '#eef0f2',
      panel: '#ffffff',
      text: '#22252a',
      border: '#d5d8dd',
      radius: '8px',
      font: 'Arial, sans-serif'
    },
    2022: {
      blue: '#141a2b',
      button: '#5b45d6',
      page: '#1b2236',
      panel: '#262f49',
      text: '#f2f4ff',
      border: '#3b466a',
      radius: '10px',
      font: 'system-ui, sans-serif'
    },
    2024: {
      blue: '#101314',
      button: '#2a55c9',
      page: '#181c1e',
      panel: '#23282b',
      text: '#f4f5f5',
      border: '#3a4246',
      radius: '14px',
      font: 'system-ui, sans-serif'
    },
    2026: {
      blue: '#24102f',
      button: '#a3246b',
      page: '#160b1f',
      panel: '#2a1838',
      text: '#fbf3ff',
      border: '#4a2d60',
      radius: '22px',
      font: 'system-ui, sans-serif'
    }
  };

  const storageKey = 'better18-era';

  function getSavedEra() {
    try {
      const value = localStorage.getItem(storageKey);
      return eras[value] ? value : '2016';
    } catch {
      return '2016';
    }
  }

  function applyEra(year) {
    const era = eras[year];
    if (!era) return;

    const root = document.documentElement;

    root.style.setProperty('--blue', era.blue);
    root.style.setProperty('--dark-blue', era.button);
    root.style.setProperty('--page', era.page);
    root.style.setProperty('--panel', era.panel);
    root.style.setProperty('--text', era.text);
    root.style.setProperty('--border', era.border);
    root.style.setProperty('--radius', era.radius);
    root.style.setProperty('--font', era.font);

    document.body.style.fontFamily = era.font;

    document.body.dataset.era = year;

    try {
      localStorage.setItem(storageKey, year);
    } catch {}

    updateSnow(year);
  }

  let snowInterval = null;

  function updateSnow(year) {
    if (snowInterval) {
      clearInterval(snowInterval);
      snowInterval = null;
    }

    document.querySelectorAll('.b18-snowflake').forEach(el => el.remove());

    if (Number(year) < 2020) return;

    snowInterval = setInterval(() => {
      if (document.querySelectorAll('.b18-snowflake').length > 35) return;

      const flake = document.createElement('span');
      flake.className = 'b18-snowflake';
      flake.textContent = '❄';

      flake.style.left = Math.random() * 100 + 'vw';
      flake.style.fontSize = (8 + Math.random() * 12) + 'px';
      flake.style.opacity = String(0.3 + Math.random() * 0.6);
      flake.style.animationDuration = (5 + Math.random() * 8) + 's';

      document.body.appendChild(flake);

      setTimeout(() => flake.remove(), 14000);
    }, 500);
  }

  const style = document.createElement('style');

  style.textContent = `
    .b18-era-picker {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-left: 8px;
    }

    .b18-era-picker select {
      height: 30px;
      padding: 3px 7px;
      border: 1px solid rgba(0,0,0,.25);
      border-radius: 2px;
      background: #fff;
      color: #333;
      font: bold 12px Arial, sans-serif;
      cursor: pointer;
    }

    .b18-snowflake {
      position: fixed;
      top: -20px;
      z-index: 20;
      pointer-events: none;
      color: white;
      text-shadow: 0 0 3px #8bb9df;
      animation: b18-fall linear forwards;
    }

    @keyframes b18-fall {
      to {
        transform: translate3d(35px, 110vh, 0) rotate(360deg);
      }
    }

    @media (max-width: 760px) {
      .b18-era-picker {
        margin-left: auto;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .b18-snowflake {
        display: none;
      }
    }

    body[data-era="2026"] .box {
      background-image: linear-gradient(
        145deg,
        rgba(163,36,107,.08),
        transparent 65%
      );
    }
  `;

  document.head.appendChild(style);

  function createPicker() {
    const topbar = document.querySelector('.topbar');
    if (!topbar || document.querySelector('.b18-era-picker')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'b18-era-picker';

    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Choose Better18 era');

    Object.keys(eras).forEach(year => {
      const option = document.createElement('option');
      option.value = year;
      option.textContent = year;
      select.appendChild(option);
    });

    select.value = getSavedEra();

    select.addEventListener('change', () => {
      applyEra(select.value);
    });

    wrapper.appendChild(select);
    topbar.appendChild(wrapper);
  }

  function start() {
    applyEra(getSavedEra());
    createPicker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
