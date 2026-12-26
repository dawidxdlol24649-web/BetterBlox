
const app = document.querySelector('#app');
const userBox = document.querySelector('#user');

const games = [
  ['Wieża przeszkód', '#d9534f'],
  ['Tycoon pizzerii', '#e59a1f'],
  ['Ucieczka z bazy', '#3d7ea6'],
  ['Budowanie łódek', '#2a9d8f']
];

// SUPABASE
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

// USER PROFILE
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

// AVATAR
const avatar = colors => `
  <div class="avatar">
    <div class="head" style="background:${colors.head}"></div>
    <div class="torso" style="background:${colors.torso}"></div>
    <div class="legs" style="color:${colors.legs}"></div>
  </div>
`;

// PAGES
const pages = {
  home() {
    if (!me) return login();

    app.innerHTML = `
      <div class="box">
        <h1>Welcome, ${escapeHTML(me.nick)}!</h1>
        ${avatar(me.colors)}
      </div>
    `;
  },

  games() {
    app.innerHTML = `
      <h1>Games</h1>
      <input id="q" placeholder="Search games">
      <div class="grid" id="list"></div>
    `;

    const list = document.querySelector('#list');

    const draw = query => {
      list.innerHTML = games
        .filter(game =>
          game[0].toLowerCase().includes(query.toLowerCase())
        )
        .map(([name, color]) => `
          <div class="box">
            <div class="thumb" style="background-color:${color}"></div>
            <b>${escapeHTML(name)}</b>
            <p><button>Play</button></p>
          </div>
        `).join('') || 'No games found.';

      list.querySelectorAll('button').forEach(button => {
        button.onclick = () => button.textContent = 'Coming soon';
      });
    };

    document.querySelector('#q').oninput =
      event => draw(event.target.value);

    draw('');
  },

  avatar() {
    if (!me) return login();

    const colors = { ...me.colors };

    const labels = {
      head: 'Head',
      torso: 'Torso',
      legs: 'Legs'
    };

    app.innerHTML = `
      <div class="box">
        <h1>Avatar</h1>
        <div id="preview">${avatar(colors)}</div>

        ${Object.keys(labels).map(part => `
          <label>
            ${labels[part]}
            <input type="color"
              data-part="${part}"
              value="${colors[part]}">
          </label>
        `).join('')}

        <p id="avatar-status"></p>
      </div>
    `;

    app.querySelectorAll('[data-part]').forEach(input => {
      input.oninput = () => {
        colors[input.dataset.part] = input.value;
        document.querySelector('#preview').innerHTML =
          avatar(colors);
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
          status.textContent = 'Avatar saved!';
        } catch (error) {
          status.textContent = error.message;
        }
      };
    });
  },

  async friends() {
    if (!me) return login();

    app.innerHTML =
      '<div class="box"><h1>Friends</h1>Loading...</div>';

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
      escapeHTML(
        people.find(person => person.id === id)?.nick ||
        'Unknown player'
      );

    const incoming = requests.filter(
      request =>
        request.receiver_id === me.id &&
        request.status === 'pending'
    );

    const sent = requests.filter(
      request =>
        request.sender_id === me.id &&
        request.status === 'pending'
    );

    const accepted = requests.filter(
      request => request.status === 'accepted'
    );

    const rows = (items, renderItem) =>
      items.map(renderItem).join('') || '<p>Nothing here.</p>';

    app.innerHTML = `
      <div class="box">
        <h1>Friends</h1>
        <form id="add">
          <input name="nick" placeholder="Player username" required>
          <button type="submit">Send request</button>
        </form>
        <p class="error" id="err"></p>
      </div>

      <div class="box">
        <h2>Incoming requests</h2>
        ${rows(incoming, request => `
          <p>
            <b>${getNick(request.sender_id)}</b>
            <button data-act="accept" data-id="${request.id}">
              Accept
            </button>
            <button class="alt" data-act="reject"
              data-id="${request.id}">Reject</button>
          </p>
        `)}
      </div>

      <div class="box">
        <h2>Your friends</h2>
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
        <h2>Sent requests</h2>
        ${rows(sent, request => `
          <p>
            <b>${getNick(request.receiver_id)}</b>
            <button class="alt" data-act="cancel"
              data-id="${request.id}">Cancel</button>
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

          if (!other) throw new Error('Player not found.');
          if (other.id === me.id) {
            throw new Error('You cannot add yourself.');
          }

          const existing = await run(
            db.from('friend_requests')
              .select('id,status')
              .or(
                `and(sender_id.eq.${me.id},receiver_id.eq.${other.id}),and(sender_id.eq.${other.id},receiver_id.eq.${me.id})`
              )
          );

          if (existing.length) {
            throw new Error('Request or friendship already exists.');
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
                status: action === 'accept'
                  ? 'accepted'
                  : 'rejected'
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
      button.onclick = () =>
        act(button.dataset.act, button.dataset.id);
    });
  }
};

// AUTHENTICATION
function login() {
  app.innerHTML = `
    <div class="box auth-box">
      <h1>Welcome to Better18</h1>
      <p>You Make the Game.</p>

      <div class="auth-tabs">
        <button type="button" id="show-login">Log In</button>
        <button type="button" id="show-signup" class="alt">
          Sign Up
        </button>
      </div>

      <form id="auth-form">
        <label>
          Username
          <input name="nick"
            autocomplete="username"
            minlength="3"
            maxlength="20"
            pattern="[A-Za-z0-9_]{3,20}"
            required>
        </label>

        <label>
          Password
          <input name="pass"
            type="password"
            autocomplete="current-password"
            minlength="6"
            required>
        </label>

        <button type="submit" id="auth-submit">Log In</button>
      </form>

      <p class="error" id="auth-error" role="alert"></p>
    </div>
  `;

  const form = app.querySelector('#auth-form');
  const errorBox = app.querySelector('#auth-error');
  const submit = app.querySelector('#auth-submit');

  let mode = 'login';

  // Internal alias for Supabase Auth.
  // Never displayed in the Better18 interface.
  const toAuthEmail = nick =>
    nick.toLowerCase() + '@accounts.better18.invalid';

  function setMode(nextMode) {
    mode = nextMode;
    errorBox.textContent = '';

    submit.textContent =
      mode === 'login' ? 'Log In' : 'Create Account';

    form.elements.pass.autocomplete =
      mode === 'login' ? 'current-password' : 'new-password';

    app.querySelector('#show-login')
      .classList.toggle('alt', mode !== 'login');

    app.querySelector('#show-signup')
      .classList.toggle('alt', mode !== 'signup');
  }

  app.querySelector('#show-login').onclick =
    () => setMode('login');

  app.querySelector('#show-signup').onclick =
    () => setMode('signup');

  form.onsubmit = async event => {
    event.preventDefault();

    errorBox.textContent = '';
    submit.disabled = true;

    const nick = form.elements.nick.value.trim().toLowerCase();
    const password = form.elements.pass.value;

    try {
      if (!/^[a-z0-9_]{3,20}$/.test(nick)) {
        throw new Error(
          'Username must be 3-20 characters: letters, numbers or _.'
        );
      }

      if (password.length < 6) {
        throw new Error(
          'Password must contain at least 6 characters.'
        );
      }

      const email = toAuthEmail(nick);

      if (mode === 'signup') {
        const result = await run(
          db.auth.signUp({
            email,
            password,
            options: {
              data: { nick }
            }
          })
        );

        if (!result.session) {
          throw new Error(
            'Supabase did not create a session. Check email confirmation settings and alias validation.'
          );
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
        throw new Error(
          'Profile not found. Check your Supabase profiles trigger.'
        );
      }

      location.hash = 'home';
      await render();

    } catch (error) {
      const messages = {
        'Invalid login credentials':
          'Incorrect username or password.',

        'User already registered':
          'This username is already taken.',

        'Database error saving new user':
          'Could not create profile. Check your profiles trigger.'
      };

      errorBox.textContent =
        messages[error.message] || error.message;

    } finally {
      submit.disabled = false;
    }
  };
}

// RENDER
async function render() {
  if (!authReady) return;

  if (userBox) {
    userBox.innerHTML = me
      ? `${escapeHTML(me.nick)}
         <button class="alt" id="logout">Log out</button>`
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
  const selected = Object.hasOwn(pages, page)
    ? pages[page]
    : pages.home;

  try {
    await selected();
  } catch (error) {
    app.textContent = 'Error: ' + error.message;
  }
}

addEventListener('hashchange', render);

// AUTH STATE
db.auth.onAuthStateChange((event, session) => {
  setTimeout(async () => {
    try {
      await loadMe(session);
      authReady = true;
      await render();

      if (event === 'SIGNED_IN') {
        console.log('Better18: session active');
      }
    } catch (error) {
      app.textContent = 'Supabase error: ' + error.message;
    }
  }, 0);
});

// INITIAL LOAD
(async () => {
  try {
    await loadMe();
    authReady = true;
    await render();
  } catch (error) {
    app.textContent =
      'Supabase connection error: ' + error.message;
  }
})();
