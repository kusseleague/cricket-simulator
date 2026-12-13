/* KWICK KRICK — TOURNAMENT SUPER OVER GRAPHICS */
(() => {
    'use strict';

    const $ = id => document.getElementById(id);
    const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
        '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    }[c]));

    const histories = new WeakMap();

    const pending = () => typeof pendingKnockoutSuperOver !== 'undefined'
        ? pendingKnockoutSuperOver : null;

    const getFixture = p => p && typeof tournamentFixtures !== 'undefined'
        ? tournamentFixtures[p.fixtureIndex] : null;

    function roundState(p) {

        let state = histories.get(p);

        if (!state || state.round !== p.round) {
            state = {
                round:p.round,
                prev:{},
                tiles:{A:[], B:[]}
            };

            histories.set(p,state);
        }

        return state;
    }

    function readBoard(p, message) {

        const f = getFixture(p), l = p?.live;

        if (!f || !l) return null;

        const state = roundState(p);
        const prev = state.prev[l.side];

        if (prev && l.balls === prev.balls + 1) {
            state.tiles[l.side][l.balls - 1] = l.wickets > prev.wickets
                ? 'W' : String(l.score - prev.score);
        }

        state.prev[l.side] = {
            balls:l.balls,
            score:l.score,
            wickets:l.wickets
        };

        return {
            round:p.round,
            innings:p.innings,
            active:l.side,

            teams:[p.firstSide,p.secondSide].map(side => {

                const team = side === 'A' ? f.teamA : f.teamB;

                const stats = side === l.side ? l :
                    (p.innings === 2 ? {
                        score:p.firstScore,
                        wickets:p.firstWickets,
                        balls:p.firstBalls
                    } : {
                        score:0,
                        wickets:0,
                        balls:0
                    });

                return {
                    side,
                    name:team.name,
                    score:stats.score,
                    wickets:stats.wickets,
                    balls:stats.balls
                };
            }),

            tiles:[...state.tiles[l.side]],
            score:l.score,
            balls:l.balls,
            wickets:l.wickets,
            target:l.target,

            striker:l.striker?.name || 'ALL OUT',
            nonStriker:l.nonStriker?.name || '—',
            bowler:l.bowler?.name || '—',

            message:message ?? state.message ?? '',

            original:`${f.teamA.name} ${p.scoreA} — ${p.scoreB} ${f.teamB.name}`,

            finished:l.balls >= 6 || l.wickets >= 2 ||
                (p.innings===2 && l.score>=l.target)
        };
    }

    function render(b, result = null) {

        if (!b || !$('scoreboard')) return;

        const status = result
            ? (result.tied ? 'SUPER OVER TIED' : 'MATCH COMPLETE')
            : 'SUPER OVER LIVE';

        const cards = b.teams.map(t => `
            <div class="soScore ${t.side===b.active?'active':''}">

                <span>
                    ${t.side===b.active?'BATTING':'OPPOSITION'}
                </span>

                <h3>${esc(t.name)}</h3>

                <strong>${t.score}/${t.wickets}</strong>

                <span>${t.balls}/6 BALLS</span>

            </div>
        `).join('');

        const tiles = Array.from({length:6},(_,i) => {

            const done = i < b.balls;

            const value = done
                ? (b.tiles[i] ?? '✓')
                : i+1;

            const kind = done
                ? (value==='W'?'wicket':
                    ['4','6'].includes(value)?'boundary':'')
                : '';

            return `
                <div class="soBall
                    ${done?'done':''}
                    ${kind}
                    ${done && i===b.balls-1?'last':''}">
                    ${esc(value)}
                </div>
            `;
        }).join('');

        const verdict = result ? `

            <div class="kkKsoResult">

                <h2>
                    ${result.tied
                        ?'🤝 SUPER OVER TIED!'
                        :'🏆 '+esc(result.winner)+' WINS!'}
                </h2>

                ${b.teams.map(t=>`
                    <p>${esc(t.name)}: ${t.score}/${t.wickets}</p>
                `).join('')}

                ${result.tied?`
                    <p>Super Over ${result.nextRound} required.</p>
                `:''}

                <div class="kkKsoRounds">

                    ${result.rounds.map(r=>`
                        <div>
                            SO ${r.round}: ${esc(result.a)}
                            ${r.scoreA} – ${r.scoreB}
                            ${esc(result.b)}
                            ${r.tied?' · TIED':''}
                        </div>
                    `).join('')}

                </div>

                <button type="button"
                    onclick="${result.tied
                        ?'showSuperOverSelection()'
                        :'returnToTournament()'}">

                    ${result.tied
                        ?'🏏 Select Super Over Players'
                        :'🏆 Return to Tournament'}

                </button>

            </div>

        ` : `

            <button type="button"
                class="kkKsoNext"
                onclick="nextSuperOverBall()"
                ${b.finished?'disabled':''}>

                🏏 Next Ball

            </button>
        `;

        $('scoreboard').innerHTML = `

            <div class="kkKso">

                <div class="soLiveTop">

                    <span>
                        <i class="soLiveDot"></i>
                        ${status} · ROUND ${b.round}
                    </span>

                    <span>INNINGS ${b.innings} / 2</span>

                </div>

                <div class="soScores">
                    ${cards}
                </div>

                <div class="soBallRow">
                    ${tiles}
                </div>

                <div class="soPressure">

                    <span>
                        ${b.innings===2
                            ?'TARGET '+b.target
                            :'SET THE TARGET'}
                    </span>

                    <span>
                        ${b.innings===2
                            ?'NEED '+Math.max(0,b.target-b.score)
                                +' FROM '+(6-b.balls)+' BALLS'
                            :(6-b.balls)+' BALLS REMAINING'}
                    </span>

                    <span>
                        ${Math.max(0,2-b.wickets)} WICKETS LEFT
                    </span>

                </div>

                <div class="kkKsoPlayers">

                    <span>
                        🏏 Striker: ${esc(b.striker)}
                    </span>

                    <span>
                        🏏 Non-Striker: ${esc(b.nonStriker)}
                    </span>

                    <span>
                        🎯 Bowler: ${esc(b.bowler)}
                    </span>

                </div>

                <div class="kkKsoEvent">
                    ${esc(b.message)}
                </div>

                <div class="kkKsoAction">
                    ${verdict}
                </div>

                <div class="kkKsoOriginal">
                    Original match: ${esc(b.original)}
                </div>

            </div>
        `;
    }

    function wrap(name, after) {

        const original = window[name];

        if (typeof original !== 'function') return;

        window[name] = function(...args) {

            let before;

            if (name === 'finishSuperOverInnings') {

                try {
                    before = readBoard(pending());
                }

                catch (error) {
                    console.warn('[Knockout graphics]',error);
                }
            }

            const p = pending();
            const f = getFixture(p);

            const output = original.apply(this,args);

            try {
                after(p,f,before,args);
            }

            catch (error) {
                console.warn('[Knockout graphics]',error);
            }

            return output;
        };
    }

    function wrapIntro() {

        const area = $('scoreboard');

        if (!pending() || !area ||
            area.querySelector('.kkKso')) return;

        const panel = document.createElement('div');

        panel.className = 'kkKso kkKsoIntro';

        while (area.firstChild) {
            panel.append(area.firstChild);
        }

        area.append(panel);
    }

    function install() {

        if ($('kkKnockoutSOCSS')) return;

        const style = document.createElement('style');

        style.id = 'kkKnockoutSOCSS';

        style.textContent = `

            #scoreboard .kkKso {
                background:#170f18;
                color:#f9edf0;
                border:1px solid #763745;
                border-radius:18px;
                padding:clamp(16px,4vw,32px);
                font:15px Inter,"Segoe UI",sans-serif;
                line-height:1.5;
                text-align:left;
                overflow:hidden;
            }

            #scoreboard .kkKso h3 {
                font:800 17px Orbitron,sans-serif;
                color:#fff;
                margin:20px 0 24px;
                text-align:left;
            }

            #scoreboard .kkKso .soScore strong {
                display:block;
                font:900 clamp(29px,6vw,52px) Orbitron,sans-serif;
                color:#fff;
                margin:8px 0;
            }

            #scoreboard .kkKsoPlayers {
                display:flex;
                flex-wrap:wrap;
                gap:10px 24px;
                margin:16px 0;
                color:#f4cbd0;
            }

            #scoreboard .kkKsoEvent {
                min-height:30px;
                text-align:center;
                font:700 15px Orbitron,sans-serif;
                color:#ffc56d;
                margin:24px 0;
            }

            #scoreboard .kkKsoAction {
                text-align:center;
                padding:14px 0 20px;
            }

            #scoreboard .kkKso button {
                background:linear-gradient(
                    135deg,#ee403d,#a9223b
                )!important;
                color:#fff!important;
                border:1px solid #ff7770!important;
                border-radius:9px;
                padding:12px 18px;
                font-weight:800;
                cursor:pointer;
            }

            #scoreboard .kkKso button:disabled {
                opacity:.45;
                cursor:not-allowed;
            }

            #scoreboard .kkKso button.kkKsoNext {
                width:min(100%,480px);
                font:800 19px Orbitron,sans-serif;
                padding:18px;
                box-shadow:0 0 25px #f43d3d30!important;
            }

            #scoreboard .kkKsoResult h2 {
                font:900 clamp(23px,4vw,38px)
                    Orbitron,sans-serif!important;
                color:#fff;
                margin:15px 0 22px!important;
            }

            #scoreboard .kkKsoResult p {
                color:#f4cbd0;
                margin:10px 0;
            }

            #scoreboard .kkKsoRounds {
                color:#ffc56d;
                margin:16px 0;
                font-size:12px;
            }

            #scoreboard .kkKsoOriginal {
                text-align:center;
                color:#caa7b3;
                font-size:12px;
                border-top:1px solid #57313c;
                padding-top:13px;
            }

            #scoreboard .kkKsoIntro {
                text-align:center;
            }

            #scoreboard .kkKsoIntro h3 {
                text-align:center;
            }

            #scoreboard .kkKsoIntro select {
                background:#160e17;
                color:#fff;
                border:1px solid #78414f;
                border-radius:8px;
                padding:10px;
                max-width:100%;
            }

            #scoreboard .kkKsoIntro hr {
                border:0;
                border-top:1px solid #57313c;
                margin:20px 0;
            }
        `;

        document.head.append(style);

        wrap('initialiseKnockoutSuperOver', wrapIntro);

        wrap('showSuperOverSelection', wrapIntro);

        wrap('updateSuperOverScoreboard', (p,f,b,args) => {

            if (!p?.live) return;

            roundState(p).message = args[0] || '';

            render(readBoard(p,args[0]));
        });

        wrap('finishSuperOverInnings', (p,f,b) => {

            if (!p || !f || !b || b.innings !== 2) return;

            const tied =
                pending() === p &&
                p.round === b.round+1 &&
                !p.live;

            if (!tied &&
                !(f.played && f.decidedBySuperOver && f.winner)) {
                return;
            }

            render(b, {
                tied,
                nextRound:p.round,
                winner:f.winner?.name,
                a:f.teamA.name,
                b:f.teamB.name,
                rounds:f.superOverResults || p.results || []
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded',install);
    } else {
        install();
    }

})();
