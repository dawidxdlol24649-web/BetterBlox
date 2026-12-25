function login(up = false) {
  const tab = (isUp, text) =>
    `<button type="button" data-up="${isUp}" class="${isUp === up ? '' : 'alt'}">${text}</button>`;
  app.innerHTML = `<div class="box auth">
    <h1>${up ? 'Dołącz do BetterBlox' : 'Witaj z powrotem'}</h1>
    <div class="tabs">${tab(false, 'Logowanie')}${tab(true, 'Rejestracja')}</div>
    <form id="f">
      ${up ? '<label>Nazwa gracza<input name="nick" pattern="[A-Za-z0-9_]{3,20}" title="3–20 liter, cyfr lub _" required></label>' : ''}
      <label>E-mail<input name="email" type="email" required></label>
      <label>Hasło<input name="pass" type="password" minlength="6" required></label>
      <label><input type="checkbox" id="show"> Pokaż hasło</label>
      <button class="main">${up ? 'Załóż konto' : 'Zaloguj się'}</button>
    </form>
    <p class="error" id="err" role="alert"></p>
  </div>`;

  const f = app.querySelector('#f'), err = app.querySelector('#err');
  app.querySelectorAll('[data-up]').forEach(b => b.onclick = () => login(b.dataset.up === 'true'));
  app.querySelector('#show').onchange = e => f.elements.pass.type = e.target.checked ? 'text' : 'password';

  f.onsubmit = async e => {
    e.preventDefault();
    const main = f.querySelector('.main');
    main.disabled = true;
    err.textContent = '';
    const email = f.elements.email.value, password = f.elements.pass.value;
    try {
      if (up) {
        const nick = f.elements.nick.value.toLowerCase();
        await run(db.auth.signUp({ email, password, options: { data: { nick } } }));
      } else {
        await run(db.auth.signInWithPassword({ email, password }));
      }
      await loadMe();
      if (!me) throw new Error('Potwierdź e-mail, potem się zaloguj.');
      location.hash = 'home';
      render();
    } catch (x) {
      const pl = {
        'Invalid login credentials': 'Zły e-mail lub hasło.',
        'User already registered': 'Ten e-mail ma już konto.',
        'Database error saving new user': 'Ta nazwa gracza jest zajęta.'
      };
      err.textContent = pl[x.message] || x.message;
      main.disabled = false;
    }
  };
}

document.head.insertAdjacentHTML('beforeend', `<style>
  .auth{max-width:360px;margin:32px auto;padding:24px}
  .auth h1{font-size:22px;text-align:center;margin-top:0}
  .tabs{display:flex;gap:8px;margin-bottom:16px}
  .tabs button{flex:1}
  .auth label{display:block}
  .auth input[type=checkbox]{width:auto}
  .auth .main{width:100%;margin-top:12px;padding:12px}
</style>`);
if (document.querySelector('#f')) login();
