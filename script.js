
const app = document.querySelector('#app');
const userBox = document.querySelector('#user');
const topLogin = document.querySelector('#top-login');

const games = [
  ['Wieża przeszkód', '#d9534f'],
  ['Tycoon pizzerii', '#e59a1f'],
  ['Ucieczka z bazy', '#3d7ea6'],
  ['Budowanie łódek', '#2a9d8f']
];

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

function toAuthEmail(nick) {
  return nick.toLowerCase() + '@accounts.better18.invalid';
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
    },
    birthday: profile.birthday || null,
    gender: profile.gender || null
  };
}

const avatar = colors => `
  <div class="avatar">
    <div class="head" style="background:${colors.head}"></div>
    <div class="torso" style="background:${colors.torso}"></div>
    <div class="legs" style="background:${colors.legs}"></div>
  </div>
`;

const pages = {
  async home() {
    if (!me) return login();

    app.innerHTML = `
      <div class="box">
        <h1>Hello, ${escapeHTML(me.nick)}!</h1>

        <div style="
          display:grid;
          grid-template-columns:180px minmax(0,1fr);
          gap:25px;
          align-items:start;
        " id="home-layout">

          <section style="text-align:center">
            ${avatar(me.colors)}
          </section>

          <section style="
            background:#f5f5f5;
            border:1px solid #ccc;
            padding:15px;
            min-height:180px;
          ">
            <h2 style="
              margin:0 0 15px;
              padding-bottom:9px;
              border-bottom:1px solid #ccc;
              color:#555;
              font-size:20px;
            ">Friends</h2>

            <div id="home-friends">Loading friends...</div>
          </section>
        </div>
      </div>
    `;

    const friendsBox = document.querySelector('#home-friends');

    try {
      const requests = await run(
        db.from('friend_requests')
          .select('sender_id,receiver_id')
          .eq('status', 'accepted')
          .or(`sender_id.eq.${me.id},receiver_id.eq.${me.id}`)
      );

      const friendIds = requests.map(request =>
        request.sender_id === me.id
          ? request.receiver_id
          : request.sender_id
      );

      if (!friendIds.length) {
        friendsBox.innerHTML = `
          <p style="color:#777;font-size:13px">
            You don't have any friends yet.
          </p>
          <a href="#friends">Find friends</a>
        `;
        return;
      }

      const friends = await run(
        db.from('profiles')
          .select('id,nick,head,torso,legs')
          .in('id', friendIds)
      );

      friendsBox.innerHTML = `
        <div style="
          display:grid;
          grid-template-columns:repeat(auto-fill,minmax(110px,1fr));
          gap:12px;
        ">
          ${friends.map(friend => `
            <div style="
              background:white;
              border:1px solid #ddd;
              padding:8px;
              text-align:center;
            ">
              ${avatar({
                head: friend.head,
                torso: friend.torso,
                legs: friend.legs
              })}
              <b style="
                display:block;
                font-size:13px;
                overflow-wrap:anywhere;
              ">${escapeHTML(friend.nick)}</b>
            </div>
          `).join('')}
        </div>

        <p style="margin:15px 0 0">
          <a href="#friends">View all friends</a>
        </p>
      `;

      friendsBox.querySelectorAll('.avatar').forEach(element => {
        element.style.width = '65px';
        element.style.height = '95px';
        element.style.transform = 'scale(.65)';
        element.style.transformOrigin = 'top center';
        element.style.margin = '5px auto -25px';
      });
    } catch (error) {
      friendsBox.textContent = 'Could not load friends: ' + error.message;
    }

    const layout = document.querySelector('#home-layout');

    if (window.innerWidth <= 600) {
      layout.style.gridTemplateColumns = '1fr';
    }
  },

  games() {
    app.innerHTML = `
      <div class="box">
        <h1>Games</h1>
        <input id="q" placeholder="Search games">
        <div class="grid" id="list"></div>
      </div>
    `;

    const list = document.querySelector('#list');

    const draw = query => {
      list.innerHTML = games
        .filter(game =>
          game[0].toLowerCase().includes(query.toLowerCase())
        )
        .map(([name, color]) => `
          <div class="thumb" style="background-color:${color}">
            <b>${escapeHTML(name)}</b>
            <p><button>Play</button></p>
          </div>
        `).join('') || 'No games found.';

      list.querySelectorAll('button').forEach(button => {
        button.onclick = () => {
          button.textContent = 'Coming soon';
        };
      });
    };

    document.querySelector('#q').oninput =
      event => draw(event.target.value);

    draw('');
  },

  avatar() {
    if (!me) return login();

    const colors = { ...me.colors };

    app.innerHTML = `
      <div class="box">
        <h1>Avatar</h1>
        <div id="preview">${avatar(colors)}</div>

        ${Object.keys(colors).map(part => `
          <label>
            ${part}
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
          status.textContent = 'Avatar saved!';
        } catch (error) {
          status.textContent = error.message;
        }
      };
    });
  },

  async friends() {
    if (!me) return login();

    app.innerHTML = '<div class="box"><h1>Friends</h1>Loading...</div>';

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
        <p id="err"></p>
      </div>

      <div class="box">
        <h2>Incoming requests</h2>
        ${rows(incoming, request => `
          <p>
            <b>${getNick(request.sender_id)}</b>
            <button data-act="accept" data-id="${request.id}">Accept</button>
            <button data-act="reject" data-id="${request.id}">Reject</button>
          </p>
        `)}
      </div>

      <div class="box">
        <h2>Your friends</h2>
        ${rows(accepted, request => `
          <p><b>${getNick(
            request.sender_id === me.id
              ? request.receiver_id
              : request.sender_id
          )}</b></p>
        `)}
      </div>

      <div class="box">
        <h2>Sent requests</h2>
        ${rows(sent, request => `
          <p>
            <b>${getNick(request.receiver_id)}</b>
            <button data-act="cancel" data-id="${request.id}">Cancel</button>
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
          if (other.id === me.id) throw new Error('You cannot add yourself.');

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

function bindTopLogin() {
  if (!topLogin) return;

  topLogin.hidden = !!me;

  topLogin.onsubmit = async event => {
    event.preventDefault();

    const errorBox = document.querySelector('#top-login-error');
    const button = topLogin.querySelector('button');

    errorBox.textContent = '';
    button.disabled = true;

    const nick = topLogin.elements.nick.value.trim().toLowerCase();
    const password = topLogin.elements.pass.value;

    try {
      if (!/^[a-z0-9_]{3,20}$/.test(nick)) {
        throw new Error('Invalid username.');
      }

      await run(
        db.auth.signInWithPassword({
          email: toAuthEmail(nick),
          password
        })
      );

      await loadMe();

      if (!me) throw new Error('Profile not found.');

      location.hash = 'home';
      await render();
    } catch (error) {
      errorBox.textContent =
        error.message === 'Invalid login credentials'
          ? 'Wrong username or password.'
          : error.message;
    } finally {
      button.disabled = false;
    }
  };
}

function login() {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const monthOptions = months.map((month, index) =>
    '<option value="' + String(index + 1).padStart(2, '0') + '">' +
    month + '</option>'
  ).join('');

  const dayOptions = Array.from({ length: 31 }, (_, index) =>
    '<option value="' + String(index + 1).padStart(2, '0') + '">' +
    (index + 1) + '</option>'
  ).join('');

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from(
    { length: currentYear - 1920 + 1 },
    (_, index) => currentYear - index
  ).map(year => '<option value="' + year + '">' + year + '</option>').join('');

  app.innerHTML = `
    <section class="landing">
      <div class="landing-visual">
        <div class="landing-copy">
          <h1>BETTER18</h1>
          <p>You Make the Game</p>
        </div>
      </div>

      <section class="signup-card">
        <h2>SIGN UP AND START HAVING FUN!</h2>

        <form id="signup-form">
          <label>Username
            <input name="nick" autocomplete="username" minlength="3" maxlength="20"
              pattern="[A-Za-z0-9_]{3,20}" placeholder="Choose a username" required>
          </label>

          <label>Password
            <input name="pass" type="password" autocomplete="new-password"
              minlength="6" placeholder="Create a password" required>
          </label>

          <label>Confirm Password
            <input name="confirm" type="password" autocomplete="new-password"
              minlength="6" placeholder="Confirm your password" required>
          </label>

          <fieldset class="birthday-fields">
            <legend>Birthday</legend>
            <div class="birthday-selects">
              <select name="month" aria-label="Birth month" required>
                <option value="">Month</option>
                ${monthOptions}
              </select>
              <select name="day" aria-label="Birth day" required>
                <option value="">Day</option>
                ${dayOptions}
              </select>
              <select name="year" aria-label="Birth year" required>
                <option value="">Year</option>
                ${yearOptions}
              </select>
            </div>
          </fieldset>

          <fieldset class="gender-fields">
            <legend>Gender</legend>
            <div class="gender-options">
              <label class="gender-option">
                <input type="radio" name="gender" value="male">
                <span aria-hidden="true">♂</span><span>Male</span>
              </label>
              <label class="gender-option">
                <input type="radio" name="gender" value="female">
                <span aria-hidden="true">♀</span><span>Female</span>
              </label>
            </div>
          </fieldset>

          <button type="submit" id="signup-submit">Sign Up</button>
        </form>

        <p class="auth-error" id="signup-error" role="alert"></p>
        <p class="signup-login-note">Already have an account? Log in from the blue bar above.</p>
      </section>
    </section>
  `;

  const form = document.querySelector('#signup-form');
  const errorBox = document.querySelector('#signup-error');
  const button = document.querySelector('#signup-submit');

  form.onsubmit = async event => {
    event.preventDefault();
    errorBox.textContent = '';
    button.disabled = true;

    const nick = form.elements.nick.value.trim().toLowerCase();
    const password = form.elements.pass.value;
    const confirmPassword = form.elements.confirm.value;
    const month = Number(form.elements.month.value);
    const day = Number(form.elements.day.value);
    const year = Number(form.elements.year.value);
    const gender = form.elements.gender.value || null;

    try {
      if (!/^[a-z0-9_]{3,20}$/.test(nick)) {
        throw new Error('Username must be 3-20 characters.');
      }

      if (password.length < 6) {
        throw new Error('Password must contain at least 6 characters.');
      }

      if (password !== confirmPassword) {
        throw new Error('Passwords do not match.');
      }

      if (!month || !day || !year) {
        throw new Error('Please select your birthday.');
      }

      const checkDate = new Date(Date.UTC(year, month - 1, day));

      if (
        checkDate.getUTCFullYear() !== year ||
        checkDate.getUTCMonth() !== month - 1 ||
        checkDate.getUTCDate() !== day
      ) {
        throw new Error('Please enter a valid birthday.');
      }

      const birthday = year + '-' +
        String(month).padStart(2, '0') + '-' +
        String(day).padStart(2, '0');

      const result = await run(
        db.auth.signUp({
          email: toAuthEmail(nick),
          password,
          options: {
            data: { nick }
          }
        })
      );

      if (!result.session || !result.user) {
        throw new Error(
          'Account created but no session was returned. Check Supabase email confirmation settings.'
        );
      }

      await run(
        db.from('profiles')
          .update({ birthday, gender })
          .eq('id', result.user.id)
      );

      await loadMe(result.session);

      if (!me) throw new Error('Profile not found. Check your Supabase trigger.');

      location.hash = 'home';
      await render();
    } catch (error) {
      const messages = {
        'User already registered': 'This username is already taken.',
        'Database error saving new user':
          'Could not create profile. Check your profiles trigger.'
      };

      errorBox.textContent = messages[error.message] || error.message;
    } finally {
      button.disabled = false;
    }
  };
}

async function render() {
  if (!authReady) return;

  bindTopLogin();

  if (userBox) {
    userBox.innerHTML = me
      ? `${escapeHTML(me.nick)} <button id="logout">Log out</button>`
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
    app.textContent = 'Error: ' + error.message;
  }
}

addEventListener('hashchange', render);

db.auth.onAuthStateChange((event, session) => {
  setTimeout(async () => {
    try {
      await loadMe(session);
      authReady = true;
      await render();
    } catch (error) {
      app.textContent = 'Supabase error: ' + error.message;
    }
  }, 0);
});

(async () => {
  try {
    await loadMe();
    authReady = true;
    await render();
  } catch (error) {
    app.textContent = 'Supabase connection error: ' + error.message;
  }
})();
