const app = document.querySelector('#app');
const userBox = document.querySelector('#user');
const games = [
  ['Wieża przeszkód', '#d9534f'], ['Tycoon pizzerii', '#e59a1f'],
  ['Ucieczka z bazy', '#3d7ea6'], ['Budowanie łódek', '#2a9d8f']
];

// WKLEJ SWOJE DANE Z SUPABASE (tylko klucz publishable/anon!)
const SUPABASE_URL = https://supabase.com/dashboard/project/caintdyewpyvarjtumzf;
const SUPABASE_KEY = 'sb_publishable_bbT9VGnwZVMkCmx7pI8mFQ_KT4San3G';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
let me = null;

async function run(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

async function loadMe() {
  const { session } = await run(db.auth.getSession());
  if (!session) return me = null;
  const p = await run(db.from('profiles').select('*').eq('id', session.user.id).single());
  me = { id: p.id, nick: p.nick, colors: { head: p.head, torso: p.torso, legs: p.legs } };
}

const avatar = c => `<div class="avatar">
  <div class="head" style="background:${c.head}"></div>
  <div class="torso" style="background:${c.torso}"></div>
  <div class="legs" style="color:${c.legs}"></div></div>`;

const pages = {
  home() {
    if (!me) return login();
    app.innerHTML = `<div class="box"><h1>Cześć, ${me.nick}!</h1>${avatar(me.colors)}</div>`;
  },
  games() {
    app.innerHTML = `<h1>Gry</h1><input id="q" placeholder="Szukaj gry"><div class="grid" id="list"></div>`;
    const list = document.querySelector('#list');
    const draw = q => {
      list.innerHTML = games.filter(g => g[0].toLowerCase().includes(q.toLowerCase()))
        .map(([n, c]) => `<div class="box"><div class="thumb" style="background-color:${c}"></div><b>${n}</b><p><button>Graj</button></p></div>`)
        .join('') || 'Brak gier o tej nazwie.';
      list.querySelectorAll('button').forEach(b => b.onclick = () => b.textContent = 'Wkrótce');
    };
    document.querySelector('#q').oninput = e => draw(e.target.value);
    draw('');
  },
  avatar() {
    if (!me) return login();
    const c = me.colors;
    const labels = { head: 'Głowa', torso: 'Tułów', legs: 'Nogi' };
    app.innerHTML = `<div class="box"><h1>Awatar</h1><div id="preview">${avatar(c)}</div>` +
      Object.keys(labels).map(k => `<label>${labels[k]}<input type="color" data-part="${k}" value="${c[k]}"></label>`).join('') + '</div>';
    app.querySelectorAll('[data-part]').forEach(i => i.oninput = () => {
      c[i.dataset.part] = i.value;
      document.querySelector('#preview').innerHTML = avatar(c);
    });
    app.querySelectorAll('[data-part]').forEach(i => i.onchange = () => run(db.from('profiles').update(c).eq('id', me.id)).catch(e => alert(e.message)));
  },
  async friends() {
    if (!me) return login();
    const links = await run(db.from('friends').select('a, b'));
    const people = await run(db.from('profiles').select('id, nick').in('id', links.flatMap(l => [l.a, l.b])));
    const name = id => people.find(p => p.id === id).nick;
    const out = links.filter(l => l.a === me.id).map(l => name(l.b));
    const inc = links.filter(l => l.b === me.id).map(l => name(l.a));
    const d = {
      friends: out.filter(n => inc.includes(n)),
      incoming: inc.filter(n => !out.includes(n)),
      sent: out.filter(n => !inc.includes(n))
    };
    const rows = (list, buttons) => list.map(n => `<p><b>${n}</b> ${buttons(n)}</p>`).join('') || '<p>Pusto.</p>';
    const remove = (n, text) => `<button class="alt" data-act="remove" data-nick="${n}">${text}</button>`;
    app.innerHTML = `<div class="box"><h1>Znajomi</h1><form id="add"><input name="nick" placeholder="Nazwa gracza" required><button>Wyślij zaproszenie</button></form><p class="error" id="err"></p></div>
      <div class="box"><h2>Zaproszenia do Ciebie</h2>${rows(d.incoming, n => `<button data-act="add" data-nick="${n}">Przyjmij</button> ${remove(n, 'Odrzuć')}`)}</div>
      <div class="box"><h2>Twoi znajomi</h2>${rows(d.friends, n => remove(n, 'Usuń'))}</div>
      <div class="box"><h2>Wysłane</h2>${rows(d.sent, n => remove(n, 'Anuluj'))}</div>`;
    const act = async (what, nick) => {
      try {
        const other = await run(db.from('profiles').select('id').eq('nick', nick.toLowerCase()).maybeSingle());
        if (!other || other.id === me.id) throw new Error('Nie ma takiego gracza.');
        if (what === 'add') {
          await run(db.from('friends').upsert({ a: me.id, b: other.id }, { onConflict: 'a,b', ignoreDuplicates: true }));
        } else {
          await run(db.from('friends').delete().eq('a', me.id).eq('b', other.id));
          await run(db.from('friends').delete().eq('a', other.id).eq('b', me.id));
        }
        pages.friends();
      }
      catch (e) { document.querySelector('#err').textContent = e.message; }
    };
    document.querySelector('#add').onsubmit = e => { e.preventDefault(); act('add', e.target.nick.value.trim()); };
    app.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act, b.dataset.nick));
  }
};

function login() {
  app.innerHTML = `<div class="box"><h1>Dołącz do BetterBlox</h1><form id="f">
    <input name="email" type="email" placeholder="E-mail" required>
    <input name="nick" placeholder="Nazwa gracza (tylko przy rejestracji)" pattern="[A-Za-z0-9_]{3,20}">
    <input name="pass" type="password" placeholder="Hasło (min. 6 znaków)" minlength="6" required>
    <button value="in">Zaloguj się</button> <button value="up" class="alt">Załóż konto</button>
    </form><p class="error" id="err"></p></div>`;
  document.querySelector('#f').onsubmit = async e => {
    e.preventDefault();
    const f = e.target;
    const email = f.email.value, password = f.pass.value, nick = f.nick.value.toLowerCase();
    try {
      if (e.submitter.value === 'up') {
        if (!nick) throw new Error('Podaj nazwę gracza.');
        await run(db.auth.signUp({ email, password, options: { data: { nick } } }));
      } else {
        await run(db.auth.signInWithPassword({ email, password }));
      }
      await loadMe();
      if (!me) throw new Error('Potwierdź e-mail, potem się zaloguj.');
      location.hash = 'home'; render();
    } catch (err) { document.querySelector('#err').textContent = err.message; }
  };
}

function render() {
  userBox.innerHTML = me ? `${me.nick} <button class="alt">Wyloguj</button>` : '';
  const out = userBox.querySelector('button');
  if (out) out.onclick = async () => { await db.auth.signOut(); me = null; location.hash = 'home'; render(); };
  const page = location.hash.slice(1);
  (Object.hasOwn(pages, page) ? pages[page] : pages.home)();
}
addEventListener('hashchange', render);
loadMe().then(render)
  .catch(e => app.textContent = 'Błąd połączenia z Supabase: ' + e.message);
