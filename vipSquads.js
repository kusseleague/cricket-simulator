/* KWICK KRICK — SEASON 9 VIP SQUADS + POST-TOSS XI */

(() => {
  "use strict";

  const squads = {
    arit: [
      "Hashim Amla", "Vaibhav Sooryavanshi",
      "Tim Seifert", "Mitchell Marsh",
      "Tilak Varma", "Glenn Maxwell",
      "Shashank Singh", "Chris Morris",
      "Mustafizur Rahman", "Shahid Afridi",
      "Imran Tahir", "Murugan Ashwin",
      "Axar Patel", "Reeza Hendricks",
      "James Faulkner", "Glenn Phillips",
      "Devon Conway", "Sandeep Sharma",
      "Jason Behrendorff", "MD Amir"
    ],

    aaron: [
      "David Warner", "Chris Gayle",
      "Faf du Plessis", "Suresh Raina",
      "Brendon McCullum", "Marcus Stoinis",
      "Ben Stokes", "Kuldeep Yadav",
      "Harbhajan Singh", "Mohammed Shami",
      "Jasprit Bumrah", "S. Dhawan",
      "Chris Lynn", "Aaron Finch",
      "Gautam Gambhir", "Rovman Powell",
      "Colin Munro", "VC Varun",
      "Tim Southee", "Naveen-ul-Haq"
    ],

    sumit: [
      "Priyansh Arya", "Prabhsimran Singh",
      "Rohit Sharma", "Shubman Gill",
      "Jos Buttler", "DJ Bravo",
      "Kieron Pollard", "Krunal Pandya",
      "Piyush Chawla", "Lasith Malinga",
      "Mitchell Starc", "Sachin Tendulkar",
      "Jonny Bairstow", "Ish Sodhi",
      "Tom Curran", "Yuvraj Singh",
      "Quinton de Kock", "Lungi Ngidi",
      "Shardul Thakur", "Justin Mosca"
    ],

    sahib: [
      "Sai Sudharsan", "Matthew Hayden",
      "Lendl Simmons", "Heinrich Klaasen",
      "David Miller", "Shane Watson",
      "Sikandar Raza", "Jason Holder",
      "Mujeeb Ur Rahman", "Mitchell Johnson",
      "Josh Hazlewood", "Yuzvendra Chahal",
      "Rassie van der Dussen", "Adam Zampa",
      "Daryl Mitchell", "Shadab Khan",
      "Will Jacks", "Nicholas Pooran",
      "Mohammad Nabi"
    ],

    baljot: [
      "MS Dhoni", "Ravindra Jadeja",
      "Bhuvneshwar Kumar", "Sunil Narine",
      "AB de Villiers", "Keshav Maharaj",
      "Alex Hales", "Iftikhar Ahmed",
      "Chris Woakes", "Phil Salt",
      "Finn Allen", "Mohit Sharma",
      "Harry Brook", "Shakib Al Hasan",
      "Josh Inglis", "Prasidh Krishna",
      "Kagiso Rabada", "Trent Boult",
      "Sanju Samson", "Abhishek Sharma"
    ],

    faizan: [
      "Virat Kohli", "Travis Head",
      "Joe Root", "Ishan Kishan",
      "Babar Azam", "KL Rahul",
      "Shreyas Iyer", "Hardik Pandya",
      "Rashid Khan", "Rishabh Pant",
      "Amit Mishra", "Jofra Archer",
      "Mohammed Siraj", "Shaheen Afridi",
      "Dale Steyn", "Mark Wood",
      "Mitchell Santner", "Yashasvi Jaiswal",
      "Naseem Shah"
    ]
  };

  const owners = {
    arit:"arit",
    aritsingh:"arit",
    blackkites:"arit",

    aaron:"aaron",
    aarondeep:"aaron",
    aarondeepgrewal:"aaron",
    doabaroyaleagles:"aaron",
    royaldoabaeagles:"aaron",

    sumit:"sumit",
    sumitsinghbhela:"sumit",
    milanogladiators:"sumit",
    milangladiators:"sumit",

    sahib:"sahib",
    sahibsinghgill:"sahib",
    valetitans:"sahib",
    thevaletitans:"sahib",

    baljot:"baljot",
    baljotathwal:"baljot",
    balli:"baljot",
    punjabblazers:"baljot",

    faizan:"faizan",
    faizangul:"faizan",
    pathans:"faizan"
  };

  const key = name =>
    owners[String(name || "")
      .toLowerCase()
      .replace(/[^a-z]/g, "")];

  const roster = name =>
    (squads[key(name)] || [])
      .map(n => players.find(p => p.name === n))
      .filter(Boolean);

  const official = () =>
    window.kkVipLeague?.isActive() &&
    window.kkVipLeague.isVipLoaded();

  const owns = (team, player) =>
    roster(team.name).some(p => p.name === player?.name);

  const canSelect = (team, player) =>
    !official() || !!team && owns(team, player);

  const audit = () =>
    Object.entries(squads).map(([owner,names]) => ({
      owner,
      registered:names.length,
      found:roster(owner).length,
      missing:names.filter(n =>
        !players.some(p => p.name === n)
      ).join(", ")
    }));

  const $ = id => document.getElementById(id);

  function el(tag, cls, text) {
    const n = document.createElement(tag);

    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;

    return n;
  }

  function button(text, fn, cls) {
    const b = el("button", cls, text);

    b.type = "button";
    b.addEventListener("click", fn);

    return b;
  }

  // =============================
  // PLAYING XI GRAPHICS
  // =============================

  const style = el("style");

  style.textContent = `
    #kkMatchXI {
      background:#101923;
      color:#eef6ff;
      border:1px solid #44576a;
      border-radius:15px;
      padding:clamp(12px,2vw,26px);
      text-align:left;
      margin:16px 0;
    }

    #kkMatchXI h2 {
      color:#f4bd55;
      margin:0 0 8px;
      font-family:Orbitron,sans-serif;
    }

    #kkMatchXI .xi-pitch {
      padding:12px;
      border:1px solid #3e5267;
      border-radius:8px;
      background:#182738;
      margin:14px 0;
      font-size:14px;
      line-height:1.7;
    }

    #kkMatchXI .xi-grid {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:14px;
    }

    #kkMatchXI .xi-side {
      background:#14202c;
      border:1px solid #39485a;
      border-radius:10px;
      overflow:hidden;
    }

    #kkMatchXI .xi-head {
      padding:14px;
      background:#233247;
      border-bottom:2px solid #f4bd55;
    }

    #kkMatchXI .xi-batting {
      border-bottom-color:#31cb83;
    }

    #kkMatchXI .xi-head strong {
      font-family:Orbitron,sans-serif;
      font-size:16px;
      display:block;
      margin-bottom:5px;
    }

    #kkMatchXI .xi-head small,
    #kkMatchXI .xi-meta {
      color:#a9b9ca;
      font-size:11px;
      display:block;
      margin-top:4px;
    }

    #kkMatchXI .xi-row {
      padding:9px 12px;
      display:grid;
      grid-template-columns:minmax(0,1fr) auto;
      align-items:center;
      gap:6px;
      border-bottom:1px solid #273748;
    }

    #kkMatchXI .xi-row:last-child {
      border:0;
    }

    #kkMatchXI .xi-row strong {
      font-size:13px;
    }

    #kkMatchXI .xi-invalid {
      color:#ff8686;
    }

    #kkMatchXI button {
      margin:0;
      padding:7px 12px;
      border-radius:6px;
      font-size:11px;
      cursor:pointer;
      background:#1d2c3f;
      color:#f4bd55;
      border:1px solid #756548;
      width:auto;
      min-width:0;
    }

    #kkMatchXI button:disabled {
      opacity:.4;
      cursor:not-allowed;
    }

    #kkMatchXI select[hidden] {
      display:none!important;
    }

    #kkMatchXI select {
      grid-column:1/-1;
      width:100%;
      max-width:100%;
      background:#101923;
      color:#fff;
      border:1px solid #566b80;
      padding:9px;
      border-radius:6px;
    }

    #kkMatchXI .xi-actions {
      display:flex;
      justify-content:space-between;
      flex-wrap:wrap;
      gap:10px;
      align-items:center;
      margin-top:18px;
    }

    #kkMatchXI .xi-confirm {
      background:linear-gradient(105deg,#f7be53,#dc922a);
      color:#141414;
      padding:14px 22px;
      font-weight:800;
      font-size:14px;
    }

    #kkMatchXI .xi-message {
      min-height:20px;
      color:#ffc378;
      margin-top:12px;
      font-size:13px;
    }

    @media(max-width:750px) {
      #kkMatchXI .xi-grid {
        grid-template-columns:1fr;
      }
    }
  `;

  document.head.append(style);

  // =============================
  // POST-TOSS XI SELECTION
  // =============================

  function open(onConfirm, choice, winner) {

    if (!official() ||
        currentTournamentFixtureIndex == null) {
      return false;
    }

    const host = $("batBowlChoice");

    const fixture =
      tournamentFixtures[currentTournamentFixtureIndex];

    if (!host) return false;

    const panel = el("section");

    panel.id = "kkMatchXI";

    host.replaceChildren(panel);

    if (!fixture || fixture.played ||
        teamA.length !== 11 || teamB.length !== 11) {

      panel.append(el(
        "p",
        "xi-invalid",
        "Fixture or playing XIs are not valid. Return to Tournament HQ."
      ));

      return true;
    }

    const index = currentTournamentFixtureIndex;
    const session = matchSession;

    const sides = [
      {
        team:fixture.teamA,
        live:teamA,
        original:[...teamA],
        draft:[...teamA]
      },
      {
        team:fixture.teamB,
        live:teamB,
        original:[...teamB],
        draft:[...teamB]
      }
    ];

    const pitch =
      getPitchConditions($("venueSelect")?.value);

    const pct = x => {
      const n = Math.round((x - 1) * 100);
      return (n > 0 ? "+" : "") + n + "%";
    };

    const desc = p => {

      const style =
        ["Bowler","All Rounder"].includes(p.role)
        ? " · " + s9GetBowlingStyle(p).toUpperCase()
        : "";

      return p.role + style +
        " · BAT " + p.bat +
        " / BOWL " + p.bowl;
    };

    function errors() {

      const list = [];

      for (const side of sides) {

        if (
          side.draft.length !== 11 ||
          new Set(side.draft.map(p => p.name)).size !== 11
        ) {
          list.push(side.team.name +
            ": select 11 unique players.");
        }

        if (countEligibleBowlers(side.draft) < 5) {
          list.push(side.team.name +
            ": needs at least 5 eligible bowlers.");
        }

        if (side.draft.some(p => !owns(side.team,p))) {
          list.push(side.team.name +
            ": replace unregistered players.");
        }
      }

      const names = sides.flatMap(
        s => s.draft.map(p => p.name)
      );

      if (new Set(names).size !== names.length) {
        list.push("A player cannot appear in both XIs.");
      }

      return list;
    }

    function render() {

      panel.replaceChildren();

      panel.append(

        el("h2","","CONFIRM PLAYING XIs"),

        el("div","",
          (winner === "A"
            ? fixture.teamA.name
            : fixture.teamB.name) +
          " won the toss and chose to " +
          String(choice).toLowerCase() + " first."
        ),

        el("div","xi-pitch",
          pitch.name +
          " · Reference score " + pitch.averageFirstInnings +
          " · Spin economy " + pct(pitch.spinEconomyMultiplier) +
          " · Pace economy " + pct(pitch.paceEconomyMultiplier) +
          " · Chase modifier " + pct(pitch.chasingAdvantage)
        )
      );

      const grid = el("div","xi-grid");

      for (const side of sides) {

        const card = el("section","xi-side");

        const batting = side.live === battingTeam;

        const head = el(
          "div",
          "xi-head" + (batting ? " xi-batting" : "")
        );

        head.append(
          el("strong","",side.team.name),

          el("small","",
            (batting ? "BATTING FIRST" : "BOWLING FIRST") +
            " · " + countEligibleBowlers(side.draft) +
            " eligible bowlers / " +
            roster(side.team.name).length + " registered"
          )
        );

        card.append(head);

        side.draft.forEach((p,i) => {

          const row = el("div","xi-row");

          const registered = owns(side.team,p);

          const detail = el("div");

          detail.append(
            el(
              "strong",
              registered ? "" : "xi-invalid",
              (i+1) + ". " + p.name +
              (registered ? "" : " · NOT REGISTERED")
            ),

            el("small","xi-meta",desc(p))
          );

          const available =
            roster(side.team.name).filter(q =>
              !side.draft.some(x => x.name === q.name)
            );

          const replace = button("Replace", () => {

            select.hidden = !select.hidden;

            if (!select.hidden) select.focus();
          });

          replace.disabled = available.length === 0;

          const select = el("select");

          select.hidden = true;

          select.setAttribute(
            "aria-label","Replace " + p.name
          );

          select.append(
            new Option("Choose franchise reserve","")
          );

          available.forEach(q => {

            select.append(
              new Option(
                q.name + " · " + desc(q),
                q.name
              )
            );

          });

          select.addEventListener("change", () => {

            const replacement = available.find(
              q => q.name === select.value
            );

            if (!replacement) return;

            side.draft[i] = replacement;

            render();

          });

          row.append(detail,replace,select);

          card.append(row);

        });

        grid.append(card);

      }

      panel.append(grid);

      const problems = errors();

      const message = el(
        "div",
        "xi-message",
        problems.join(" | ") ||
        "Changes will be saved for future fixtures when confirmed."
      );

      const confirm = button("CONFIRM BOTH XIs →", () => {

        if (
          !panel.isConnected ||
          !official() ||
          index !== currentTournamentFixtureIndex ||
          session !== matchSession ||
          tournamentFixtures[index] !== fixture ||
          fixture.played ||
          teamA !== sides[0].live ||
          teamB !== sides[1].live
        ) return;

        if (errors().length) return;

        const previous = sides.map(s => ({
          live:[...s.live],
          saved:s.team.players
        }));

        // Preserve the original batting/bowling references.

        sides.forEach(s => {

          s.live.splice(0,s.live.length,...s.draft);

          s.team.players = [...s.draft];

        });

        let saved;

        try {

          saved = window.stumpsTournamentSaves.save(true);

        } catch(e) {

          console.warn(e);

        }

        if (!saved) {

          sides.forEach((s,i) => {

            s.live.splice(
              0,s.live.length,...previous[i].live
            );

            s.team.players = previous[i].saved;

          });

          message.textContent =
            "Could not save the XI. Changes were not applied. Please retry.";

          return;

        }

        onConfirm();

      },"xi-confirm");

      confirm.disabled = problems.length > 0;

      const actions = el("div","xi-actions");

      actions.append(

        button("Reset changes",() => {

          sides.forEach(s =>
            s.draft = [...s.original]
          );

          render();

        }),

        confirm
      );

      panel.append(message,actions);

    }

    render();

    return true;

  }

  window.kkVipSquads = Object.freeze({
    roster,
    canSelect,
    audit
  });

  window.kkMatchXI = Object.freeze({
    open
  });

})();
