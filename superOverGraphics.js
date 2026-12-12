/* KWICK KRICK — STANDALONE SUPER OVER GRAPHICS */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);

  const esc = v => String(v ?? '').replace(/[&<>"']/g,
    c => ({
      '&':'&amp;',
      '<':'&lt;',
      '>':'&gt;',
      '"':'&quot;',
      "'":'&#39;'
    }[c]));

  const history = [[], []];

  function readLive(){

    const area=$('superContent');

    if(!area)return null;

    const heads=[...area.children]
      .filter(el=>el.tagName==='H3');

    const inn=/^Innings ([12])$/
      .exec(heads[2]?.textContent.trim()||'');

    if(!inn)return null;

    const teams=heads.slice(0,2).map(h=>{

      const m=/^(.*?)\s+—\s+(\d+)\/(\d+)\s+\((\d+)\/6\)$/
        .exec(h.textContent.trim());

      return m?{
        name:m[1],
        runs:Number(m[2]),
        wickets:Number(m[3]),
        balls:Number(m[4])
      }:null;

    });

    if(teams.some(t=>!t))return null;

    return {
      area,
      heads,
      teams,
      i:Number(inn[1])-1,
      msg:heads[3]?.textContent.trim()||''
    };

  }

  function ballLabel(msg){

    if(/WICKET/i.test(msg))return 'W';
    if(/SIX!/i.test(msg))return '6';
    if(/FOUR!/i.test(msg))return '4';

    return /^(\d+) RUN/i.exec(msg)?.[1]||'✓';

  }

  function install(){

    const panel=$('superOverPanel');

    if(!panel||$('soGraphicsCSS'))return;

    const style=document.createElement('style');

    style.id='soGraphicsCSS';

    style.textContent=`

      body.kk-super-graphics {
        background:#10090d;
        padding:20px clamp(12px,5vw,70px) 60px;
      }

      body.kk-super-graphics::before {
        background-image:
          linear-gradient(180deg,#160810c4,#10090d 90%),
          url("FADED CHANDIGARH.jpeg");
        opacity:.6;
      }

      body.kk-super-graphics #stumpsHud {
        opacity:.2;
      }

      body.kk-super-graphics>.kk-legacy-chrome {
        display:none!important;
      }

      #superOverPanel {
        max-width:1200px;
        margin:0 auto!important;
        padding:0!important;
        background:#170e16!important;
        border:1px solid #763745!important;
        border-radius:18px!important;
        overflow:hidden;
        color:#f9edf0;
      }

      #superOverPanel>h2,
      #superOverPanel>p {
        display:none;
      }

      #superOverPanel>button {
        margin:15px 24px;
      }

      #superOverPanel h2,
      #superOverPanel h3 {
        font-family:Orbitron,Inter,sans-serif;
        color:#fff;
      }

      #soHeader {
        position:relative;
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:20px;
        min-height:260px;
        padding:clamp(22px,5vw,52px);
        background:
          linear-gradient(105deg,#270810f5,#350d1ab8 55%,#16071054),
          url("FADED CHANDIGARH.jpeg") center/cover;
        border-bottom:4px solid #ff453f;
        box-shadow:0 0 45px #fa253736;
      }

      #soHeader h1 {
        font:900 clamp(35px,7vw,80px)/1 Orbitron,sans-serif;
        text-align:left;
        margin:13px 0;
        color:white;
        text-shadow:0 0 25px #ff342f66;
      }

      #soHeader p {
        color:#ffb6a8;
        font-size:13px;
        letter-spacing:.1em;
        font-weight:700;
      }

      .soKicker {
        color:#ffc56d;
        font:800 11px Orbitron,sans-serif;
        letter-spacing:.16em;
      }

      .soEmblem {
        flex:none;
        width:130px;
        aspect-ratio:1;
        display:grid;
        place-content:center;
        text-align:center;
        border:2px solid #ff644b;
        border-radius:50%;
        box-shadow:
          0 0 35px #ff3b3b44,
          inset 0 0 35px #ff3b3b22;
        background:#160a13a0;
      }

      .soEmblem strong {
        font:900 55px Orbitron,sans-serif;
        color:#fff;
      }

      .soEmblem small {
        font-size:10px;
        letter-spacing:.15em;
        color:#ffc56d;
      }

      #superContent {
        padding:clamp(16px,4vw,32px);
        text-align:left;
      }

      #superContent p {
        color:#f4cbd0;
      }

      #superContent hr {
        border:0;
        border-top:1px solid #57313c;
        margin:20px 0;
      }

      #superOverPanel button {
        background:linear-gradient(135deg,#ee403d,#a9223b)!important;
        color:white!important;
        border:1px solid #ff7770!important;
        box-shadow:none!important;
        border-radius:9px;
        padding:12px 18px;
        font-weight:800;
      }

      #superOverPanel button:disabled {
        opacity:.45;
        cursor:not-allowed;
      }

      #superOverPanel input,
      #superOverPanel select {
        background:#160e17;
        color:white;
        border:1px solid #78414f;
        border-radius:8px;
        padding:12px;
        max-width:100%;
        box-shadow:none;
      }

      #superContent.soSetup {
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:16px;
        align-items:start;
      }

      #superContent.soSetup> :not(#superTeam0):not(#superTeam1) {
        grid-column:1/-1;
      }

      #superContent.soSetup>hr {
        display:none;
      }

      #superTeam0,#superTeam1 {
        min-width:0;
        background:#241520;
        border:1px solid #754354;
        border-radius:14px;
        padding:20px;
      }

      #superTeam0 {
        border-top:3px solid #45baff;
      }

      #superTeam1 {
        border-top:3px solid #ff544f;
      }

      #superTeam0 input,
      #superTeam1 input,
      #superTeam0 select,
      #superTeam1 select {
        display:block;
        width:100%;
        margin:8px 0;
      }

      #superContent .soOriginal {
        display:none!important;
      }

      .soLiveTop {
        display:flex;
        justify-content:space-between;
        gap:10px;
        align-items:center;
        margin-bottom:15px;
        color:#ffb49a;
      }

      .soLiveDot {
        display:inline-block;
        width:9px;
        height:9px;
        border-radius:50%;
        background:#ff4848;
        box-shadow:0 0 14px #ff4848;
        margin-right:8px;
      }

      .soScores {
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:12px;
      }

      .soScore {
        min-width:0;
        padding:20px;
        background:#221723;
        border:1px solid #65404f;
        border-radius:12px;
        overflow-wrap:anywhere;
      }

      .soScore.active {
        border-color:#ff7862;
        box-shadow:inset 0 0 20px #f8473420;
      }

      .soScore strong {
        display:block;
        font:900 clamp(29px,6vw,52px) Orbitron,sans-serif;
        color:white;
        margin:8px 0;
      }

      .soScore span {
        color:#ffc56d;
        font:800 13px Inter,sans-serif;
      }

      .soBallRow {
        display:grid;
        grid-template-columns:repeat(6,minmax(0,1fr));
        gap:8px;
        margin:18px 0;
      }

      .soBall {
        height:clamp(40px,8vw,72px);
        display:grid;
        place-content:center;
        background:#1b1420;
        border:1px solid #5c424c;
        border-radius:10px;
        color:#a78896;
        font:800 clamp(14px,3vw,24px) Orbitron,sans-serif;
      }

      .soBall.done {
        background:#39212b;
        color:white;
        border-color:#ad5964;
      }

      .soBall.boundary {
        background:#f0b04d;
        color:#1b1017;
        border-color:#ffdf92;
      }

      .soBall.wicket {
        background:#b91f39;
        color:white;
        border-color:#ff6a74;
      }

      .soBall.last {
        box-shadow:0 0 17px #ff6b5266;
        animation:soPop .28s ease-out;
      }

      @keyframes soPop {
        from {transform:scale(.85)}
        to {transform:scale(1)}
      }

      .soPressure {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px;
        flex-wrap:wrap;
        padding:16px 20px;
        border:1px solid #ef7b514f;
        border-radius:10px;
        background:linear-gradient(90deg,#4d1628,#261825);
        color:#ffd6a7;
        font-weight:800;
      }

      #superContent.soLive>p {
        display:inline-block;
        margin:16px 20px 10px 0;
      }

      #superContent .soEvent {
        color:#ffc56d;
        text-align:center;
        min-height:30px;
      }

      #superActions {
        padding:18px 0;
        text-align:center;
      }

      #superActions button[onclick="superNextBall()"] {
        width:min(100%,480px);
        font:800 19px Orbitron,sans-serif;
        padding:18px;
        box-shadow:0 0 25px #f43d3d30!important;
      }

      @media(max-width:650px) {

        #superContent.soSetup,.soScores {
          grid-template-columns:1fr;
        }

        .soEmblem {
          display:none;
        }

        #soHeader {
          min-height:200px;
        }

      }

      @media(prefers-reduced-motion:reduce) {
        .soBall.last {
          animation:none;
        }
      }

    `;

    document.head.append(style);

    function decorate(){

      observer.disconnect();

      try{

        const showing=
          getComputedStyle(panel).display!=='none';

        document.body.classList.toggle(
          'kk-super-graphics',showing
        );

        if(!showing)return;

        const area=$('superContent');

        if(!area)return;

        if(!$('soHeader')){

          const header=document.createElement('div');

          header.id='soHeader';

          header.innerHTML=`

            <div>

              <span class="soKicker">
                KWICK KRICK / SUDDEN DEATH
              </span>

              <h1>SUPER OVER</h1>

              <p>
                6 BALLS · 2 WICKETS · EVERYTHING ON THE LINE
              </p>

            </div>

            <div class="soEmblem">
              <strong>06</strong>
              <small>DELIVERIES</small>
            </div>

          `;

          panel.prepend(header);

        }

        const setup=!!$('superTeam0');

        area.classList.toggle('soSetup',setup);

        if(setup){
          history[0]=[];
          history[1]=[];
        }

        const state=readLive();

        area.classList.toggle('soLive',!!state);

        if(!state)return;

        const {teams,i,heads}=state;

        const t=teams[i];

        [...area.children]
          .filter(el=>el.tagName==='H2'||el.tagName==='HR')
          .forEach(el=>el.classList.add('soOriginal'));

        heads.slice(0,3)
          .forEach(el=>el.classList.add('soOriginal'));

        if(heads[3]){
          heads[3].classList.add('soEvent');
        }

        [...area.children]
          .filter(el=>
            el.tagName==='P'&&
            /^(Overs:|Target:)/.test(el.textContent.trim())
          )
          .forEach(el=>el.classList.add('soOriginal'));

        $('soLiveBoard')?.remove();

        const board=document.createElement('div');

        board.id='soLiveBoard';

        const result=!!$('superActions')?.querySelector(
          'button[onclick="superOverNewMatch()"]'
        );

        board.innerHTML=`

          <div class="soLiveTop">

            <span>
              <i class="soLiveDot"></i>
              ${result?'MATCH COMPLETE':'SUPER OVER LIVE'}
            </span>

            <span>INNINGS ${i+1} / 2</span>

          </div>

          <div class="soScores">

            ${teams.map((x,j)=>`

              <div class="soScore ${j===i?'active':''}">

                <span>
                  ${j===i?'BATTING':'OPPOSITION'}
                </span>

                <h3>${esc(x.name)}</h3>

                <strong>${x.runs}/${x.wickets}</strong>

                <span>${x.balls}/6 BALLS</span>

              </div>

            `).join('')}

          </div>

          <div class="soBallRow">

            ${Array.from({length:6},(_,j)=>{

              const done=j<t.balls;

              const value=done
                ?(history[i][j]||'✓')
                :j+1;

              const kind=done
                ?(value==='W'
                  ?'wicket'
                  :value==='4'||value==='6'
                    ?'boundary'
                    :'')
                :'';

              return `

                <div class="soBall
                  ${done?'done':''}
                  ${kind}
                  ${done&&j===t.balls-1?'last':''}">

                  ${value}

                </div>

              `;

            }).join('')}

          </div>

          <div class="soPressure">

            <span>
              ${i===1
                ?'TARGET '+(teams[0].runs+1)
                :'SET THE TARGET'}
            </span>

            <span>
              ${i===1
                ?'NEED '+Math.max(0,teams[0].runs+1-t.runs)+
                 ' FROM '+(6-t.balls)+' BALLS'
                :(6-t.balls)+' BALLS REMAINING'}
            </span>

            <span>
              ${Math.max(0,2-t.wickets)} WICKETS LEFT
            </span>

          </div>

        `;

        area.prepend(board);

      }

      finally{

        observer.observe(panel,{
          childList:true,
          subtree:true,
          attributes:true,
          attributeFilter:['style']
        });

      }

    }

    const observer=new MutationObserver(decorate);

    const original=window.superNextBall;

    if(typeof original==='function'){

      window.superNextBall=function(...args){

        const before=readLive();

        const result=original.apply(this,args);

        const after=readLive();

        if(
          before&&after&&
          after.i===before.i&&
          after.teams[after.i].balls>
          before.teams[before.i].balls
        ){

          history[after.i][after.teams[after.i].balls-1]=
            ballLabel(after.msg);

        }

        decorate();

        return result;

      };

    }

    decorate();

  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',install);
  }
  else{
    install();
  }

})();
