
const app = document.querySelector('#app');
const userBox = document.querySelector('#user');

const games = [
  ['Wieża przeszkód', '#d9534f'],
  ['Tycoon pizzerii', '#e59a1f'],
  ['Ucieczka z bazy', '#3d7ea6'],
  ['Budowanie łódek', '#2a9d8f']
];

// SUPABASE CONFIGURATION
const SUPABASE_URL = 'https://caintdyewpyvarjtumzf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_pgiyhRwCTbboJpBYfpRZpg_bDA6cpHQ';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let me = null;
let authReady = false;

async function run(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

async function loadMe(session = null) {
  if (!session) {
    const data = await run(db.auth.getSession());
    session = data.session;
  }

  if (!session) {
    me = null;
    return;
  }

  const profile = await run(
    db.from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()
  );

  me = {
    id: profile.id,
    nick: profile.nick,
    colors: {
      head: profile.head,
      torso: profile.torso,
      legs: profile.legs
    }
  };
}

const avatar = colors => `
  <div class="avatar">
    <div class="head" style="background:${colors.head}"></div>
    <div class="torso" style="background:${colors.torso}"></div>
    <div class="legs" style="color:${colors.legs}"></div>
  </div>
`;

const pages = {
  home() {
    if (!me) return login();

    app.innerHTML = `
      <div class="box">
        <h1>Cześć, ${escapeHTML(me.nick)}!</h1>
        ${avatar(me.colors)}
      </div>
    `;
  },

  games() {
    app.innerHTML = `
      <h1>Gry</h1>
      <input id="q" placeholder="Szukaj gry">
      <div class="grid" id="list"></div>
    `;

    const list = document.querySelector('#list');

    const draw = query => {
      list.innerHTML = games
        .filter(game => game[0].toLowerCase().includes(query.toLowerCase()))
        .map(([name, color]) => `
          <div class="box">
            <div class="thumb" style="background-color:${color}"></div>
            <b>${escapeHTML(name)}</b>
            <p><button>Graj</button></p>
          </div>
        `).join('') || 'Brak gier o tej nazwie.';

      list.querySelectorAll('button').forEach(button => {
        button.onclick = () => button.textContent = 'Wkrótce';
      });
    };

    document.querySelector('#q').oninput = event => draw(event.target.value);
    draw('');
  },

  avatar() {
    if (!me) return login();

    const colors = { ...me.colors };
    const labels = {
      head: 'Głowa',
      torso: 'Tułów',
      legs: 'Nogi'
    };

    app.innerHTML = `
      <div class="box">
        <h1>Awatar</h1>
        <div id="preview">${avatar(colors)}</div>
        ${Object.keys(labels).map(part => `
          <label>
            ${labels[part]}
            <input type="color" data-part="${part}" value="${colors[part]}">
          </label>
        `).join('')}
        <p id="avatar-status"></p>
      </div>
    `;

    app.querySelectorAll('[data-part]').forEach(input => {
      input.oninput = () => {
        colors[input.dataset.part] = input.value;
        document.querySelector('#preview').innerHTML = avatar(colors);
      };

      input.onchange = async () => {
        const part = input.dataset.part;
        const status = document.querySelector('#avatar-status');

        try {
          await run(
            db.from('profiles')
              .update({ [part]: colors[part] })
              .eq('id', me.id)
          );

          me.colors[part] = colors[part];
          status.textContent = 'Awatar zapisany!';
        } catch (error) {
          status.textContent = error.message;
        }
      };
    });
  },

  async friends() {
    if (!me) return login();

    app.innerHTML = '<div class="box"><h1>Znajomi</h1>Ładowanie...</div>';

    const requests = await run(
      db.from('friend_requests')
        .select('*')
        .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
        .order('created_at', { ascending: false })
    );

    const ids = [...new Set(
      requests.flatMap(request => [
        request.sender_id,
        request.receiver_id
      ])
    )].filter(id => id !== me.id);

    let people = [];

    if (ids.length) {
      people = await run(
        db.from('profiles')
          .select('id,nick')
          .in('id', ids)
      );
    }

    const getNick = id =>
      escapeHTML(people.find(person => person.id === id)?.nick || 'Nieznany gracz');

    const incoming = requests.filter(
      request => request.receiver_id === me.id && request.status === 'pending'
    );

    const sent = requests.filter(
      request => request.sender_id === me.id && request.status === 'pending'
    );

    const accepted = requests.filter(
      request => request.status === 'accepted'
    );

    const rows = (items, renderItem) =>
      items.map(renderItem).join('') || '<p>Pusto.</p>';

    app.innerHTML = `
      <div class="box">
        <h1>Znajomi</h1>
        <form id="add">
          <input name="nick" placeholder="Nazwa gracza" required>
          <button type="submit">Wyślij zaproszenie</button>
        </form>
        <p class="error" id="err"></p>
      </div>

      <div class="box">
        <h2>Zaproszenia do Ciebie</h2>
        ${rows(incoming, request => `
          <p>
            <b>${getNick(request.sender_id)}</b>
            <button data-act="accept" data-id="${request.id}">Przyjmij</button>
            <button class="alt" data-act="reject" data-id="${request.id}">Odrzuć</button>
          </p>
        `)}
      </div>

      <div class="box">
        <h2>Twoi znajomi</h2>
        ${rows(accepted, request => `
          <p>
            <b>${getNick(
              request.sender_id === me.id
                ? request.receiver_id
                : request.sender_id
            )}</b>
          </p>
        `)}
      </div>

      <div class="box">
        <h2>Wysłane zaproszenia</h2>
        ${rows(sent, request => `
          <p>
            <b>${getNick(request.receiver_id)}</b>
            <button class="alt" data-act="cancel" data-id="${request.id}">
              Anuluj
            </button>
          </p>
        `)}
      </div>
    `;

    async function act(action, id) {
      const errorBox = document.querySelector('#err');

      try {
        if (action === 'send') {
          const nick = id.toLowerCase();

          const other = await run(
            db.from('profiles')
              .select('id')
              .eq('nick', nick)
              .maybeSingle()
          );

          if (!other) throw new Error('Nie znaleziono gracza.');
          if (other.id === me.id) {
            throw new Error('Nie możesz dodać samego siebie.');
          }

          const existing = await run(
            db.from('friend_requests')
              .select('id,status')
              .or(
                `and(sender_id.eq.${me.id},receiver_id.eq.${other.id}),and(sender_id.eq.${other.id},receiver_id.eq.${me.id})`
              )
          );

          if (existing.length) {
            throw new Error('Zaproszenie lub znajomość już istnieje.');
          }

          await run(
            db.from('friend_requests').insert({
              sender_id: me.id,
              receiver_id: other.id,
              status: 'pending'
            })
          );
        }

        if (action === 'accept' || action === 'reject') {
          await run(
            db.from('friend_requests')
              .update({
                status: action === 'accept' ? 'accepted' : 'rejected'
              })
              .eq('id', id)
              .eq('receiver_id', me.id)
              .eq('status', 'pending')
          );
        }

        if (action === 'cancel') {
          await run(
            db.from('friend_requests')
              .delete()
              .eq('id', id)
              .eq('sender_id', me.id)
              .eq('status', 'pending')
          );
        }

        await pages.friends();
      } catch (error) {
        errorBox.textContent = error.message;
      }
    }

    document.querySelector('#add').onsubmit = event => {
      event.preventDefault();
      act('send', event.target.nick.value.trim());
    };

    app.querySelectorAll('[data-act]').forEach(button => {
      button.onclick = () => act(button.dataset.act, button.dataset.id);
    });
  }
};

function login() {
  app.innerHTML = `
    <div class="box">
      <h1>Dołącz do BetterBlox</h1>

      <form id="f">
        <input name="email" type="email" placeholder="E-mail" required>

        <input
          name="nick"
          placeholder="Nazwa gracza (tylko przy rejestracji)"
          pattern="[A-Za-z0-9_]{3,20}"
        >

        <input
          name="pass"
          type="password"
          placeholder="Hasło (min. 6 znaków)"
          minlength="6"
          required
        >

        <button type="submit" value="in">Zaloguj się</button>
        <button type="submit" value="up" class="alt">Załóż konto</button>
      </form>

      <p class="error" id="err"></p>
    </div>
  `;

  document.querySelector('#f').onsubmit = async event => {
    event.preventDefault();

    const form = event.target;
    const email = form.email.value.trim();
    const password = form.pass.value;
    const nick = form.nick.value.trim().toLowerCase();
    const action = event.submitter?.value;
    const errorBox = document.querySelector('#err');

    try {
      if (action === 'up') {
        if (!/^[a-z0-9_]{3,20}$/.test(nick)) {
          throw new Error('Nazwa musi mieć 3-20 znaków: litery, cyfry lub _.');
        }

        const result = await run(
          db.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: 'https://dawidxdlol24649-web.github.io/BetterBlox/',
              data: { nick }
            }
          })
        );

        if (!result.session) {
          errorBox.textContent = 'Sprawdź e-mail i potwierdź konto.';
          return;
        }
      } else {
        await run(
          db.auth.signInWithPassword({
            email,
            password
          })
        );
      }

      await loadMe();

      if (!me) {
        throw new Error('Nie udało się załadować profilu.');
      }

      location.hash = 'home';
      await render();

    } catch (error) {
      errorBox.textContent = error.message;
    }
  };
}

async function render() {
  if (!authReady) return;

  if (userBox) {
    userBox.innerHTML = me
      ? `${escapeHTML(me.nick)} <button class="alt" id="logout">Wyloguj</button>`
      : '';
  }

  const logout = document.querySelector('#logout');

  if (logout) {
    logout.onclick = async () => {
      try {
        await run(db.auth.signOut());
        me = null;
        location.hash = 'home';
        await render();
      } catch (error) {
        alert(error.message);
      }
    };
  }

  const page = location.hash.slice(1);
  const selected = Object.hasOwn(pages, page) ? pages[page] : pages.home;

  try {
    await selected();
  } catch (error) {
    app.textContent = 'Błąd: ' + error.message;
  }
}

addEventListener('hashchange', render);

db.auth.onAuthStateChange((event, session) => {
  setTimeout(async () => {
    try {
      await loadMe(session);
      authReady = true;
      await render();

      if (event === 'SIGNED_IN') {
        console.log('BetterBlox: sesja aktywna');
      }
    } catch (error) {
      app.textContent = 'Błąd Supabase: ' + error.message;
    }
  }, 0);
});

(async () => {
  try {
    await loadMe();
    authReady = true;
    await render();
  } catch (error) {
    app.textContent = 'Błąd połączenia z Supabase: ' + error.message;
  }
})();
