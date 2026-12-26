function authenticatedShell() {
  app.innerHTML = `
    <div class="classic-ad-wide">
      <div>
        <small>ADVERTISEMENT</small>
        <h2>CREATE YOUR WORLD</h2>
        <span>Build it. Play it. Share it.</span>
      </div>
      <a href="#games">DISCOVER GAMES</a>
    </div>

    <div class="site-layout">
      <aside class="classic-sidebar">
        <b>MY ROBLOX</b>
        <a href="#home">⌂ &nbsp; Home</a>
        <a href="#friends">♧ &nbsp; Friends</a>
        <a href="#games">▦ &nbsp; Games</a>
        <a href="#avatar">♟ &nbsp; Avatar</a>
        <hr>
        <small>BETTER18 CLASSIC</small>
      </aside>

      <main id="page-content" class="classic-main"></main>

      <aside class="classic-right-ads">
        <div class="classic-ad-vertical">
          <small>ADVERTISEMENT</small>
          <div class="poster">
            <b>BUILD</b>
            <strong>YOUR<br>WORLD</strong>
            <span>BETTER18</span>
          </div>
          <a href="#games">Explore games</a>
        </div>
        <div class="classic-ad-small">
          <small>ADVERTISEMENT</small>
          <b>WHAT WILL YOU PLAY?</b>
          <a href="#games">Play now »</a>
        </div>
      </aside>
    </div>

    <style>
      .topbar {
        background:#0055a5!important;
        min-height:50px!important;
        padding:0 3%!important;
        display:flex!important;
        align-items:center!important;
        gap:14px!important;
        flex-wrap:wrap!important;
      }
      .topbar .brand-icon {
        background:#0876c9!important;
        color:white!important;
        border:1px solid #70b8ec!important;
        padding:7px 9px!important;
        font-weight:900!important;
        font-style:italic!important;
      }
      .top-nav {
        display:flex!important;
        gap:0!important;
      }
      .top-nav a {
        color:white!important;
        padding:17px 12px!important;
        font-size:14px!important;
        font-weight:bold!important;
      }
      .top-nav a:hover {background:#0873c5!important}
      #user {margin-left:auto!important;color:white!important}
      #user button {
        margin-left:8px!important;
        padding:6px 10px!important;
        background:#eee!important;
        color:#333!important;
        border:1px solid #aaa!important;
      }

      .classic-ad-wide {
        width:min(1120px,96%);
        min-height:105px;
        margin:14px auto;
        background:#e8f3fb;
        border:1px solid #9dbbd1;
        box-sizing:border-box;
        padding:14px 22px;
        display:flex;
        align-items:center;
        justify-content:space-between;
        color:#17476a;
      }
      .classic-ad-wide small,
      .classic-ad-vertical small,
      .classic-ad-small small {
        font-size:9px;
        color:#888;
        font-weight:bold;
      }
      .classic-ad-wide h2 {
        margin:4px 0;
        color:#145b91;
        font-size:23px;
      }
      .classic-ad-wide span {font-size:12px}
      .classic-ad-wide>a,
      .classic-ad-vertical>a,
      .classic-ad-small>a {
        background:#5b9e36;
        color:white;
        border:1px solid #3c7422;
        padding:8px 12px;
        font-size:11px;
        font-weight:bold;
      }

      .site-layout {
        display:grid;
        grid-template-columns:158px minmax(0,1fr) 160px;
        gap:14px;
        width:min(1120px,96%);
        margin:0 auto 30px;
        align-items:start;
      }
      .classic-sidebar {
        background:#f4f4f4;
        border:1px solid #c8c8c8;
        padding:10px 0;
      }
      .classic-sidebar>b {
        display:block;
        padding:7px 11px;
        color:#777;
        font-size:11px;
        border-bottom:1px solid #ddd;
      }
      .classic-sidebar>a {
        display:block;
        padding:10px 11px;
        color:#176ca5;
        font-size:13px;
        font-weight:bold;
      }
      .classic-sidebar>a:hover {
        background:#e2eef7;
        text-decoration:none;
      }
      .classic-sidebar hr {
        border:0;
        border-top:1px solid #ddd;
        margin:12px 9px;
      }
      .classic-sidebar small {
        padding:0 11px;
        color:#aaa;
        font-size:9px;
      }

      .classic-main {min-width:0}
      .classic-section {
        background:white;
        border:1px solid #c8c8c8;
        margin-bottom:13px;
        padding:12px;
      }
      .classic-greeting {
        font-size:22px;
        margin:0 0 12px;
        color:#333;
      }
      .classic-section-title {
        display:flex;
        justify-content:space-between;
        align-items:center;
        margin:0 0 10px;
        padding-bottom:7px;
        border-bottom:1px solid #ddd;
        font-size:18px;
        color:#333;
      }
      .classic-section-title a {
        font-size:11px;
        font-weight:normal;
      }

      .classic-friends {
        display:flex;
        gap:12px;
        overflow-x:auto;
        padding:3px 1px 9px;
      }
      .classic-friend {
        flex:0 0 78px;
        text-align:center;
        font-size:11px;
        overflow:hidden;
      }
      .classic-friend-avatar {
        height:65px;
        display:grid;
        place-items:center;
        overflow:hidden;
      }
      .classic-friend-avatar .avatar {
        transform:scale(.48);
        margin:-20px auto;
      }

      .classic-game-grid {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:12px;
      }
      .classic-game-card {
        min-width:0;
        font-size:12px;
      }
      .classic-game-image {
        height:105px;
        border:1px solid #aaa;
        display:grid;
        place-items:center;
        color:white;
        text-shadow:1px 1px 2px #333;
        text-align:center;
        padding:5px;
        box-sizing:border-box;
      }
      .classic-game-name {
        display:block;
        margin-top:5px;
        font-weight:bold;
        line-height:1.3;
      }
      .classic-game-meta {
        font-size:10px;
        color:#888;
        margin-top:3px;
      }

      .classic-feed-ad {
        margin:13px 0;
        padding:9px;
        border:1px solid #b8cbd8;
        background:#f1f7fa;
        display:flex;
        align-items:center;
        gap:12px;
      }
      .classic-feed-art {
        width:100px;
        height:60px;
        flex:none;
        background:linear-gradient(135deg,#62a8d7 0 45%,#f0c04e 45% 70%,#75ad62 70%);
        display:grid;
        place-items:center;
        color:white;
        font-weight:bold;
      }
      .classic-feed-ad small {
        display:block;
        color:#888;
        font-size:9px;
      }
      .classic-feed-ad b {
        display:block;
        color:#245a7c;
        font-size:13px;
        margin:3px 0;
      }
      .classic-feed-ad span {
        font-size:11px;
        color:#666;
      }

      .classic-ad-vertical,
      .classic-ad-small {
        background:white;
        border:1px solid #c8c8c8;
        padding:8px;
        text-align:center;
        margin-bottom:12px;
      }
      .poster {
        height:225px;
        margin:7px 0;
        background:linear-gradient(145deg,#1267a7,#65b5d5 55%,#1b4777);
        display:flex;
        flex-direction:column;
        justify-content:center;
        align-items:center;
        gap:9px;
        color:white;
        text-shadow:1px 2px #234;
      }
      .poster b {font-size:13px;letter-spacing:2px}
      .poster strong {font-size:27px;line-height:1.05}
      .poster span {font-size:10px;letter-spacing:2px}
      .classic-ad-vertical>a {
        display:block;
        margin-top:7px;
      }
      .classic-ad-small {
        display:grid;
        gap:8px;
        text-align:left;
      }
      .classic-ad-small b {
        font-size:13px;
        color:#28628c;
      }
      .classic-ad-small>a {text-align:center}

      @media(max-width:850px) {
        .site-layout {grid-template-columns:140px minmax(0,1fr)}
        .classic-right-ads {display:none}
      }
      @media(max-width:560px) {
        .site-layout {grid-template-columns:1fr}
        .classic-sidebar {
          display:flex;
          flex-wrap:wrap;
          padding:4px;
        }
        .classic-sidebar>b,
        .classic-sidebar hr,
        .classic-sidebar small {display:none}
        .classic-sidebar>a {
          flex:1;
          text-align:center;
          padding:9px 4px;
          font-size:11px;
        }
        .classic-game-grid {
          grid-template-columns:repeat(2,minmax(0,1fr));
        }
        .classic-ad-wide {padding:10px}
        .classic-ad-wide h2 {font-size:17px}
      }
    </style>
  `;
}
