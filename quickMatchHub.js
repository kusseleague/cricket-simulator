/* ==========================================
   KWICK KRICK — QUICK MATCH EXPERIENCE
   ========================================== */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const photos = {
    chandigarh:'FADED CHANDIGARH.jpeg',
    chennai:'FADED CHENNAI.jpg',
    hyderabad:'FADED HYDERABAD.jpg',
    bengaluru:'FADED BENGALURU.jpg',
    kolkata:'FADED KOLKATA.png',
    mumbai:'FADED MUMBAI.jpeg',
    brisbane:'BRISBANE FADED.jpg',
    napoli:'FADED NAPOLI (1).jpeg',
    birmingham:'FADED BIRMINGHAM.jpg',
    london:'FADED LORDS.jpg',
    manchester:'OLD TRAFFORD FADED (1).jpg',
    adelaide:'FADED SYDNEY.jpeg',
    sydney:'Gemini_Generated_Image_s1dhdds1dhdds1dh.jpg',
    melbourne:'FADED MELBOURNE.jpg',
    abudhabi:'FADED ABU DHABI.jpg',
    dubai:'FADED DUBAI.jpg',
    milano:'FADED MILANO.jpg',
    londonoval:'FADED LONDON OVAL.png',
    capetown:'capetownevening.webp',
    johannesburg:'johannesburgstadium.jpg',
    harare:'harare.webp',
     guyana:'Guyana.png',
florida:'florida.avif',
losangeles:'LOS ANGELES.png',
amsterdam:'AMSTERDAM.png',
    auckland:'FADED AUCKLAND.png',
    newyork:'NEWYORKFADED.jpg',
    gospeloak:'gospeloak.jpeg.jpeg',
    vale:'springvale.jpeg'
  };

  let names = ['Team A','Team B'];
  let logos = ['', ''];
  let draftStarted = false;
  let formerVenue = null;

  const idx = side => side === 'A' ? 0 : 1;

  const active = () =>
    document.body.classList.contains('kk-quick-mode');

  const visible = el =>
    el && getComputedStyle(el).display !== 'none';

  const top = () =>
    window.scrollTo({top:0,behavior:'instant'});

  const squad = side => side === 'A' ? teamA : teamB;

  const name = side => names[idx(side)];

  const photo = id =>
    photos[id] ? 'url("' + encodeURI(photos[id]) + '")' : 'none';

  const stadium = id =>
    [...$('venueSelect').options]
      .find(o => o.value === id)?.textContent.trim() || id;

  const badge = side =>
    '<b class="qqBadge '+side.toLowerCase()+'">'+
    (logos[idx(side)]
      ? '<img alt="" src="'+esc(logos[idx(side)])+'">'
      : side)+'</b>';

  function clearLogos(){
    logos.forEach(u=>{
      if(u) URL.revokeObjectURL(u);
    });
    logos=['',''];
  }

  function leaveQuick(){
    if(formerVenue!==null){
      $('venueSelect').value=formerVenue;
      applyVenueTheme(formerVenue);
      formerVenue=null;
    }
    document.body.classList.remove('kk-quick-mode');
  }

  function hook(n,fn){
    const original=window[n];

    if(typeof original!=='function') return;

    window[n]=function(...args){
      return fn(original.bind(this),args);
    };
  }

  function stage(which){
    $('qqHome').hidden=which!=='home';
    $('qqSetup').hidden=which!=='setup';

    $('teamSelection').style.display=
      which==='squads'?'block':'none';

    top();
  }

  function preview(){
    const v=$('qqVenue').value;

    $('qqVenuePreview').style.backgroundImage=photo(v);
    $('qqVenueName').textContent=stadium(v);

    applyVenueTheme(v);
  }

  function renderRosters(){
    if(!active())return;

    for(const side of ['A','B']){
      const xi=squad(side);

      $('qqTeam'+side).textContent=name(side);

      $('qqCard'+side)
        .querySelector('.qqBadge').outerHTML=badge(side);

      $('team'+side+'List').innerHTML=
        '<div class="qqCount">'+
        xi.length+'/11 PLAYERS · '+
        countEligibleBowlers(xi)+'/5 BOWLERS</div>'+

        xi.map((p,i)=>
          '<div class="qqPlayer">'+
          '<span>'+String(i+1).padStart(2,'0')+'</span>'+
          '<strong>'+esc(p.name)+'</strong>'+
          '<small>'+esc(p.role)+'</small>'+
          '<button type="button" data-qq-remove="'+
          side+':'+i+'">×</button></div>'
        ).join('');
    }
  }

  function stadiumHero(host,type){
    let hero=host.querySelector('.qqMatchHero');

    if(!hero){
      hero=document.createElement('div');
      hero.className='qqMatchHero';
      host.prepend(hero);
    }

    const v=$('venueSelect').value;

    hero.style.backgroundImage=
      'linear-gradient(0deg,#080f1ae8,transparent 80%),'+photo(v);

    hero.innerHTML=
      '<span class="qqEyebrow">'+type+'</span>'+
      '<h2>'+esc(stadium(v))+'</h2>'+
      '<div class="qqVersus">'+
      badge('A')+esc(names[0])+
      '<small>VS</small>'+
      badge('B')+esc(names[1])+'</div>';
  }

  function install(){

    const host=$('stumpsOneVsOne');
    const selection=$('teamSelection');

    if(!host||!selection||$('qqUI'))return;

    /* ==========================================
       VISUAL DESIGN
       ========================================== */

    const style=document.createElement('style');

    style.textContent=`

      body.kk-quick-mode {
        padding:20px clamp(14px,4vw,64px) 60px;
        background:#081016;
      }

      body.kk-quick-mode::before {
        background-image:
          linear-gradient(180deg,#050910a8,#081016 95%),
          var(--stadium-image);
        opacity:.42;
      }

      body.kk-quick-mode #stumpsHud {
        opacity:.30;
      }

      body.kk-quick-mode>.kk-legacy-chrome {
        display:none!important;
      }

      body.kk-quick-mode #stumpsOneVsOne {
        max-width:1240px;
        margin:auto;
        background:none;
        border:0;
        padding:0;
        box-shadow:none;
      }

      #qqUI [hidden] {
        display:none!important;
      }

      #qqUI {
        font-family:Inter,"Segoe UI",sans-serif;
        color:#f1f4fa;
      }

      #qqUI h1,#qqUI h2,#qqUI h3,#qqUI p {
        margin:0;
        color:inherit;
        text-shadow:none;
      }

      #qqUI h1,#qqUI h2,.qqMatchHero h2 {
        font-family:Orbitron,sans-serif;
        font-weight:800;
        line-height:1.12;
      }

      #qqUI h1 {
        font-size:clamp(30px,5vw,56px);
        text-align:left;
      }

      #qqUI h2 {
        font-size:clamp(22px,3vw,30px);
      }

      #qqUI p {
        color:#aebaca;
        font-size:14px;
      }

      .qqEyebrow {
        display:block;
        font:700 11px Orbitron,sans-serif;
        letter-spacing:.17em;
        color:#f6ba4b;
      }

      #qqUI .qqBar {
        display:flex;
        justify-content:space-between;
        gap:12px;
        border-bottom:1px solid #34465a;
        padding:12px 0;
        margin-bottom:22px;
      }

      #qqUI .qqBanner {
        min-height:300px;
        position:relative;
        isolation:isolate;
        overflow:hidden;
        display:flex;
        flex-direction:column;
        justify-content:center;
        gap:14px;
        padding:clamp(22px,5vw,58px);
        border:1px solid #34465a;
        border-bottom:4px solid #f6ba4b;
        border-radius:16px;
        background:#101a26;
        transition:border-color .3s;
      }

      #qqUI .qqSlide {
        position:absolute;
        inset:0;
        z-index:-1;
        background-size:cover;
        background-position:center;
      }

      #qqUI .qqSlide:after {
        content:"";
        position:absolute;
        inset:0;
        background:linear-gradient(
          90deg,#08101dec,#08101d8c 65%,#08101d19
        );
      }

      #qqUI .qqPanel,
      #qqUI #teamSelection {
        padding:clamp(18px,3vw,28px);
        margin:16px 0;
        background:#111c28;
        border:1px solid #34465a;
        border-radius:14px;
        box-shadow:none;
      }

      #qqUI .qqButton {
        background:#f6ba4b;
        color:#101824;
        border:1px solid #f6ba4b;
        border-radius:9px;
        padding:13px 18px;
        font-weight:800;
        box-shadow:none;
        margin:0;
      }

      #qqUI .qqGhost {
        background:#142334;
        color:#e1e7ef;
        border-color:#34465a;
      }

      #qqUI .qqStart {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:16px;
        width:100%;
        background:linear-gradient(
          110deg,#1d2e40,#111b28
        );
        border:1px solid #34465a;
        color:white;
        font:800 22px Orbitron,sans-serif;
        text-align:left;
        padding:28px;
        border-radius:12px;
        margin:16px 0;
      }

      #qqUI .qqStart:hover {
        border-color:#f6ba4b;
      }

      #qqUI .qqStart small {
        display:block;
        color:#aebaca;
        font:500 13px Inter,sans-serif;
        margin-top:8px;
      }

      #qqUI .qqSection {
        display:flex;
        justify-content:space-between;
        gap:12px;
        align-items:center;
        flex-wrap:wrap;
        margin-bottom:18px;
      }

      #qqUI .qqPreview {
        height:clamp(160px,30vh,300px);
        border-radius:12px;
        border-bottom:4px solid var(--accent);
        margin:13px 0;
        background-size:cover;
        background-position:center;
        display:flex;
        align-items:flex-end;
        overflow:hidden;
      }

      #qqUI .qqPreview strong {
        width:100%;
        padding:20px;
        background:linear-gradient(
          0deg,#070d16e8,transparent
        );
        font:800 25px Orbitron,sans-serif;
        color:#fff;
      }

      #qqUI input,#qqUI select {
        width:100%;
        margin:6px 0 12px;
        padding:12px;
        border-radius:8px;
        background:#0b1521;
        border:1px solid #3a4b61;
        color:#fff;
        font:inherit;
        box-shadow:none;
        max-width:none;
      }

      #qqUI input[type=file] {
        font-size:12px;
        padding:8px;
      }

      #qqUI .qqGrid {
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:14px;
        margin:18px 0;
      }

      #qqUI .qqTeam {
        min-width:0;
        background:#142333;
        border:1px solid #34465a;
        border-radius:12px;
        padding:18px;
      }

      #qqUI .qqTeam h3 {
        font:800 19px Orbitron,sans-serif;
        margin-bottom:12px;
        overflow-wrap:anywhere;
      }

      .qqBadge {
        display:inline-grid;
        place-items:center;
        width:46px;
        height:46px;
        border-radius:7px 7px 14px 14px;
        color:#fff;
        flex:none;
        font:800 18px Orbitron,sans-serif;
        vertical-align:middle;
        margin-right:10px;
      }

      .qqBadge img {
        width:100%;
        height:100%;
        object-fit:contain;
        border-radius:inherit;
      }

      .qqBadge.a {
        background:#287ef4;
        border:1px solid #8ccaff;
      }

      .qqBadge.b {
        background:#eb404c;
        border:1px solid #ffa9ae;
      }

      #qqUI .qqCount {
        color:#f6d087;
        font-size:11px;
        font-weight:800;
        letter-spacing:.08em;
        margin:12px 0;
      }

      #qqUI .qqPlayer {
        display:grid;
        grid-template-columns:25px 1fr auto 26px;
        align-items:center;
        gap:6px;
        padding:9px 0;
        border-bottom:1px solid #304355;
        font-size:12px;
      }

      #qqUI .qqPlayer small,
      #qqUI .qqPlayer span {
        color:#aab9ca;
      }

      #qqUI .qqPlayer button {
        background:#23364b;
        color:white;
        border:0;
        font-size:18px;
        padding:2px;
        margin:0;
        box-shadow:none;
      }

      #qqUI .qqFoot {
        display:flex;
        justify-content:space-between;
        gap:12px;
        align-items:center;
        margin-top:20px;
        flex-wrap:wrap;
      }

      #qqError {
        color:#ffadad!important;
        margin:10px 0;
      }

      body.kk-quick-mode #matchSetup,
      body.kk-quick-mode #matchArea {
        max-width:1240px;
        margin:0 auto 20px;
        padding:0;
        overflow:hidden;
        border-radius:18px;
        border:1px solid var(--accent);
        background:linear-gradient(
          145deg,
          color-mix(in srgb,var(--glow) 60%,#111724),
          #080d16
        );
      }

      body.kk-quick-mode #matchSetup>h2,
      body.kk-quick-mode #matchArea>h2,
      body.kk-quick-mode #stumpsLogoMatchup,
      body.kk-quick-mode #matchSetup>.kkOldToss {
        display:none!important;
      }

      .qqMatchHero {
        min-height:330px;
        display:flex;
        flex-direction:column;
        justify-content:flex-end;
        gap:12px;
        background-size:cover;
        background-position:center;
        padding:30px;
        border-bottom:4px solid var(--accent);
      }

      .qqMatchHero .qqEyebrow {
        color:white;
        margin-bottom:auto;
      }

      .qqMatchHero h2 {
        font-size:clamp(25px,5vw,46px);
        color:white;
        margin:0;
        text-shadow:0 2px 15px #000;
      }

      .qqVersus {
        display:flex;
        align-items:center;
        flex-wrap:wrap;
        gap:10px;
        color:#fff;
        font-weight:800;
      }

      .qqVersus small {
        color:#aebaca;
      }

      body.kk-quick-mode #matchSetup {
        padding-bottom:22px;
        text-align:center;
      }

      body.kk-quick-mode #batBowlChoice {
        padding:22px 12px 0;
      }

      body.kk-quick-mode #matchSetup button,
      body.kk-quick-mode #matchArea button {
        background:#142334;
        color:#fff;
        border-color:var(--accent);
        box-shadow:none;
      }

      body.kk-quick-mode #scoreboard {
        background:none;
        border:0;
        max-width:none;
        margin:0;
        padding:24px;
      }

      body.kk-quick-mode .stumpsMatchControls {
        padding:16px 24px;
        flex-wrap:wrap;
      }

      body:not(.kk-quick-mode) .qqMatchHero {
        display:none!important;
      }

      @media(max-width:760px){
        #qqUI .qqGrid {
          grid-template-columns:1fr;
        }
        .qqMatchHero {
          min-height:240px;
          padding:20px;
        }
      }

    `;

    document.head.append(style);

    /* ==========================================
       QUICK MATCH HOME AND SETUP
       ========================================== */

    const original=[...host.children];

    const ui=document.createElement('div');

    ui.id='qqUI';

    ui.innerHTML=`

      <div class="qqBar">
        <span class="qqEyebrow">
          KWICK KRICK / QUICK MATCH
        </span>
        <span class="qqEyebrow">1 VS 1</span>
      </div>

      <div id="qqHome">

        <div class="qqBanner">

          <span class="qqEyebrow">
            EXHIBITION / 01
          </span>

          <h1>QUICK MATCH<br>CONTROL CENTRE</h1>

          <p>Two teams. One stadium. Twenty overs each.</p>

        </div>

        <button class="qqStart"
                type="button"
                data-qq-action="setup">

          <span>
            CREATE QUICK MATCH

            <small>
              Choose your stadium and build two Playing XIs.
            </small>
          </span>

          <span>›</span>

        </button>

      </div>

      <div id="qqSetup" hidden class="qqPanel">

        <div class="qqSection">

          <div>
            <span class="qqEyebrow">
              01 / MATCH SETUP
            </span>
            <h2>Choose your ground</h2>
          </div>

          <button class="qqButton qqGhost"
                  data-qq-action="home">
            ← Back
          </button>

        </div>

        <select id="qqVenue"></select>

        <div class="qqPreview" id="qqVenuePreview">
          <strong id="qqVenueName"></strong>
        </div>

        <div class="qqGrid">

          <div class="qqTeam">

            <b class="qqBadge a">A</b> HOME TEAM

            <input id="qqNameA"
                   value="Team A"
                   maxlength="50">

            <small>Optional team logo</small>

            <input id="qqLogoA"
                   type="file"
                   accept="image/png,image/jpeg,image/webp">

          </div>

          <div class="qqTeam">

            <b class="qqBadge b">B</b> AWAY TEAM

            <input id="qqNameB"
                   value="Team B"
                   maxlength="50">

            <small>Optional team logo</small>

            <input id="qqLogoB"
                   type="file"
                   accept="image/png,image/jpeg,image/webp">

          </div>

        </div>

        <p id="qqError" role="alert"></p>

        <button class="qqButton"
                data-qq-action="squads">
          NEXT: PLAYING XIs →
        </button>

      </div>

      <div id="qqLegacy" hidden></div>

    `;

    host.prepend(ui);

    for(const el of original){
      if(el!==selection)$('qqLegacy').append(el);
    }

    /* ==========================================
       EXISTING PLAYER SELECTION CONTROLS
       ========================================== */

    const controls={};

    for(const side of ['A','B']){

      controls[side]=[
        $('stumpsSearch'+side),
        $('stumpsSearchCount'+side),
        $('playerSelect'+side),
     selection.querySelector(
  `button[onclick="addPlayerToTeam('${side}')"]`
),
        $('team'+side+'List')
      ].filter(Boolean);

    }

    const confirmButton=selection.querySelector(
      'button[onclick="confirmTeams()"]'
    );

    const message=$('teamConfirmMessage');

    selection.innerHTML=`

      <div class="qqSection">

        <div>
          <span class="qqEyebrow">
            02 / PLAYING XIs
          </span>
          <h2>Build both teams</h2>
          <p>11 players and at least five eligible bowlers per XI.</p>
        </div>

        <button class="qqButton qqGhost"
                data-qq-action="setup">
          ← Match setup
        </button>

      </div>

      <div class="qqGrid">

        <div class="qqTeam" id="qqCardA">
          <b class="qqBadge a">A</b>
          <h3 id="qqTeamA"></h3>
        </div>

        <div class="qqTeam" id="qqCardB">
          <b class="qqBadge b">B</b>
          <h3 id="qqTeamB"></h3>
        </div>

      </div>

      <div class="qqFoot" id="qqConfirm"></div>

    `;

    for(const side of ['A','B']){

      $('qqCard'+side).append(...controls[side]);

      const add=controls[side].find(
        e=>e.tagName==='BUTTON'
      );

      if(add)add.classList.add('qqButton','qqGhost');

    }

    if(confirmButton){
      confirmButton.textContent='CONFIRM XIs → TOSS';
      confirmButton.classList.add('qqButton');
      $('qqConfirm').append(confirmButton);
    }

    if(message)$('qqConfirm').append(message);

    ui.append(selection);

    for(const o of $('venueSelect').options){

      const opt=document.createElement('option');

      opt.value=o.value;
      opt.textContent=o.textContent;

      $('qqVenue').append(opt);

    }

    $('qqVenue').value=$('venueSelect').value;
    $('qqVenue').addEventListener('change',preview);

    /* ==========================================
       CUSTOM TEAM LOGOS
       ========================================== */

    for(const side of ['A','B']){

      $('qqLogo'+side).addEventListener('change',e=>{

        const file=e.target.files[0];
        const i=idx(side);

        if(!file)return;

        if(
          !/^image\/(png|jpeg|webp)$/.test(file.type)||
          file.size>2*1024*1024
        ){
          e.target.value='';
          alert('Choose a PNG, JPG or WebP image under 2 MB.');
          return;
        }

        if(logos[i])URL.revokeObjectURL(logos[i]);

        logos[i]=URL.createObjectURL(file);

        $('qqLogo'+side).parentElement
          .querySelector('.qqBadge').outerHTML=badge(side);

      });

    }

    /* ==========================================
       THREE-SECOND STADIUM SWIPE
       ========================================== */

    const slides=[
      ['mumbai','#2583ed'],
      ['chennai','#facc15'],
      ['chandigarh','#e53935'],
      ['kolkata','#a020f0'],
      ['dubai','#c9a05a'],
      ['melbourne','#24d17b'],
      ['johannesburg','#bfff00'],
      ['milano','#8b4545']
    ];

    let slideIndex=0;
    const banner=ui.querySelector('.qqBanner');

    slides.forEach(([v])=>{
      const img=new Image();
      img.src=photos[v];
    });

    function swipe(){

      const [v,colour]=slides[
        slideIndex++%slides.length
      ];

      const layer=document.createElement('div');

      layer.className='qqSlide';
      layer.style.backgroundImage=photo(v);

      banner.style.borderBottomColor=colour;

      const old=banner.querySelectorAll('.qqSlide');

      banner.append(layer);

      if(
        !matchMedia('(prefers-reduced-motion: reduce)').matches&&
        old.length&&layer.animate
      ){
        layer.animate(
          [
            {transform:'translateX(100%)'},
            {transform:'translateX(0)'}
          ],
          {duration:330,easing:'ease-out'}
        );
      }

      setTimeout(()=>{
        old.forEach(x=>x.remove());
      },350);

    }

    swipe();

    setInterval(()=>{
      if(active()&&!$('qqHome').hidden)swipe();
    },3000);

    /* ==========================================
       NAVIGATION
       ========================================== */

    ui.addEventListener('click',e=>{

      const b=e.target.closest('button');

      if(!b)return;

      if(b.dataset.qqAction==='home'){
        stage('home');
      }

      if(b.dataset.qqAction==='setup'){
        $('qqError').textContent='';
        preview();
        stage('setup');
      }

      if(b.dataset.qqAction==='squads'){

        const proposed=[
          $('qqNameA').value.trim(),
          $('qqNameB').value.trim()
        ];

        if(
          proposed.some(n=>!n||/[<>"\x00-\x1f]/.test(n))||
          proposed[0].toLowerCase()===proposed[1].toLowerCase()
        ){

          $('qqError').textContent=
            'Enter two different valid team names.';

          return;
        }

        names=proposed;

        $('venueSelect').value=$('qqVenue').value;

        applyVenueTheme($('qqVenue').value);

        if(!draftStarted){
          startTeamSelection();
          draftStarted=true;
        }

        stage('squads');
        renderRosters();

      }

      if(b.dataset.qqRemove){

        const [side,i]=b.dataset.qqRemove.split(':');

        squad(side).splice(Number(i),1);

        displaySelectedTeams();

      }

    });

    hook('kkOpenMode',(original,args)=>{

      if(active())leaveQuick();

      const result=original(...args);

      document.body.classList.toggle(
        'kk-quick-mode',
        args[0]==='1vs1'
      );

      if(args[0]==='1vs1'){

        formerVenue=$('venueSelect').value;
        draftStarted=false;

        clearLogos();

        for(const side of ['A','B']){

          $('qqLogo'+side).value='';

          $('qqLogo'+side).parentElement
            .querySelector('.qqBadge').outerHTML=badge(side);

          if($('stumpsSearch'+side)){
            $('stumpsSearch'+side).value='';
          }

        }

        $('qqNameA').value='Team A';
        $('qqNameB').value='Team B';
        $('qqVenue').value=$('venueSelect').value;

        stage('home');

      }

      return result;

    });

    hook('kkReturnToMenu',(original,args)=>{

      if(
        active()&&
        (
          visible($('matchArea'))&&!matchOver||
          visible($('matchSetup'))
        )
      ){

        if(!confirm('Leave this quick match? Progress will be lost.')){
          return;
        }

      }

      const result=original(...args);

      if(active()){
        matchOver=true;
        leaveQuick();
      }

      return result;

    });

    hook('kkOpenSuperOver',(original,args)=>{

      if(active())leaveQuick();

      return original(...args);

    });

    hook('displaySelectedTeams',(original,args)=>{

      const result=original(...args);

      renderRosters();

      return result;

    });

    /* ==========================================
       MATCH TOSS
       ========================================== */

    hook('confirmTeams',(original,args)=>{

      const result=original(...args);

      if(active()&&visible($('matchSetup'))){

        host.style.display='none';

        stadiumHero($('matchSetup'),'03 / MATCH TOSS');

       $('batBowlChoice').innerHTML = `
  <p>Who won the toss?</p>
  <button onclick="tossWinner('A')">${esc(names[0])}</button>
  <button onclick="tossWinner('B')">${esc(names[1])}</button>
  <button onclick="randomToss()">🎲 Random Toss</button>
`;

        top();

      }

      return result;

    });

    hook('tossWinner',(original,args)=>{

      const result=original(...args);

      if(active()){

        const heading=$('batBowlChoice').querySelector('h3');

        if(heading){

          heading.textContent=
            '🪙 '+name(args[0])+' won the toss!';

        }

      }

      return result;

    });

    /* ==========================================
       LIVE MATCH
       ========================================== */

    hook('startMatch',(original,args)=>{

      if(active()&&currentTournamentFixtureIndex===null){

        currentFirstInningsTeam={
          name:battingTeam===teamA?names[0]:names[1],
          players:battingTeam
        };

        currentSecondInningsTeam={
          name:battingTeam===teamA?names[1]:names[0],
          players:bowlingTeam
        };

      }

      const result=original(...args);

      if(active()&&visible($('matchArea'))){

        stadiumHero($('matchArea'),'LIVE / QUICK MATCH');

        top();

      }

      return result;

    });

    /* ==========================================
       MATCH RESULT AND REMATCH
       ========================================== */

    hook('finishMatch',(original,args)=>{

      const quick=
        active()&&currentTournamentFixtureIndex===null;

      const matchVenue=$('venueSelect').value;

      if(quick&&formerVenue!==null){
        $('venueSelect').value=formerVenue;
      }

      let result;

      try{
        result=original(...args);
      }
      finally{
        if(quick)$('venueSelect').value=matchVenue;
      }

      if(active()&&matchOver&&visible($('matchArea'))){

        const board=$('scoreboard');

        if(firstInningsScore===args[1]){

          const heading=board.querySelector('h3');

          if(heading)heading.textContent='🤝 MATCH TIED';

        }

        if(!board.querySelector('#qqRematch')){

          const b=document.createElement('button');

          b.id='qqRematch';
          b.textContent='NEW QUICK MATCH';

          b.onclick=()=>kkOpenMode('1vs1');

          board.append(b);

        }

      }

      return result;

    });

    stage('home');

  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',install);
  }
  else{
    install();
  }

})();
