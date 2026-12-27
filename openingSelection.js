/* KWICK KRICK — MANUAL INNINGS OPENERS */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  const eligible = p =>
    p.role === 'Bowler' || p.role === 'All Rounder';

  const live = () =>
    $('matchArea') &&
    getComputedStyle($('matchArea')).display !== 'none';

  function controls(disabled){

    for(const action of ['nextBall()','autoPlayMatch()']){

      const b=document.querySelector(
        `button[onclick="${action}"]`
      );

      if(b)b.disabled=disabled;

    }

  }

  function teamName(team){

    const fixture=
      typeof tournamentFixtures!=='undefined' &&
      currentTournamentFixtureIndex!==null
      ? tournamentFixtures[currentTournamentFixtureIndex]
      : null;

    const side=team===teamA?'A':'B';

    return (fixture && fixture['team'+side]?.name) ||
      $('qqName'+side)?.value.trim() ||
      'Team '+side;

  }

  function picker(chase){

    const host=$(chase?'scoreboard':'batBowlChoice');

    if(!host)return;

    const batters=[...battingTeam];

    const bowlers=bowlingTeam.filter(eligible);

    const session=matchSession;

    const panel=document.createElement('div');

    panel.id=chase
      ?'kkSecondOpeningPicker'
      :'kkFirstOpeningPicker';

    panel.className='kkOpeningPicker';

    const heading=document.createElement('h2');

    heading.textContent=chase
      ?'SECOND INNINGS SETUP'
      :'FIRST INNINGS SETUP';

    const matchup=document.createElement('p');

    matchup.textContent=
      teamName(battingTeam)+' batting · '+
      teamName(bowlingTeam)+' bowling';

    panel.append(heading,matchup);

    if(chase){

      const info=document.createElement('p');

      info.textContent='Target: '+target+' from 120 balls';

      panel.append(info);

    }

    const grid=document.createElement('div');

    grid.className='kkOpeningGrid';

    function field(label,choices){

      const wrapper=document.createElement('label');

      wrapper.textContent=label;

      const select=document.createElement('select');

      const prompt=document.createElement('option');

      prompt.value='';
      prompt.textContent='Choose player';

      select.append(prompt);

      choices.forEach((p,i)=>{

        const o=document.createElement('option');

        o.value=String(i);
        o.textContent=p.name+' ('+p.role+')';

        select.append(o);

      });

      wrapper.append(select);
      grid.append(wrapper);

      return select;

    }

    const a=field(
      'Opening batter — striker',
      batters
    );

    const b=field(
      'Opening batter — non-striker',
      batters
    );

    const c=field(
      'Opening bowler',
      bowlers
    );

    // Prevent the same player opening at both ends.

    function filterOpeners(){

      for(const o of a.options){

        o.disabled=
          o.value!==''&&o.value===b.value;

      }

      for(const o of b.options){

        o.disabled=
          o.value!==''&&o.value===a.value;

      }

    }

    a.addEventListener('change',filterOpeners);
    b.addEventListener('change',filterOpeners);

    const message=document.createElement('p');

    message.setAttribute('role','alert');
    message.className='kkOpeningMessage';

    const confirm=document.createElement('button');

    confirm.type='button';

    confirm.textContent=chase
      ?'START SECOND INNINGS'
      :'START MATCH';

    confirm.addEventListener('click',()=>{

      if(
        session!==matchSession||
        !panel.isConnected
      )return;

      if(
        !a.value||
        !b.value||
        !c.value||
        a.value===b.value
      ){

        message.textContent=
          'Choose two different opening batters and one eligible bowler.';

        return;

      }

      const s=batters[Number(a.value)];
      const n=batters[Number(b.value)];
      const bowler=bowlers[Number(c.value)];

      if(
        !s||
        !n||
        s===n||
        !bowler||
        !eligible(bowler)||
        !battingTeam.includes(s)||
        !battingTeam.includes(n)||
        !bowlingTeam.includes(bowler)
      ){

        message.textContent=
          'Invalid selection. Please choose again.';

        return;

      }

      if(!chase){

        if(
          countEligibleBowlers(teamA)<5||
          countEligibleBowlers(teamB)<5
        ){

          message.textContent=
            'Both teams must have at least five eligible bowlers.';

          return;

        }

        startMatch();

        if(
          matchSession===session||
          !live()||
          matchOver
        )return;

        panel.remove();

      }

      else if(
        !secondInnings||
        matchOver||
        balls!==0||
        !live()
      ){

        return;

      }

      // Apply manual selections before the first delivery.

      striker=s;
      nonStriker=n;
      currentBowler=bowler;

      newBatsmanSettling=false;

      controls(false);

      updateScoreboard(
        chase
          ?'Second innings started!'
          :'Match started!'
      );

    });

    panel.append(grid,message,confirm);

    host.replaceChildren(panel);

  }

  function install(){

    if($('kkOpeningCSS'))return;

    const style=document.createElement('style');

    style.id='kkOpeningCSS';

    style.textContent=`

      .kkOpeningPicker {
        max-width:950px;
        margin:12px auto;
        padding:clamp(14px,3vw,25px);
        text-align:left;
        background:#10202b;
        border:1px solid var(--accent,#f6ba4b);
        border-radius:14px;
        color:#f1f4fa;
      }

      .kkOpeningPicker h2 {
        font-family:Orbitron,sans-serif;
        font-size:clamp(20px,3vw,29px);
        color:#fff;
        margin:0 0 12px;
      }

      .kkOpeningPicker p {
        color:#b9c9d6;
      }

      .kkOpeningGrid {
        display:grid;
        grid-template-columns:
          repeat(auto-fit,minmax(175px,1fr));
        gap:14px;
        margin:20px 0;
      }

      .kkOpeningGrid label {
        display:block;
        padding:14px;
        background:#1a2d3b;
        border:1px solid #3b5361;
        border-radius:10px;
        color:#fff;
        font-size:13px;
        font-weight:800;
      }

      .kkOpeningGrid select {
        display:block;
        width:100%;
        max-width:100%;
        margin:12px 0 0;
        background:#0b1720;
        border:1px solid #536978;
        color:white;
      }

      .kkOpeningPicker button {
        width:100%;
        margin:8px 0 0;
        font-weight:800;
      }

      .kkOpeningMessage {
        color:#ffb5b5!important;
      }

    `;

    document.head.append(style);

    /* FIRST INNINGS — AFTER TOSS */

    const originalDecision=window.chooseDecision;

    window.chooseDecision=function(...args){

      const result=originalDecision.apply(this,args);

      if (!window.kkMatchXI?.open?.(
    () => picker(false),
    args[0],
    args[1]
)) {
    picker(false);
}

      return result;

    };

    /* SECOND INNINGS — PAUSE AND SELECT */

    const originalBall=window.nextBall;

    window.nextBall=function(...args){

      if(
        live()&&
        $('kkSecondOpeningPicker')?.parentElement===$('scoreboard')
      ){

        return;

      }

      const wasSecond=secondInnings;

      const result=originalBall.apply(this,args);

      if(
        !wasSecond&&
        secondInnings&&
        !matchOver&&
        live()
      ){

        if(autoPlayTimer){

          clearTimeout(autoPlayTimer);

        }

        autoPlayTimer=null;

        // Prevent the previous autoplay session continuing.

        matchSession++;

        striker=null;
        nonStriker=null;
        currentBowler=null;

        controls(true);

        picker(true);

      }

      return result;

    };

  }

  if(document.readyState==='loading'){

    document.addEventListener(
      'DOMContentLoaded',
      install
    );

  }

  else{

    install();

  }

})();
