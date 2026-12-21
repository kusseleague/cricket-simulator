/* KWICK KRICK — TOURNAMENT HUB
   Presentation + tournament workflow.
   No changes to match probabilities. */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  const esc = v => String(v ?? '').replace(
    /[&<>"']/g,
    c => ({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c])
  );

  const colours = [
    '#287ef4',
    '#eb404c',
    '#24be71',
    '#f0c72e',
    '#e64fbc',
    '#23cbbd',
    '#151923',
    '#f5f7fa'
  ];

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
    entebbe:'UGANDA.png',
    auckland:'FADED AUCKLAND.png',
    newyork:'NEWYORKFADED.jpg',
    gospeloak:'gospeloak.jpeg.jpeg',
    vale:'springvale.jpeg'
  };

  let screen = 'home';
  let step = 1;
  let tab = 'fixtures';
  let filter = 'all';

  let pool = [];
let playoffVenuePlan = {};
  let draftPool = new Set();
  let groupFormat = 'oneOff';
  let playoff = 'top4';

  let draftNames = Array(8).fill('');
  let vipUnlocked = false;
  let creating = false;

  const present = el =>
    el && getComputedStyle(el).display !== 'none';

  const teams = () =>
    typeof tournamentTeams !== 'undefined' ? tournamentTeams : [];

  const fixtures = () =>
    typeof tournamentFixtures !== 'undefined' ? tournamentFixtures : [];

  const mode = () =>
    document.body.classList.contains('kk-tournament-mode');

  const options = () =>
    [...($('venueSelect')?.options || [])]
      .map(o => [o.value, o.textContent.trim()]);

  const venueLabel = key =>
    options().find(([id]) => id === key)?.[1]
      || key
      || 'Venue not assigned';

  const image = key =>
    photos[key] ? encodeURI(photos[key]) : '';

  const knownPool = values =>
    [...new Set(Array.isArray(values) ? values : [])]
      .filter(x => options().some(([id]) => id === x));

  const scrollTop = () =>
    window.scrollTo({top:0,behavior:'instant'});

  // =====================================
  // DEFAULT TEAM LOGOS
  // =====================================

  function badge(index, name='') {

    const i = ((index % colours.length) + colours.length) % colours.length;

    const color = colours[i];
    const outline = i === 6 ? '#8292a6' : color;
    const ink = [3,7].includes(i) ? '#0b1220' : '#fff';

    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="92" height="92" viewBox="0 0 92 92">'+
      '<path d="M46 4 83 17v28c0 20-17 34-37 43C26 79 9 65 9 45V17Z" fill="#111c2b" stroke="'+outline+'" stroke-width="2.5"/>'+
      '<path d="M46 11 76 22v23c0 15-12 28-30 36C28 73 16 60 16 45V22Z" fill="'+color+'"/>'+
      '<path d="M16 23 76 45v-8L16 15Z" fill="#fff" opacity=".14"/>'+
      '<circle cx="46" cy="43" r="17" fill="none" stroke="'+ink+'" stroke-width="2"/>'+
      '<path d="M35 30c12 9 18 17 22 27M31 34c13 9 20 17 22 26" stroke="'+ink+'" stroke-width="1.5" fill="none" stroke-dasharray="2 2"/>'+
      '<path d="M35 65h22" stroke="'+ink+'" stroke-width="2.5" stroke-linecap="round"/>'+
      '</svg>';

    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }

  function logo(team) {

    if (!team) return badge(0);

    const custom = window.stumpsTeamCustomLogo?.(team.name);

    if(custom) return custom;

    return badge(teams().indexOf(team),team.name);
  }

  window.kkDefaultTeamLogo = name => {

    const i=teams().findIndex(t=>t.name===name);

    return i>=0?badge(i,name):'';

  };

  window.kkTournamentVenuePool = () => [...pool];

  window.kkSetTournamentVenuePool = values => {
    pool=knownPool(values);
  };

  window.kkVenueOptions = () =>
    pool.length
      ? options().filter(([v])=>pool.includes(v))
      : options();

  // =====================================
  // RANDOM VENUE ASSIGNMENT
  // =====================================

   const playoffDefinitions = {
    'semi-1': {
        stage: 'semi',
        semiNumber: 1,
        sides: ['1st place', '3rd place']
    },
    'semi-2': {
        stage: 'semi',
        semiNumber: 2,
        sides: ['2nd place', '4th place']
    },
    qualifier: {
        stage: 'qualifier',
        sides: ['1st place', '2nd place']
    },
    eliminator: {
        stage: 'eliminator',
        sides: ['Qualifier 1 loser', '3rd place']
    },
    third: {
        stage: 'third',
        sides: ['Qualifier 2 loser', '4th place']
    },
    final: {
        stage: 'final',
        sides: ['Finalist 1', 'Finalist 2']
    }
};

function playoffKey(f) {

    if (!f || f.stage === 'group') return '';

    const key = f.stage === 'semi'
        ? 'semi-' + f.semiNumber
        : f.stage;

    return Object.hasOwn(playoffDefinitions, key)
        ? key : '';
}

function groupComplete() {

    const groups = fixtures().filter(
        f => f.stage === 'group'
    );

    return groups.length > 0 &&
        groups.every(f => f.played);
}

function playoffKeys() {

    if (!fixtures().some(f => f.stage === 'group'))
        return [];

    if (playoffFormat === 'top4' && teams().length >= 4)
        return ['semi-1', 'semi-2', 'final'];

    if (playoffFormat === 'top3' && teams().length >= 3)
        return [
            'qualifier',
            'eliminator',
            ...(teams().length >= 4 ? ['third'] : []),
            'final'
        ];

    return [];
}

function missingPlayoffKeys() {

    const existing = new Set(
        fixtures().map(playoffKey)
    );

    return playoffKeys().filter(
        key => !existing.has(key)
    );
}

function fixtureInProgress(f) {

    return f &&
        fixtures()[currentTournamentFixtureIndex] === f &&
        (
            present($('matchSetup')) ||
            (
                present($('matchArea')) &&
                (
                    !matchOver ||
                    (
                        typeof pendingKnockoutSuperOver !== 'undefined' &&
                        pendingKnockoutSuperOver
                    )
                )
            )
        );
}

window.kkGetPlayoffVenuePlan = () => ({
    ...playoffVenuePlan
});

window.kkSetPlayoffVenuePlan = values => {

    playoffVenuePlan = {};

    if (!values || typeof values !== 'object' ||
        Array.isArray(values)) return;

    for (const key of Object.keys(playoffDefinitions)) {

        if (
            typeof values[key] === 'string' &&
            options().some(([id]) => id === values[key])
        ) {
            playoffVenuePlan[key] = values[key];
        }
    }
};

function applyPlayoffVenuePlan() {

    for (const f of fixtures()) {

        const key = playoffKey(f);

        if (
            key &&
            !f.played &&
            !fixtureInProgress(f) &&
            playoffVenuePlan[key]
        ) {
            f.scheduleVenue = playoffVenuePlan[key];
        }
    }
}

window.kkApplyPlayoffVenuePlan = applyPlayoffVenuePlan;

function playoffSides(key) {

    if (key === 'final') {

        return playoffFormat === 'top4'
            ? ['Winner of SF 1', 'Winner of SF 2']
            : ['Winner of Qualifier 1', 'Winner of Qualifier 2'];
    }

    return playoffDefinitions[key].sides;
}

function venuePicker(key, value) {

    return `
        <select
            data-kk-playoff-venue="${esc(key)}"
            aria-label="Choose ${esc(heading(playoffDefinitions[key], 0))} stadium"
            style="position:relative;z-index:1;margin-top:6px;padding:6px 8px;font-size:11px">

            <option value="" disabled ${!value ? 'selected' : ''}>
                Select stadium
            </option>

            ${options().filter(([id]) => id).map(([id, label]) => `
                <option value="${esc(id)}"
                    ${id === value ? 'selected' : ''}>
                    ${esc(label)}
                </option>
            `).join('')}

        </select>
    `;
}

function playoffPlaceholder(key) {

    const def = playoffDefinitions[key];

    const v = playoffVenuePlan[key] || '';

    const sides = playoffSides(key);

    const reason = groupComplete()
        ? 'AWAITING QUALIFICATION'
        : 'GROUP STAGE IN PROGRESS';

    return `
        <div class="kkFixtureCard"
             data-kk-playoff-placeholder="${esc(key)}">

            <div class="kkFixtureVenue">

                ${image(v) ? `
                    <img src="${esc(image(v))}"
                         loading="lazy" alt="">
                ` : ''}

                <span>${esc(heading(def, 0))}</span>
                <strong>${esc(venueLabel(v))}</strong>

                ${venuePicker(key, v)}

            </div>

            <div class="kkFixtureMatchup">

                <div class="kkFixtureTeam">
                    <strong>${esc(sides[0])}</strong>
                    <small>TBD</small>
                </div>

                <div class="kkFixtureVS">VS</div>

                <div class="kkFixtureTeam">
                    <strong>${esc(sides[1])}</strong>
                    <small>TBD</small>
                </div>

            </div>

            <div class="kkFixtureAction">

                <span class="kkStatus">${reason}</span>

                <button type="button"
                        class="kkBtn ghost"
                        disabled>
                    LOCKED
                </button>

            </div>

        </div>
    `;
}

function selectPlayoffVenue(key, venue) {

    if (
        !playoffKeys().includes(key) &&
        !fixtures().some(f => playoffKey(f) === key)
    ) return;

    if (!options().some(([id]) => id === venue && id))
        return;

    const f = fixtures().find(
        x => playoffKey(x) === key
    );

    if (f && (f.played || fixtureInProgress(f)))
        return;

    playoffVenuePlan[key] = venue;

    applyPlayoffVenuePlan();

    window.stumpsTournamentSaves?.save(true);

    renderFixtures();
}

function assignVenues(){

    applyPlayoffVenuePlan();

    if (!pool.length) return;

    const unassigned=fixtures().filter(
      f=>!f.played && !f.scheduleVenue
    );

    let bag=[];

    for(const f of unassigned){

      if(!bag.length){

        bag=[...pool];

        for(let i=bag.length-1;i>0;i--){

          const j=Math.floor(Math.random()*(i+1));

          [bag[i],bag[j]]=[bag[j],bag[i]];

        }
      }

      f.scheduleVenue=bag.pop();
    }
  }

  function heading(f,i) {

    return ({
      qualifier:'QUALIFIER 1',
      eliminator:'QUALIFIER 2',
      semi:'SEMI-FINAL '+(f.semiNumber||1),
      third:'3RD PLACE',
      final:'GRAND FINAL'
    })[f.stage] || 'MATCH '+String(i+1).padStart(2,'0');

  }

  // =====================================
  // TOURNAMENT FIXTURE CARDS
  // =====================================

  function fixtureTeam(t, f, side){

    const score = f.played
      ? '<b>'+esc(f['score'+side])+'/'+esc(f['wickets'+side])+'</b><small>'+esc(f['overs'+side])+' overs</small>'
      : '';

    return '<div class="kkFixtureTeam"><img src="'+esc(logo(t))+'" alt=""><strong>'+esc(t?.name)+'</strong>'+score+'</div>';

  }

function renderFixtures(){

    const area = $('fixtureArea');

    if (!area || !mode()) return;

    const fs = fixtures();

    applyPlayoffVenuePlan();

    const planned = missingPlayoffKeys();

    const next = fs.findIndex(f => !f.played);

    area.dataset.kkCards = 'true';

    let html = `
        <div class="kkSectionHead">
            <div>
                <h2>Match calendar</h2>
                <p>${fs.length + planned.length} fixtures · select a match to enter its stadium.</p>
            </div>
            <button class="kkBtn ghost" data-kk-tab="editor">
                Edit schedule
            </button>
        </div>
    `;

    html += '<div class="kkFixtureFilter">' +
        ['all', 'upcoming', 'played'].map(k =>
            '<button type="button" data-kk-filter="' + k +
            '" aria-pressed="' + (filter === k) + '">' +
            ({all:'All fixtures', upcoming:'Upcoming', played:'Results'})[k] +
            '</button>'
        ).join('') + '</div>';

    let count = 0;

    fs.forEach((f, i) => {

        if (
            filter === 'upcoming' && f.played ||
            filter === 'played' && !f.played
        ) return;

        count++;

        const v = f.scheduleVenue || '';

        const key = playoffKey(f);

        const playoffLocked = !!key && !groupComplete();

        const canChoose =
            !!key &&
            !f.played &&
            !fixtureInProgress(f);

        const date = [f.scheduleDate, f.scheduleTime]
            .filter(Boolean)
            .map(esc)
            .join(' · ');

        const ready =
            f.teamA?.players?.length === 11 &&
            f.teamB?.players?.length === 11;

        const result = f.winner
            ? esc(f.winner.name) + ' won' +
              (f.decidedBySuperOver ? ' · Super Over' : '')
            : 'Match tied';

        const rounds =
            f.decidedBySuperOver && Array.isArray(f.superOverResults)
                ? f.superOverResults.map(r =>
                    '<div class="kkSuperOver">SO ' +
                    esc(r.round) + ' · ' +
                    esc(r.scoreA) + '–' +
                    esc(r.scoreB) +
                    (r.tied ? ' (tied)' : '') +
                    '</div>'
                ).join('')
                : '';

        html += `
            <div class="kkFixtureCard ${i === next ? 'kkNextFixture' : ''}">

                <div class="kkFixtureVenue">

                    ${image(v) ? `
                        <img src="${esc(image(v))}"
                             loading="lazy" alt="">
                    ` : ''}

                    <span>${esc(heading(f, i))}</span>

                    <strong>
                        ${esc(venueLabel(v))}
                        ${date ? '<small>' + date + '</small>' : ''}
                    </strong>

                    ${canChoose ? venuePicker(key, v) : ''}

                </div>

                <div class="kkFixtureMatchup">

                    ${fixtureTeam(f.teamA, f, 'A')}

                    <div class="kkFixtureVS">VS</div>

                    ${fixtureTeam(f.teamB, f, 'B')}

                </div>

                <div class="kkFixtureAction">

                    ${f.played ? `

                        <span class="kkStatus done">COMPLETED</span>
                        <div class="kkWinner">${result}</div>
                        ${rounds}

                        <button type="button"
    class="kkBtn ghost"
    onclick="kkMatchCentre.open(${i})">
    MATCH CENTRE →
</button>

                    ` : playoffLocked ? `

                        <span class="kkStatus">
                            GROUP STAGE IN PROGRESS
                        </span>

                        <button type="button"
                                class="kkBtn ghost"
                                disabled>
                            LOCKED
                        </button>

                    ` : `

                        <span class="kkStatus ${i === next ? 'next' : ''}">
                            ${ready
                                ? (i === next ? 'UP NEXT' : 'SCHEDULED')
                                : 'XIs REQUIRED'}
                        </span>

                        <button class="kkBtn ${ready ? '' : 'ghost'}"
                                type="button"
                                ${ready
                                    ? 'data-kk-play="' + i + '"'
                                    : 'data-kk-tab="squads"'}>

                            ${ready ? 'PLAY MATCH →' : 'SELECT XIs →'}

                        </button>

                    `}

                </div>

            </div>
        `;
    });

    if (filter !== 'played') {

        for (const key of planned) {

            html += playoffPlaceholder(key);

            count++;
        }
    }

    if (!count) {

        html += `
            <div class="kkUpcomingEmpty">
                No ${filter === 'all' ? 'scheduled' : filter} fixtures.
            </div>
        `;
    }

    area.innerHTML = html;

    refreshMetrics();
}

  window.kkRefreshFixtures=()=>{

    assignVenues();

    renderFixtures();

  };

  // =====================================
  // SQUADS AND STANDINGS
  // =====================================

  function renderSquads(){

    const area=$('tournamentTeamsArea');

    if(!area||!mode())return;

    area.innerHTML=
      '<div class="kkSectionHead"><div><h2>Team management</h2><p>Choose 11 players, with at least five eligible bowlers per team.</p></div></div>'+
      '<div class="kkSquadGrid">'+teams().map((t,i)=>

        '<div class="kkSquadCard">'+

        '<img class="kkTeamBadge" src="'+esc(logo(t))+'" alt="">'+

        '<div><h3>'+esc(t.name)+'</h3>'+

        '<p class="kkRosterText">'+t.players.length+'/11 PLAYERS · '+
        (t.players.length===11?'READY':'SQUAD INCOMPLETE')+
        '</p></div>'+

        '<button type="button" class="kkBtn '+(t.players.length===11?'ghost':'')+'" data-kk-squad="'+i+'">'+

        (t.players.length===11?'Edit XI':'Choose XI')+

        '</button></div>'

      ).join('')+'</div>';

    refreshMetrics();
  }

  function refreshTableLogos(){

    $('pointsTableArea')?.querySelectorAll('.stumpsTableLogo').forEach(slot=>{

      let name;

      try{

        name=decodeURIComponent(slot.dataset.teamName);

      }catch(_){

        return;

      }

      const team=teams().find(t=>t.name===name);

      if(!team)return;

      const img=document.createElement('img');

      img.src=logo(team);
      img.alt='';

      slot.replaceChildren(img);

    });
  }

  function refreshMetrics(){

    if(!$('kkDashMetrics'))return;

    const fs=fixtures();
    const ts=teams();
    const complete=fs.filter(f=>f.played).length;
   const total=fs.length+missingPlayoffKeys().length;
    const ready=ts.filter(t=>t.players.length===11).length;

    $('kkDashMetrics').innerHTML=[

      ['Teams ready',ready+'/'+ts.length,ts.length?ready/ts.length:0],

   ['Matches complete',complete+'/'+total,total?complete/total:0],

      ['Venue pool',pool.length||'Legacy',pool.length?1:0]

    ].map(([label,value,p])=>

      '<div class="kkMetric"><span>'+label+'</span><strong>'+value+
      '</strong><div class="kkProgressBar"><i style="width:'+Math.round(p*100)+
      '%"></i></div></div>'

    ).join('');

    $('kkDashMeta').textContent=
      (tournamentFormat==='homeAway'?'Home & away':'One-off')+
      ' · '+
      (playoffFormat==='top3'?'Top 3 qualifiers':'Top 4 semi-finals')+
      ' · Season 9 engine';

  }

  // =====================================
  // SCREEN NAVIGATION
  // =====================================

function switchTab(value){

    if(window.kkVipLeague &&
       !window.kkVipLeague.allowTab(value)){
        value = 'teams';
    }

    tab=value;

    document.querySelectorAll('#kkTournamentUI [data-kk-panel]').forEach(p=>{

      p.hidden=p.dataset.kkPanel!==value;

    });

    document.querySelectorAll('#kkTabRail button[data-kk-tab]').forEach(b=>{

      b.setAttribute('aria-selected',String(b.dataset.kkTab===value));

    });

    if(value==='fixtures')renderFixtures();

    if(value==='squads'&&!$('tournamentPlayerList'))renderSquads();

    if(value==='table')refreshTableLogos();
if(value==='leaderboard')window.kkLeaderboard?.render();
  }

 function showScreen(value){

    if(value === 'vip-open' && window.kkVipLeague?.enter()){
        value = 'dashboard';
        tab = 'teams';
    }

    if(value === 'home'){
        window.kkVipLeague?.leave();
    }

    screen = value;

    document.querySelectorAll(
        '#kkTournamentUI [data-kk-screen]'
    ).forEach(s => {
        s.hidden = s.dataset.kkScreen !== value;
    });

    if(value === 'dashboard'){
        refreshMetrics();
        window.kkVipLeague?.refresh();
        switchTab(tab);
    }

    scrollTop();
}

  function showStep(number){

    step=number;

    document.querySelectorAll('.kkWizardStep').forEach(e=>{

      e.hidden=Number(e.dataset.step)!==step;

    });

    document.querySelectorAll('#kkStepRail span').forEach((e,i)=>{

      e.classList.toggle('active',i+1===step);
      e.classList.toggle('done',i+1<step);

    });

    $('kkWizardError').textContent='';

    if(step===2)renderNames();

    if(step===3)refreshFormats();

    scrollTop();

  }

  // =====================================
  // VENUE SELECTION
  // =====================================

  function renderVenues(){

    $('kkVenueGrid').innerHTML=options().map(([key,label])=>

      '<label class="kkVenueCard">'+

      '<img src="'+esc(image(key))+'" loading="lazy" alt="">'+

      '<span class="kkVenueShade"></span>'+

      '<input type="checkbox" name="kkVenue" value="'+esc(key)+'" '+

      (draftPool.has(key)?'checked':'')+'>'+

      '<strong>'+esc(label)+'</strong></label>'

    ).join('');

    updateVenueCount();

  }

  function updateVenueCount(){

    $('kkVenueCount').textContent=draftPool.size+' selected / '+options().length;

    $('kkNextVenues').disabled=!draftPool.size;

  }

  // =====================================
  // TEAM SELECTION
  // =====================================

  function readDraftNames(){

    document.querySelectorAll('#kkNameGrid input[data-team]').forEach(e=>{

      draftNames[Number(e.dataset.team)]=e.value;

    });
  }

  function renderNames(){

    const count=Number($('tournamentTeamCount').value);

    $('kkCountGrid').innerHTML=[4,5,6,7,8].map(n=>

      '<button class="kkCountBtn" type="button" data-kk-count="'+n+'" aria-pressed="'+(n===count)+'">'+
      '<b>'+n+'</b><small>TEAMS</small></button>'

    ).join('');

    $('kkNameGrid').innerHTML=Array.from({length:count},(_,i)=>

      '<div class="kkTeamNameCard">'+
      '<img class="kkTeamBadge" src="'+esc(badge(i))+'" alt="">'+

      '<div class="kkField">'+
      '<label for="kkName'+i+'">Team '+String(i+1).padStart(2,'0')+'</label>'+

      '<input data-team="'+i+'" id="kkName'+i+'" placeholder="Enter team name" maxlength="50" value="'+esc(draftNames[i])+'">'+

      '</div></div>'

    ).join('');
  }

  function validateNames(){

    readDraftNames();

    const n=Number($('tournamentTeamCount').value);

    const names=draftNames.slice(0,n).map(x=>x.trim());

    if(names.some(x=>!x||/[<>"\x00-\x1f]/.test(x))){

      $('kkWizardError').textContent='Enter a valid name for every team (no HTML or quotation marks).';

      return false;
    }

    if(new Set(names.map(x=>x.toLowerCase())).size!==n){

      $('kkWizardError').textContent='Every team must have a unique name.';

      return false;
    }

    return true;

  }

  function refreshFormats(){

    document.querySelectorAll('[data-kk-format]').forEach(b=>{

      b.setAttribute('aria-pressed',String(b.dataset.kkFormat===groupFormat));

    });

    document.querySelectorAll('[data-kk-playoff]').forEach(b=>{

      b.setAttribute('aria-pressed',String(b.dataset.kkPlayoff===playoff));

    });

    const n=Number($('tournamentTeamCount').value);

    $('kkFormatSummary').textContent=
      n+' teams · '+
      (n*(n-1)/2*(groupFormat==='homeAway'?2:1))+
      ' group matches · '+
      draftPool.size+' selected venues';

  }

  // =====================================
  // CREATE NEW TOURNAMENT
  // =====================================

  function startWizard(){

    draftPool=new Set();

    draftNames=Array(8).fill('');

    groupFormat='oneOff';

    playoff='top4';

    $('tournamentTeamCount').value='4';

    renderVenues();

    showScreen('wizard');

    showStep(1);

  }

  function create(){

    if(creating||!validateNames()||!draftPool.size)return;

    if(teams().length && !confirm('Start a new tournament? Your previous tournament remains in browser saves and existing JSON backups.'))return;

    creating=true;

    try{

      pool=knownPool([...draftPool]);

      $('venueSelect').value=pool[0];

      applyVenueTheme(pool[0]);

      createTeamNameInputs();

      const n=Number($('tournamentTeamCount').value);

      for(let i=0;i<n;i++){

        $('tournamentTeam'+(i+1)).value=draftNames[i].trim();

      }

      // Reset metadata for this new tournament.

       playoffVenuePlan={};
      tournamentFixtures=[];
      currentTournamentFixtureIndex=null;
      tournamentFormat='';
      playoffFormat='';

      knockoutStarted=false;
      qualifierCreated=false;
      eliminatorCreated=false;
      semiFinalsCreated=false;
      thirdPlaceCreated=false;
      finalCreated=false;

      tournamentChampion=null;
      tournamentRunnerUp=null;
      tournamentThirdPlace=null;

      tournamentSelectingTeam=null;
      tournamentSelectedPlayers=[];
      matchOver=true;

      createTournament();

      teams().forEach(t=>t.logo=null);

      selectTournamentFormat(groupFormat);
      confirmTournamentFormat();

      selectPlayoffFormat(playoff);
      confirmPlayoffFormat();

      window.stumpsTournamentSaves?.save(true);

      filter='all';
      tab='squads';

      showScreen('dashboard');

      renderSquads();

    }catch(e){

      $('kkWizardError').textContent=e.message||'Could not create tournament.';

      console.error(e);

    }finally{

      creating=false;

    }

  }

  // =====================================
  // RESTORE EXISTING TOURNAMENT
  // =====================================

 function showRestored(){

    if(window.kkVipLeague?.isVipLoaded() &&
       !window.kkVipLeague.isActive()){

        $('stumpsSaveStatus').textContent =
            'Open VIP to continue the official Season 9 league.';

        return;
    }

    document.body.classList.add('kk-tournament-mode');

    $('tournamentSetup').style.display = 'block';

    if (!$('kkMainMenu').hidden) kkHideMainMenu();

    filter = 'all';

    tab = window.kkVipLeague?.isActive()
        ? 'teams' : 'fixtures';

    showScreen('dashboard');
    renderSquads();
    refreshTableLogos();
    renderFixtures();
}

  // =====================================
  // LIVE STADIUM PRESENTATION
  // =====================================

  function hero(index){

    const f=fixtures()[index];

    if(!f)return;

    const v=options().some(([key])=>key===f.scheduleVenue)
      ? f.scheduleVenue
      : $('venueSelect').value;

    ['matchArea','matchSetup'].forEach(id=>{

      const host=$(id);

      let h=host.querySelector('.kkStadiumHero');

      if(!h){

        h=document.createElement('div');

        h.className='kkStadiumHero';

        host.prepend(h);

      }

      h.style.backgroundImage=image(v)?'url("'+image(v)+'")':'';

      h.innerHTML=

        '<span class="kkMatchEyebrow">'+esc(heading(f,index))+' • '+

        (id==='matchSetup'?'MATCH PREVIEW':'LIVE FROM THE GROUND')+

        '</span>'+

        '<h2 class="kkStadiumTitle">'+esc(venueLabel(v))+'</h2>'+

        '<div class="kkStadiumMatch">'+

        '<img src="'+esc(logo(f.teamA))+'" alt="">'+

        '<span>'+esc(f.teamA.name)+'</span>'+

        '<span class="kkVersus">VS</span>'+

        '<img src="'+esc(logo(f.teamB))+'" alt="">'+

        '<span>'+esc(f.teamB.name)+'</span></div>';

    });

  }

  // =====================================
  // CONNECT EXISTING SIMULATOR FUNCTIONS
  // =====================================

  function hook(name, fn){

    const original=window[name];

    if(typeof original!=='function')return;

    window[name]=function(...a){

      return fn.call(this,original,a);

    };

  }

  function extractLegacy(){

    const host=$('tournamentSetup');

    const original=[...host.children];

    const ui=document.createElement('div');

    ui.id='kkTournamentUI';

    ui.innerHTML=markup;

    host.prepend(ui);

    const legacy=$('kkLegacyControls');

    // Preserve original IDs and controls.

    for(const node of original){

      if([
        'tournamentTeamsArea',
        'pointsTableArea',
        'fixtureArea',
        'stumpsFixtureScheduler',
        'stumpsSavePanel',
        'triSeriesSetup'
      ].includes(node.id))continue;

      legacy.append(node);

    }

    $('kkSquadsHost').append($('tournamentTeamsArea'));

    $('kkFixturesHost').append($('fixtureArea'));

    $('kkTableHost').append($('pointsTableArea'));

    $('kkEditorHost').append($('stumpsFixtureScheduler'));

    const save=$('stumpsSavePanel');

    if(save){

      $('kkImportHost').append($('stumpsSaveImport'));

      $('kkLocalHost').append(
        $('stumpsSaveInput'),
        $('stumpsSaveLoad'),
        save.querySelector('details')
      );

      $('kkContinueStatus').append($('stumpsSaveStatus'));

      legacy.append(save);

    }

    document.querySelectorAll(
      'body > h1, body > hr, body > #stumpsDiwaliGreeting, body > button[onclick="showPlayer()"], body > #result, body > #matchWatermark'
    ).forEach(e=>{

      e.classList.add('kk-legacy-chrome');

    });

    [...$('matchSetup').children]
      .filter(e=>e.id!=='batBowlChoice'&&e.tagName!=='H2')
      .forEach(e=>e.classList.add('kkOldToss'));

  }

  // =====================================
  // VIP AREA
  // =====================================

  async function enterVip(){

    const input=$('kkVipCode');

    const status=$('kkVipStatus');

    // This is only a client-side visual lock.
    // Do not put confidential data in a public repository.

    if(!globalThis.crypto?.subtle){

      status.textContent='This browser requires HTTPS to unlock the VIP preview.';

      return;

    }

    const hash=Array.from(
      new Uint8Array(
        await crypto.subtle.digest(
          'SHA-256',
          new TextEncoder().encode(input.value)
        )
      )
    ).map(x=>x.toString(16).padStart(2,'0')).join('');

    input.value='';

    if(hash==='0855a2a8bc862373113ed8d8e5e10fde328ec51a7e09352f05ff76c126e8622d'){

      vipUnlocked=true;

      showScreen('vip-open');

    }else{

      status.textContent='Incorrect passcode. Try again.';

    }
  }

  // =====================================
  // INSTALL TOURNAMENT INTERFACE
  // =====================================

  function install(){

    if(!$('tournamentSetup')||$('kkTournamentUI'))return;

    extractLegacy();

    const ui=$('kkTournamentUI');

    ui.addEventListener('click',e=>{

      const button=e.target.closest('button');

      if(!button)return;

      const d=button.dataset;

      if(d.kkAction==='home'){

        showScreen('home');

        return;

      }

      if(d.kkAction==='new'){

        startWizard();

        return;

      }

      if(d.kkAction==='continue'){

        showScreen('continue');

        return;

      }

      if(d.kkAction==='vip'){

        $('kkVipStatus').textContent='';

        showScreen(vipUnlocked?'vip-open':'vip');

        return;

      }

      if(d.kkAction==='lock'){

        vipUnlocked=false;

        showScreen('home');

        return;

      }

      if(d.kkAction==='allVenues'||d.kkAction==='clearVenues'){

        draftPool=new Set(
          d.kkAction==='allVenues'
            ? options().map(([k])=>k)
            : []
        );

        ui.querySelectorAll('input[name=kkVenue]').forEach(x=>{

          x.checked=draftPool.has(x.value);

        });

        updateVenueCount();

        return;

      }

      if(d.kkAction==='venuesNext'){

        if(draftPool.size)showStep(2);

        return;

      }

      if(d.kkAction==='teamsNext'){

        if(validateNames())showStep(3);

        return;

      }

      if(d.kkAction==='create'){

        create();

        return;

      }

      if(d.kkAction==='save'){

        if(window.stumpsTournamentSaves?.download()){

          $('kkDashStatus').textContent='Progress saved · JSON backup downloaded.';

        }else{

          $('kkDashStatus').textContent='Unable to save progress. Check the save message.';

        }

        return;

      }

      if(d.kkAction==='current'){

        if(teams().length){

          showRestored();

        }else{

          $('stumpsSaveStatus').textContent='No tournament is currently loaded.';

        }

        return;

      }

      if(d.kkBack){

        readDraftNames();

        showStep(Number(d.kkBack));

        return;

      }

      if(d.kkCount){

        readDraftNames();

        $('tournamentTeamCount').value=d.kkCount;

        renderNames();

        return;

      }

      if(d.kkFormat){

        groupFormat=d.kkFormat;

        refreshFormats();

        return;

      }

      if(d.kkPlayoff){

        playoff=d.kkPlayoff;

        refreshFormats();

        return;

      }

      if(d.kkTab){

        switchTab(d.kkTab);

        return;

      }

      if(d.kkFilter){

        filter=d.kkFilter;

        renderFixtures();

        return;

      }

      if(d.kkSquad!==undefined){

        startTournamentTeamSelection(Number(d.kkSquad));

        scrollTop();

        return;

      }

      if(d.kkPlay!==undefined){

        playTournamentMatch(Number(d.kkPlay));

        return;

      }

    });

    ui.addEventListener('change',e=>{

       if(e.target.dataset.kkPlayoffVenue){

    selectPlayoffVenue(
        e.target.dataset.kkPlayoffVenue,
        e.target.value
    );

    return;
}

      if(e.target.name==='kkVenue'){

        if(e.target.checked){

          draftPool.add(e.target.value);

        }else{

          draftPool.delete(e.target.value);

        }

        updateVenueCount();

      }

    });

    $('kkVipForm').addEventListener('submit',e=>{

      e.preventDefault();

      enterVip();

    });

    document.addEventListener(
      'kk:tournament-restored',
      showRestored
    );

    hook('kkOpenMode',(original,a)=>{

      document.body.classList.toggle(
        'kk-tournament-mode',
        a[0]==='tournament'
      );

      const result=original(...a);

      if(a[0]==='tournament')showScreen('home');

      return result;

    });

    hook('kkReturnToMenu',(original,a)=>{

      if(mode() && (
        present($('matchArea'))&&(!matchOver||pendingKnockoutSuperOver)
        || present($('matchSetup'))
      )){

        if(!confirm('Leave this match? Only completed tournament progress is saved.'))return;

        pendingKnockoutSuperOver=null;

        matchOver=true;

        currentTournamentFixtureIndex=null;

      }

    window.kkVipLeague?.leave();

document.body.classList.remove('kk-tournament-mode');

vipUnlocked=false;

      return original(...a);

    });

    hook('kkOpenSuperOver',(original,a)=>{

      document.body.classList.remove('kk-tournament-mode');

      return original(...a);

    });

    hook('displayFixtures',(original,a)=>{

      assignVenues();

      const result=original(...a);

      if(mode())renderFixtures();

      return result;

    });

    hook('displayTournamentTeams',(original,a)=>{

      const result=original(...a);

      if(mode())renderSquads();

      return result;

    });

    hook('displayPointsTable',(original,a)=>{

      const result=original(...a);

      if(mode())refreshTableLogos();

      return result;

    });

   hook('generateKnockoutStage',(original,a)=>{

    if(!groupComplete()) return;

    return original(...a);
});

hook('playTournamentMatch',(original,a)=>{

    const f=fixtures()[a[0]];

    if(f && f.stage !== 'group' && !groupComplete()){

        alert(
            'Complete all group-stage fixtures before starting a playoff match.'
        );

        return;
    }

      if(mode()&&(!f||f.played||f.teamA.players.length!==11||f.teamB.players.length!==11)){

        if(f&&!f.played){

          switchTab('squads');

          alert('Complete both Playing XIs first.');

        }

        return;

      }

     if(mode())assignVenues();

const launch = () => {

    const result = original(...a);

    if(mode() && present($('matchSetup'))){

        hero(a[0]);

        scrollTop();

    }

    return result;
};

if(mode() &&
   window.kkVipMatchIntro?.open(f, launch)){

    return;

}

return launch();

    });

    hook('startMatch',(original,a)=>{

      const result=original(...a);

      if(mode()&&present($('matchArea'))){

        hero(currentTournamentFixtureIndex);

        scrollTop();

      }

      return result;

    });

    hook('returnToTournament',(original,a)=>{

      const result=original(...a);

      if(mode()){

        tab='fixtures';

        showScreen('dashboard');

      }

      return result;

    });

    showScreen('home');

  }

  // =====================================
  // TOURNAMENT MENU SCREENS
  // =====================================

  const markup = `

  <div class="kkHubBar">

    <div class="kkHubBrand">
      KWICK KRICK <span style="color:#f6ba4b">/</span> TOURNAMENT
    </div>

    <span class="kkHubTag">
      SEASON 9 · COMPETITION MODE
    </span>

  </div>

  <div data-kk-screen="home">

    <div class="kkHubHero">

      <span class="kkEyebrow">COMPETITION / 01</span>

      <h1>TOURNAMENT<br>CONTROL CENTRE</h1>

      <p>
        Build your league. Pick the grounds.
        Assemble your XIs and chase the trophy.
      </p>

    </div>

    <div class="kkHomeCards">

      <button class="kkModeCard" type="button" data-kk-action="new">

        <span class="kkModeIcon">＋</span>

        <span>

          <strong>START NEW<br>TOURNAMENT</strong>

          <small>Choose stadiums, teams and tournament format.</small>

        </span>

        <span class="kkArrow">›</span>

      </button>

      <button class="kkModeCard" type="button" data-kk-action="continue">

        <span class="kkModeIcon">↻</span>

        <span>

          <strong>CONTINUE EXISTING<br>TOURNAMENT</strong>

          <small>Import a JSON backup or restore a browser save.</small>

        </span>

        <span class="kkArrow">›</span>

      </button>

    </div>

    <button class="kkVipCard" type="button" data-kk-action="vip">

      <span class="kkModeIcon">◆</span>

      <span>

        <strong>VIP AREA</strong>

        <small>Private-league preview · Season 9 clubhouse</small>

      </span>

      <span class="kkLock">🔒 LOCKED</span>

    </button>

  </div>

  <!-- NEW TOURNAMENT WIZARD -->

  <div data-kk-screen="wizard" hidden>

    <div class="kkSectionHead">

      <div>

        <span class="kkEyebrow">New competition</span>

        <h2>Build your tournament</h2>

        <p>Three steps. Your match engine and squads remain the same.</p>

      </div>

      <button class="kkBtn ghost" data-kk-action="home">
        ← Tournament menu
      </button>

    </div>

    <div class="kkStepRail" id="kkStepRail">

      <span>01 / VENUES</span>
      <span>02 / TEAMS</span>
      <span>03 / FORMAT</span>

    </div>

    <div class="kkPanel kkWizardStep" data-step="1">

      <h2>Choose the host stadiums</h2>

      <p class="kkPanelLead">
        Select one or more venues. New fixtures will be assigned randomly from your selection.
      </p>

      <div class="kkToolbar">

        <span id="kkVenueCount" class="kkEyebrow"></span>

        <div class="kkToolbarGroup">

          <button class="kkBtn ghost" data-kk-action="allVenues">
            Select all
          </button>

          <button class="kkBtn ghost" data-kk-action="clearVenues">
            Clear
          </button>

        </div>

      </div>

      <div id="kkVenueGrid" class="kkVenueGrid"></div>

      <div class="kkWizardFoot">

        <span class="kkHubTag">Choose at least one venue</span>

        <button class="kkBtn" id="kkNextVenues" data-kk-action="venuesNext" disabled>
          NEXT: TEAMS →
        </button>

      </div>

    </div>

    <!-- STEP 2: TEAMS -->

    <div class="kkPanel kkWizardStep" data-step="2" hidden>

      <h2>Enter your teams</h2>

      <p class="kkPanelLead">
        Pick 4–8 teams and give each one a unique name.
        Every team gets a coloured starter crest.
      </p>

      <div class="kkCountGrid" id="kkCountGrid"></div>

      <div id="kkNameGrid" class="kkTeamNameGrid"></div>

      <div class="kkWizardFoot">

        <button class="kkBtn ghost" data-kk-back="1">
          ← Venues
        </button>

        <button class="kkBtn" data-kk-action="teamsNext">
          NEXT: FORMAT →
        </button>

      </div>

    </div>

    <!-- STEP 3: FORMAT -->

    <div class="kkPanel kkWizardStep" data-step="3" hidden>

      <h2>Choose your competition format</h2>

      <p class="kkPanelLead">
        The existing fixture and playoff rules still apply.
      </p>

      <div class="kkFormats">

        <button class="kkFormatBtn" data-kk-format="oneOff">

          <strong>ONE-OFF</strong>

          <small>Each pair meets once. Fast, single round-robin.</small>

        </button>

        <button class="kkFormatBtn" data-kk-format="homeAway">

          <strong>HOME &amp; AWAY</strong>

          <small>Each pair meets twice. Double round-robin.</small>

        </button>

      </div>

      <h3>Playoff route</h3>

      <div class="kkFormats">

        <button class="kkFormatBtn" data-kk-playoff="top3">

          <strong>TOP 3</strong>

          <small>Two qualifiers followed by the grand final.</small>

        </button>

        <button class="kkFormatBtn" data-kk-playoff="top4">

          <strong>TOP 4</strong>

          <small>Two semi-finals followed by the grand final.</small>

        </button>

      </div>

      <div class="kkInfoStrip" id="kkFormatSummary"></div>

      <div class="kkWizardFoot">

        <button class="kkBtn ghost" data-kk-back="2">
          ← Teams
        </button>

        <button class="kkBtn" data-kk-action="create">
          CREATE TOURNAMENT →
        </button>

      </div>

    </div>

    <p class="kkError" id="kkWizardError" role="alert"></p>

  </div>

  <!-- CONTINUE EXISTING TOURNAMENT -->

  <div data-kk-screen="continue" hidden>

    <div class="kkSectionHead">

      <div>

        <span class="kkEyebrow">Resume competition</span>

        <h2>Continue tournament</h2>

        <p>
          Restore a portable save file and resume from the next unplayed match.
        </p>

      </div>

      <button class="kkBtn ghost" data-kk-action="home">
        ← Tournament menu
      </button>

    </div>

    <div class="kkPanel">

      <label class="kkUploadBox">

        <span class="kkUploadIcon">⇧</span>

        <strong>UPLOAD YOUR TOURNAMENT JSON</strong>

        <p>Select the JSON backup saved from the simulator.</p>

        <span id="kkImportHost"></span>

      </label>

      <div id="kkContinueStatus"></div>

      <details class="kkLocalSaves">

        <summary>
          Other options · browser saves / tournament code
        </summary>

        <div id="kkLocalHost"></div>

        <button class="kkBtn ghost" data-kk-action="current">
          Return to current loaded tournament
        </button>

      </details>

    </div>

  </div>

  <!-- VIP ACCESS -->

  <div data-kk-screen="vip" hidden>

    <div class="kkSectionHead">

      <div>

        <span class="kkEyebrow">Restricted area</span>

        <h2>VIP access</h2>

      </div>

      <button class="kkBtn ghost" data-kk-action="home">
        ← Tournament menu
      </button>

    </div>

    <form class="kkPanel kkVipForm" id="kkVipForm">

      <div class="kkUploadIcon">◆</div>

      <h2>MEMBERS ONLY</h2>

      <p>Enter the clubhouse passcode.</p>

      <input
        type="password"
        id="kkVipCode"
        placeholder="Passcode"
        autocomplete="off"
        required
      >

      <button type="submit" class="kkBtn">
        UNLOCK VIP
      </button>

      <p id="kkVipStatus" class="kkError" role="alert"></p>

    </form>

  </div>

  <div data-kk-screen="vip-open" hidden>

    <div class="kkPanel kkVipForm">

      <span class="kkEyebrow">VIP ACCESS GRANTED</span>

      <h2>Season 9 Clubhouse</h2>

      <p>
        Coming soon. League teams, decorations and exclusive features
        will be developed later.
      </p>

      <button class="kkBtn ghost" data-kk-action="lock">
        Lock &amp; return
      </button>

    </div>

  </div>

  <!-- TOURNAMENT DASHBOARD -->

  <div data-kk-screen="dashboard" hidden>

    <div class="kkDashHead">

      <div>

        <span class="kkEyebrow">Competition dashboard</span>

        <h2>TOURNAMENT HQ</h2>

        <p id="kkDashMeta"></p>

      </div>

      <div class="kkToolbarGroup">

        <button class="kkBtn ghost" data-kk-action="home">
          Tournament menu
        </button>

        <button class="kkBtn" data-kk-action="save">
          ↓ SAVE PROGRESS · JSON
        </button>

      </div>

    </div>

    <p id="kkDashStatus" role="status"></p>

    <div class="kkProgressGrid" id="kkDashMetrics"></div>

    <nav class="kkTabRail" id="kkTabRail" aria-label="Tournament dashboard">

      <button type="button" data-kk-tab="squads" aria-selected="false">
        SQUADS
      </button>

      <button type="button" data-kk-tab="fixtures" aria-selected="true">
        MATCH CALENDAR
      </button>

      <button type="button" data-kk-tab="table" aria-selected="false">
        STANDINGS
      </button>

      <button type="button" data-kk-tab="leaderboard" aria-selected="false">
    LEADERBOARD
</button>

      <button type="button" data-kk-tab="editor" aria-selected="false">
        SCHEDULE EDITOR
      </button>

    </nav>

    <div data-kk-panel="squads" id="kkSquadsHost" class="kkPanel" hidden></div>

    <div data-kk-panel="fixtures" id="kkFixturesHost" class="kkPanel"></div>

    <div data-kk-panel="table" id="kkTableHost" class="kkPanel" hidden></div>

    <div data-kk-panel="leaderboard" id="kkLeaderboardHost" class="kkPanel" hidden></div>

    <div data-kk-panel="editor" id="kkEditorHost" class="kkPanel" hidden></div>

  </div>

  <div id="kkLegacyControls" hidden></div>

  `;

  document.addEventListener('DOMContentLoaded',install);

})();




// KWICK KRICK — CINEMATIC VENUE TOUR

(() => {

  const venues = [
    ['Chennai','FADED CHENNAI.jpg','#facc15'],
    ['Mumbai','FADED MUMBAI.jpeg','#2583ed'],
    ['Chandigarh','FADED CHANDIGARH.jpeg','#e53935'],
    ['Dubai','FADED DUBAI.jpg','#c9a05a'],
    ['Kolkata','FADED KOLKATA.png','#A020F0'],
    ['Melbourne','FADED MELBOURNE.jpg','#24d17b'],
    ['Abu Dhabi','FADED ABU DHABI.jpg','#ffffff'],
    ['Cape Town','capetownevening.webp','#7CFC00'],
    ['Milano','FADED MILANO.jpg','#8b4545'],
    ['Brisbane','BRISBANE FADED.jpg','#35d6c2'],
    ['Johannesburg','johannesburgstadium.jpg','#BFFF00'],
    ['New York','NEWYORKFADED.jpg','#808080']
  ];

  function installTour() {

    const home = document.querySelector(
      '#kkTournamentUI [data-kk-screen="home"]'
    );

    const hero = home?.querySelector('.kkHubHero');

    if (!hero || hero.querySelector('.kkTourVenue')) return;

    const root = document.documentElement;
    const body = document.body;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    const style = document.createElement('style');

    style.textContent = `

      html.kkTourActive {
        --accent: var(--kkTourColour) !important;
        --accent-glow: color-mix(in srgb,var(--kkTourColour) 25%,transparent) !important;
      }

      html.kkTourActive body.kk-tournament-mode {
        --kk-hub-accent:var(--kkTourColour);
      }

      html.kkTourActive body.kk-tournament-mode::before {
        background-image:
          radial-gradient(ellipse at 50% 100%,color-mix(in srgb,var(--kkTourColour) 25%,transparent),transparent 65%),
          linear-gradient(180deg,#050910a8,#081016 95%),
          var(--kkTourPhoto);
        background-size:cover;
        opacity:.52;
      }

      html.kkTourActive #stumpsHud {
        opacity:.38;
      }

      #kkTournamentUI .kkHubHero {
        isolation:isolate;
      }

      #kkTournamentUI .kkHubHero > :not(.kkTourSlide):not(.kkTourVenue) {
        position:relative;
        z-index:2;
      }

      #kkTournamentUI .kkTourSlide {
        position:absolute;
        inset:0;
        z-index:1;
        pointer-events:none;
        background-position:center;
        background-size:cover;
        clip-path:inset(0 0 0 100%);
        transition:clip-path .42s ease-in-out;
      }

      #kkTournamentUI .kkTourSlide.show {
        clip-path:inset(0);
      }

      html.kkTourActive #kkTournamentUI .kkHubHero::after {
        z-index:3;
        height:4px;
        background:linear-gradient(90deg,var(--kkTourColour),transparent 90%);
        box-shadow:0 0 22px var(--kkTourColour);
      }

      #kkTournamentUI .kkTourVenue {
        position:absolute;
        right:18px;
        bottom:18px;
        z-index:3;
        padding:7px 12px;
        background:#0a101dbb;
        border:1px solid var(--kkTourColour,#f6ba4b);
        border-radius:6px;
        color:var(--kkTourColour,#f6ba4b);
        font:700 11px Orbitron,sans-serif;
        letter-spacing:.12em;
        text-transform:uppercase;
      }

      html.kkTourActive #kkTournamentUI .kkModeCard:hover {
        border-color:var(--kkTourColour);
        box-shadow:0 0 22px color-mix(in srgb,var(--kkTourColour) 22%,transparent);
      }

      html.kkTourActive #kkTournamentUI .kkModeCard .kkModeIcon,
      html.kkTourActive #kkTournamentUI .kkModeCard .kkArrow {
        color:var(--kkTourColour);
      }

      @media(max-width:650px) {
        #kkTournamentUI .kkTourVenue {
          display:none;
        }
      }

    `;

    document.head.append(style);

    const label = document.createElement('span');

    label.className = 'kkTourVenue';

    hero.append(label);

    let timer = null;
    let cleanup = null;
    let nextIndex = 1;
    let preload = null;
    let active = false;

    const photo = v =>
      'url("' + encodeURI(v[1]) + '")';

    const background = v =>
      'linear-gradient(90deg,#0a101eea 0%,#0a101eab 45%,#0a101e0b 100%),' + photo(v);

    function colour(v) {

      root.style.setProperty('--kkTourColour', v[2]);

      root.style.setProperty('--kkTourPhoto', photo(v));

      label.textContent = 'VENUE / ' + v[0];

    }

    function prepareNext() {

      preload = new Image();

      preload.src = encodeURI(venues[nextIndex][1]);

    }

    function swipe() {

      if (!active || !preload?.complete) return;

      const v = venues[nextIndex];

      nextIndex = (nextIndex + 1) % venues.length;

      if (!preload.naturalWidth) {

        prepareNext();

        return;

      }

      const slide = document.createElement('div');

      slide.className = 'kkTourSlide';

      slide.style.backgroundImage = background(v);

      hero.prepend(slide);

      slide.getBoundingClientRect();

      slide.classList.add('show');

      colour(v);

      cleanup = setTimeout(() => {

        hero.style.backgroundImage = background(v);

        slide.remove();

        cleanup = null;

      }, 450);

      prepareNext();

    }

    function sync() {

      const visible =
        body.classList.contains('kk-tournament-mode')
        && !home.hidden
        && !document.hidden;

      if (visible === active) return;

      active = visible;

      root.classList.toggle('kkTourActive', active);

      if (active) {

        nextIndex = 1;

        hero.style.backgroundImage = background(venues[0]);

        colour(venues[0]);

        if (!reduced.matches) {

          prepareNext();

          timer = setInterval(swipe, 3000);

        }

      } else {

        clearInterval(timer);

        clearTimeout(cleanup);

        timer = cleanup = null;

        hero.querySelectorAll('.kkTourSlide')
          .forEach(s => s.remove());

        hero.style.removeProperty('background-image');

        root.style.removeProperty('--kkTourColour');

        root.style.removeProperty('--kkTourPhoto');

      }

    }

    const observer = new MutationObserver(sync);

    observer.observe(home, {
      attributes:true,
      attributeFilter:['hidden']
    });

    observer.observe(body, {
      attributes:true,
      attributeFilter:['class']
    });

    document.addEventListener('visibilitychange', sync);

    sync();

  }

  if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', installTour);

  } else {

    installTour();

  }

})();
