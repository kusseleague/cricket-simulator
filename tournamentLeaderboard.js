/* KWICK KRICK — TOURNAMENT LEADERBOARD */

(() => {

    "use strict";

    const MIN_BAT_BALLS = 20;
    const MIN_BOWL_BALLS = 12;

    let category = "runs";

    const categories = {
        runs: "Most Runs",
        wickets: "Most Wickets",
        economy: "Best ER",
        average: "Best AVG",
        strikeRate: "Best SR"
    };

    const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    }[c]));

    const number = v => Number.isFinite(Number(v))
        ? Math.max(0,Number(v))
        : 0;

    function collect() {

        const players = new Map();

        let recorded = 0;
        let completed = 0;

        function player(name, team) {

            const key = JSON.stringify([name,team]);

            if (!players.has(key)) {

                players.set(key, {
                    name,
                    team,
                    runs:0,
                    balls:0,
                    dismissals:0,
                    wickets:0,
                    bowlBalls:0,
                    conceded:0
                });

            }

            return players.get(key);
        }

        tournamentFixtures.forEach(f => {

            if (!f.played) return;

            completed++;

            const a = f.matchCentre;

            if (!a?.innings?.[0] ||
                !a?.innings?.[1] ||
                !a.names?.[0] ||
                !a.names?.[1]) return;

            recorded++;

            a.innings.forEach((c,i) => {

                const battingTeam = a.names[i];
                const bowlingTeam = a.names[1-i];

                [...new Set(c.lineup || [])].forEach(name => {

                    const s = c.batters?.[name];

                    if (!s) return;

                    const p = player(name,battingTeam);

                    p.runs += number(s.runs);
                    p.balls += number(s.balls);
                    p.dismissals += s.out ? 1 : 0;

                });

                [...new Set(c.bowlLineup || [])].forEach(name => {

                    const s = c.bowlers?.[name];

                    if (!s) return;

                    const p = player(name,bowlingTeam);

                    p.wickets += number(s.wickets);
                    p.bowlBalls += number(s.balls);
                    p.conceded += number(s.runs);

                });

            });

        });

        return {
            players:[...players.values()],
            recorded,
            completed
        };

    }

    function rankings(players) {

        return players.map(p => {

            let value = null;

            switch(category) {

                case "runs":
                    if (p.runs > 0) value = p.runs;
                    break;

                case "wickets":
                    if (p.wickets > 0) value = p.wickets;
                    break;

                case "economy":
                    if (p.bowlBalls >= MIN_BOWL_BALLS) {
                        value = p.conceded * 6 / p.bowlBalls;
                    }
                    break;

                case "average":
                    if (
                        p.dismissals > 0 &&
                        p.balls >= MIN_BAT_BALLS
                    ) {
                        value = p.runs / p.dismissals;
                    }
                    break;

                case "strikeRate":
                    if (p.balls >= MIN_BAT_BALLS) {
                        value = p.runs * 100 / p.balls;
                    }
                    break;

            }

            return {...p,value};

        }).filter(p => p.value !== null)

          .sort((a,b) =>
            (category === "economy"
                ? a.value - b.value
                : b.value - a.value)
            || a.name.localeCompare(b.name)
          );

    }

    function render() {

        const host =
            document.getElementById("kkLeaderboardHost");

        if (!host) return;

        const data = collect();
        const rows = rankings(data.players);

        const wholeNumber =
            category === "runs" ||
            category === "wickets";

        const qualification = {
            runs:"",
            wickets:"",
            economy:`Minimum ${MIN_BOWL_BALLS} legal balls bowled`,
            average:`Minimum ${MIN_BAT_BALLS} balls faced and one dismissal`,
            strikeRate:`Minimum ${MIN_BAT_BALLS} balls faced`
        };

        host.innerHTML = `

            <h2>TOURNAMENT LEADERBOARD</h2>

            <p>
                Statistics recorded from
                ${data.recorded}/${data.completed}
                completed matches.
            </p>

            <div class="kkLBFilters">

                ${Object.entries(categories).map(([key,label]) => `
                    <button
                        class="${key===category ? "active" : ""}"
                        onclick="kkLeaderboard.select('${key}')">
                        ${label}
                    </button>
                `).join("")}

            </div>

            ${qualification[category]
                ? `<p class="kkLBQualification">
                    ${qualification[category]}
                   </p>`
                : ""}

            <div class="kkLBTable">

                <table>

                    <thead>

                        <tr>
                            <th>POS</th>
                            <th>PLAYER</th>
                            <th>TEAM</th>
                            <th>${categories[category]}</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${rows.map((p,i) => {

                            const logo =
                                window.stumpsTeamCustomLogo?.(p.team) ||
                                window.kkDefaultTeamLogo?.(p.team);

                            return `

                                <tr class="${i===0 ? "leader" : ""}">

                                    <td>${i+1}</td>

                                    <td>${esc(p.name)}</td>

                                    <td>
                                        <div class="kkLBTeam">

                                            ${logo ? `
                                                <img src="${esc(logo)}" alt="">
                                            ` : ""}

                                            ${esc(p.team)}

                                        </div>
                                    </td>

                                    <td class="kkLBValue">
                                        ${wholeNumber
                                            ? p.value
                                            : p.value.toFixed(2)}
                                    </td>

                                </tr>
                            `;

                        }).join("") || `
                            <tr>
                                <td colspan="4">
                                    No qualifying player statistics yet.
                                </td>
                            </tr>
                        `}

                    </tbody>

                </table>

            </div>
        `;

    }

    const style = document.createElement("style");

    style.textContent = `

        #kkLeaderboardHost .kkLBFilters {
            display:flex;
            flex-wrap:wrap;
            gap:8px;
            margin:22px 0;
        }

        #kkLeaderboardHost .kkLBFilters button {
            flex:1;
            padding:13px 10px;
            background:#192632;
            color:#aebbc8;
            border:1px solid #354557;
            border-radius:7px;
            font-weight:bold;
        }

        #kkLeaderboardHost .kkLBFilters button.active {
            background:#302921;
            color:#f6ba4b;
            border-color:#f6ba4b;
        }

        .kkLBQualification {
            font-size:12px;
            color:#aab8c7;
        }

        .kkLBTable {
            overflow-x:auto;
        }

        #kkLeaderboardHost table {
            width:100%;
            border-collapse:separate;
            border-spacing:0 5px;
        }

        #kkLeaderboardHost th {
            background:#121e29;
            color:#f6ba4b;
            padding:15px;
            text-transform:uppercase;
        }

        #kkLeaderboardHost td {
            padding:15px;
            background:#192735;
            color:#f1f5f9;
        }

        #kkLeaderboardHost tr.leader td {
            background:#383023;
        }

        #kkLeaderboardHost tr.leader td:first-child {
            border-left:3px solid #f6ba4b;
        }

        .kkLBTeam {
            display:flex;
            align-items:center;
            gap:10px;
        }

        .kkLBTeam img {
            width:30px;
            height:30px;
            object-fit:contain;
        }

        #kkLeaderboardHost .kkLBValue {
            font-family:Orbitron,sans-serif;
            color:#f6ba4b;
            font-weight:800;
            font-size:20px;
        }

    `;

    document.head.appendChild(style);

    window.kkLeaderboard = {

        render,

        select(next) {

            if (!Object.hasOwn(categories,next)) return;

            category = next;

            render();

        }

    };

})();
