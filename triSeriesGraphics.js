/* KWICK KRICK — CONTINENTAL CUP */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  const esc = v => String(v ?? '').replace(/[&<>"']/g,
    c=>({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c]));

  const photos={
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

  const tour=['dubai','chennai','melbourne'];

  const label=v=>
    [...$('venueSelect').options]
    .find(o=>o.value===v)?.textContent.trim()||v;

  const image=v=>
    photos[v]?'url("'+encodeURI(photos[v])+'")':'none';

  const colour=['#2583ed','#f05361','#21bfa0'];

  const visible=el=>
    el&&getComputedStyle(el).display!=='none';

  function install(){

    const host=$('triSeriesSetup');

    if(!host||$('ctHub')||!$('venueSelect'))return;

    /* ==========================================
       CONTINENTAL CUP GRAPHICS
       ========================================== */

    const style=document.createElement('style');

    style.textContent=`

      body.kk-continental {
        background:#071a1d;
        padding:20px clamp(12px,5vw,64px) 60px;
      }

      body.kk-continental::before {
        background-image:
          linear-gradient(180deg,#061c25aa,#071a1d 95%),
          url("FADED DUBAI.jpg");
        opacity:.5;
      }

      body.kk-continental>.kk-legacy-chrome {
        display:none!important;
      }

      body.kk-continental #stumpsHud {
        opacity:.25;
      }

      #triSeriesSetup {
        max-width:1240px;
        margin:0 auto!important;
        padding:0!important;
        border:0!important;
        background:none!important;
        box-shadow:none!important;
        color:#ecf7f1;
      }

      #triSeriesSetup>h2,
      #triSeriesSetup>p {
        display:none!important;
      }

      #triSeriesSetup [hidden] {
        display:none!important;
      }

      #ctHub {
        position:relative;
        isolation:isolate;
        overflow:hidden;
        min-height:300px;
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:22px;
        padding:clamp(22px,5vw,52px);
        border:1px solid #316e6d;
        border-bottom:4px solid #e8c47c;
        border-radius:18px;
        background:
          linear-gradient(90deg,#071c25f5,#092b30b0 60%,#071c2544),
          url("FADED DUBAI.jpg") center/cover;
        box-shadow:0 25px 60px #0004;
      }

      #ctHub h1 {
        font:800 clamp(30px,5vw,58px)/1.1 Orbitron,sans-serif;
        color:#f4f9f5;
        text-align:left;
        margin:12px 0;
        text-shadow:none;
      }

      #ctHub p {
        color:#d5e9e4;
        margin:10px 0;
      }

      .ctEyebrow {
        display:block;
        color:#e8c47c;
        font:800 11px Orbitron,sans-serif;
        letter-spacing:.15em;
      }

      #ctVenueText {
        display:inline-block;
        color:#68efca;
        border:1px solid #68efca55;
        background:#082e2bd9;
        border-radius:6px;
        padding:8px 12px;
        font-size:12px;
        font-weight:800;
      }

      .ctGlobe {
        width:min(40%,310px);
        flex:none;
        filter:drop-shadow(0 0 20px #35d5b64a);
      }

      .ctRoute {
        stroke-dasharray:5 8;
        animation:ctTravel 3s linear infinite;
      }

      @keyframes ctTravel {
        to {
          stroke-dashoffset:-52;
        }
      }

      #ctNotice {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px;
        flex-wrap:wrap;
        margin:14px 0;
        padding:15px 18px;
        background:#112d31;
        border:1px solid #3a6265;
        border-radius:10px;
        color:#d9dcca;
        font-size:13px;
      }

      #triSeriesSetup button {
        background:#16453f;
        color:#e9fff7;
        border:1px solid #489e89;
        border-radius:8px;
        box-shadow:none;
        font-weight:800;
        padding:12px 16px;
        margin:5px 0;
      }

      #triSeriesSetup button:hover:not(:disabled) {
        background:#23635a;
        border-color:#e8c47c;
      }

      #triSeriesSetup button:disabled {
        opacity:.45;
        cursor:not-allowed;
      }

      #triSeriesSetup button.ctStart {
        background:#e8c47c;
        color:#102421;
        border-color:#e8c47c;
        width:100%;
        padding:18px;
        font:800 17px Orbitron,sans-serif;
      }

      #ctVenues,
      #triSeriesTeamsArea:not(:empty),
      #triSeriesTableArea:not(:empty),
      #triSeriesFixtureArea:not(:empty) {
        padding:clamp(16px,3vw,25px);
        margin:18px 0;
        background:#10282d;
        border:1px solid #315b61;
        border-radius:14px;
      }

      #triSeriesSetup h2,
      #triSeriesSetup h3 {
        font-family:Orbitron,Inter,sans-serif;
        color:#ebf7f2;
        text-shadow:none;
      }

      #triSeriesSetup p,
      #triSeriesSetup label {
        color:#b8d4d1;
      }

      #triSeriesSetup input,
      #triSeriesSetup select {
        width:100%;
        max-width:none;
        min-width:0;
        background:#091e24;
        color:white;
        border:1px solid #386b70;
        border-radius:8px;
        padding:11px;
        box-shadow:none;
        margin:8px 0;
      }

      .ctStops {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:12px;
        margin-top:12px;
      }

      .ctStop {
        min-width:0;
        padding:14px;
        background:#17343a;
        border:1px solid #35676c;
        border-radius:10px;
      }

      .ctStop small {
        display:block;
        color:#e8c47c;
        font-weight:800;
        letter-spacing:.1em;
      }

      #triSeriesTeamsArea.ctNames {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:14px;
      }

      #triSeriesTeamsArea.ctNames>h3,
      #triSeriesTeamsArea.ctNames>button {
        grid-column:1/-1;
      }

      #triSeriesTeamsArea.ctNames>br {
        display:none;
      }

      #triSeriesTeamsArea.ctXI {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:12px;
      }

      #triSeriesTeamsArea.ctXI>h2,
      #triSeriesTeamsArea.ctXI>button,
      #triXIMessage {
        grid-column:1/-1;
      }

      #triSeriesTeamsArea.ctXI>div:not(#triXIMessage) {
        padding:18px;
        background:#17343a;
        border:1px solid #35676c;
        border-top:4px solid #e8c47c;
        border-radius:12px;
        min-width:0;
        overflow-wrap:anywhere;
      }

      #triSeriesTeamsArea.ctXI>div>hr {
        display:none;
      }

      #triPlayerList {
        display:grid;
        grid-template-columns:repeat(auto-fill,minmax(185px,1fr));
        gap:7px;
        max-height:60vh;
        overflow:auto;
        padding:10px 4px;
      }

      #triPlayerList button {
        width:100%;
        height:100%;
        text-align:left;
        font-size:12px;
      }

      #triSeriesTableArea {
        overflow:auto;
      }

      #triSeriesTableArea table {
        width:100%;
        border-collapse:collapse;
        background:#0b2229;
        border-color:#386269;
        font-size:13px;
      }

      #triSeriesTableArea th {
        background:#19464b;
        color:#f4d890;
        text-transform:uppercase;
        font-size:11px;
      }

      #triSeriesTableArea td,
      #triSeriesTableArea th {
        padding:12px;
        border-color:#386269;
      }

      #triSeriesTableArea tr:nth-child(2),
      #triSeriesTableArea tr:nth-child(3) {
        background:#174239;
      }

      #triSeriesFixtureArea:has(#ctFixtureCards)>:not(#ctFixtureCards) {
        display:none!important;
      }

      .ctFixtures {
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:14px;
      }

      .ctGame {
        min-width:0;
        overflow:hidden;
        border:1px solid #34666a;
        border-radius:12px;
        background:#102a30;
      }

      .ctGameVenue {
        height:110px;
        display:flex;
        align-items:flex-end;
        padding:14px;
        background-size:cover;
        background-position:center;
        border-bottom:3px solid #e8c47c;
        color:#fff;
        font-weight:800;
      }

      .ctGameBody {
        padding:15px;
      }

      .ctVs {
        display:grid;
        grid-template-columns:1fr 30px 1fr;
        align-items:center;
        gap:5px;
        text-align:center;
        margin:15px 0;
      }

      .ctVs>div {
        min-width:0;
        overflow-wrap:anywhere;
        font-weight:800;
      }

      .ctBadge {
        display:grid;
        place-content:center;
        width:39px;
        height:39px;
        border-radius:7px 7px 14px 14px;
        margin:0 auto 8px;
        font:800 18px Orbitron,sans-serif;
        color:white;
      }

      .ctStatus {
        font-size:10px;
        letter-spacing:.1em;
        color:#a5c0bd;
      }

      .ctFinal {
        margin-top:14px;
        padding:20px;
        border:1px dashed #c0a36a;
        border-radius:12px;
        color:#f3d58b;
        background:#172d2d;
      }

      @media(max-width:760px) {

        .ctGlobe {
          display:none;
        }

        .ctStops,
        #triSeriesTeamsArea.ctNames,
        #triSeriesTeamsArea.ctXI,
        .ctFixtures {
          grid-template-columns:1fr;
        }

        #ctHub {
          min-height:240px;
        }

      }

      @media(prefers-reduced-motion:reduce) {
        .ctRoute {
          animation:none;
        }
      }

    `;

    document.head.append(style);

    /* ==========================================
       INTERNATIONAL TOUR BANNER
       ========================================== */

    const hub=document.createElement('div');

    hub.id='ctHub';

    hub.innerHTML=`

      <div>

        <span class="ctEyebrow">
          KWICK KRICK / INTERNATIONAL SERIES
        </span>

        <h1>THE<br>CONTINENTAL CUP</h1>

        <p>Three teams. Three tour stops. One champion.</p>

        <span id="ctVenueText">DUBAI</span>

      </div>

      <svg class="ctGlobe"
           viewBox="0 0 300 250"
           aria-hidden="true">

        <circle cx="150" cy="125" r="99"
                fill="#0b373c88"
                stroke="#74d9c1"
                stroke-width="1.5"/>

        <ellipse cx="150" cy="125" rx="58" ry="99"
                 fill="none" stroke="#3f9189"/>

        <ellipse cx="150" cy="125" rx="22" ry="99"
                 fill="none" stroke="#3f9189"/>

        <ellipse cx="150" cy="125" rx="99" ry="49"
                 fill="none" stroke="#3f9189"/>

        <path d="M51 125H249 M150 26V224"
              stroke="#3f9189" fill="none"/>

        <path class="ctRoute"
              d="M35 151Q96 -10 155 62T265 170"
              stroke="#f4d18a"
              stroke-width="3"
              fill="none"/>

        <g fill="#f4d18a"
           stroke="#fff1c3"
           stroke-width="1.5">

          <circle cx="35" cy="151" r="6"/>
          <circle cx="155" cy="62" r="6"/>
          <circle cx="265" cy="170" r="6"/>

        </g>

        <g font-family="Inter,sans-serif"
           font-size="10"
           fill="#ffdf9e"
           font-weight="700">

          <text x="20" y="174">01</text>
          <text x="145" y="47">02</text>
          <text x="258" y="191">03</text>

        </g>

      </svg>

    `;

    host.prepend(hub);

    const notice=document.createElement('div');

    notice.id='ctNotice';

    notice.innerHTML=
      '<strong>DEVELOPMENT PREVIEW</strong>'+
      '<span>Team setup, planned venues and fixtures · Match results and final qualification pending</span>';

    hub.after(notice);

    const start=host.querySelector(
      'button[onclick="createTriSeries()"]'
    );

    if(!start)return;

    start.textContent='CREATE CONTINENTAL CUP';

    start.classList.add('ctStart');

    /* ==========================================
       TOUR VENUE SELECTION
       ========================================== */

    const venues=document.createElement('div');

    venues.id='ctVenues';
    venues.hidden=true;

    venues.innerHTML=`

      <span class="ctEyebrow">
        TOUR ITINERARY / 01–03
      </span>

      <h3>Choose your planned tour stops</h3>

      <div class="ctStops"></div>

    `;

    start.after(venues);

    for(let i=0;i<3;i++){

      const card=document.createElement('label');

      card.className='ctStop';

      card.innerHTML=
        '<small>STOP 0'+(i+1)+'</small>';

      const select=document.createElement('select');

      for(const o of $('venueSelect').options){

        const opt=document.createElement('option');

        opt.value=o.value;
        opt.textContent=o.textContent;

        select.append(opt);

      }

      select.value=tour[i];

      select.addEventListener('change',()=>{

        tour[i]=select.value;

        hero();
        decorate();

      });

      card.append(select);

      venues.querySelector('.ctStops').append(card);

    }

    /* ==========================================
       ROTATING STADIUM BACKGROUNDS
       ========================================== */

    let stop=0;

    function hero(){

      const v=tour[stop%3];

      hub.style.backgroundImage=
        'linear-gradient(90deg,#071c25f5,#092b30b0 60%,#071c2544),'+
        image(v);

      $('ctVenueText').textContent=
        'STOP 0'+(stop%3+1)+' / '+label(v);

    }

    hero();

    setInterval(()=>{

      if(visible(host)){
        stop++;
        hero();
      }

    },3000);

    /* ==========================================
       PLAYER SEARCH
       ========================================== */

    function filter(){

      const input=$('ctSearch');
      const list=$('triPlayerList');

      if(!input||!list)return;

      const q=input.value.trim().toLowerCase();

      [...list.children].forEach(c=>{

        c.hidden=!c.textContent
          .toLowerCase()
          .includes(q);

      });

    }

    /* ==========================================
       CONTINENTAL CUP FIXTURE CARDS
       ========================================== */

    function fixtures(){

      const root=$('triSeriesFixtureArea');

      if(
        !root||
        typeof triSeriesFixtures==='undefined'||
        !triSeriesFixtures.length
      )return;

      let cards=$('ctFixtureCards');

      if(!cards){

        cards=document.createElement('div');
        cards.id='ctFixtureCards';

        root.append(cards);

      }

      const badge=t=>{

        const i=triSeriesTeams.indexOf(t);

        return '<div class="ctBadge" style="background:'+
          colour[i%3]+'">'+
          String.fromCharCode(65+i)+'</div>';

      };

      cards.innerHTML=`

        <span class="ctEyebrow">TOUR SCHEDULE</span>

        <h2>CONTINENTAL CUP FIXTURES</h2>

        <p>Planned venues · 6 league matches · Top 2 final planned</p>

        <div class="ctFixtures">

          ${triSeriesFixtures.map((f,i)=>{

            const v=tour[i%3];

            return `

              <div class="ctGame">

                <div class="ctGameVenue"
                     data-venue="${esc(v)}">

                  STOP 0${i%3+1} / ${esc(label(v))}

                </div>

                <div class="ctGameBody">

                  <span class="ctEyebrow">
                    MATCH ${String(i+1).padStart(2,'0')}
                  </span>

                  <div class="ctVs">

                    <div>
                      ${badge(f.teamA)}
                      ${esc(f.teamA.name)}
                    </div>

                    <span>VS</span>

                    <div>
                      ${badge(f.teamB)}
                      ${esc(f.teamB.name)}
                    </div>

                  </div>

                  <span class="ctStatus">

                    ${f.played
                      ?'COMPLETED'
                      :'SCHEDULED / DEVELOPMENT PREVIEW'}

                  </span>

                </div>

              </div>

            `;

          }).join('')}

        </div>

        <div class="ctFinal">

          <span class="ctEyebrow">
            MATCH 07 / GRAND FINAL
          </span>

          <h3>QUALIFIERS TBD</h3>

          <p>
            Final qualification will be enabled with match-result integration.
          </p>

        </div>

      `;

      cards.querySelectorAll('.ctGameVenue').forEach(el=>{

        el.style.backgroundImage=
          'linear-gradient(0deg,#061c24de,transparent),'+
          image(el.dataset.venue);

      });

    }

    /* ==========================================
       INTERFACE UPDATES
       ========================================== */

    function decorate(){

      contentObserver.disconnect();
      visibilityObserver.disconnect();

      try{

        const open=visible(host);

        document.body.classList.toggle(
          'kk-continental',open
        );

        if(!open)return;

        const area=$('triSeriesTeamsArea');

        venues.hidden=!(
          typeof triSeriesStarted!=='undefined'&&
          triSeriesStarted
        );

        area.classList.toggle(
          'ctNames',!!$('triTeamName1')
        );

        area.classList.toggle(
          'ctXI',!!$('triXIMessage')
        );

        const list=$('triPlayerList');

        if(list&&!$('ctSearch')){

          const search=document.createElement('input');

          search.id='ctSearch';
          search.type='search';
          search.placeholder='Search players...';

          list.before(search);

          search.addEventListener('input',filter);

        }

        filter();
        fixtures();

      }

      finally{

        contentObserver.observe(host,{
          childList:true,
          subtree:true
        });

        visibilityObserver.observe(host,{
          attributes:true,
          attributeFilter:['style']
        });

      }

    }

    const contentObserver=
      new MutationObserver(decorate);

    const visibilityObserver=
      new MutationObserver(decorate);

    decorate();

  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',install);
  }
  else{
    install();
  }

})();
