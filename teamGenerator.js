// ===============================
// STUMPS CRICKET SIMULATOR
// TEAM + MATCH ENGINE
// ===============================


// TEAMS
let teamA = [];
let teamB = [];


// MATCH VARIABLES
let score = 0;
let wickets = 0;
let balls = 0;

let firstInningsBalls = 0;
let secondInningsBalls = 0;

let firstInningsWickets = 0;
let secondInningsWickets = 0;

let target = 0;
let firstInningsScore = 0;
let secondInnings = false;
let matchOver = false;

let battingTeam = [];
let bowlingTeam = [];

let currentFirstInningsTeam = null;
let currentSecondInningsTeam = null;

let striker;
let nonStriker;
let currentBowler;
let bowlerIndex = 0;

let batsmanStats = {};
let newBatsmanSettling = false;
let bowlerStats = {};
let commentary = "";
let freeHit = false;

let autoPlayTimer = null;
let matchSession = 0;



let ballsSinceWicket = 0;

let tournamentFormat = "";

// ===============================
// RANDOM FUNCTIONS
// ===============================


function shuffle(array){

    return array.sort(() => Math.random() - 0.5);

}


function pickPlayers(list, amount){

    return shuffle([...list]).slice(0, amount);

}



// ===============================
// TEAM GENERATOR
// ===============================


function createBalancedTeam(pool){


    let team = [];


    let keepers = pool.filter(
        p => p.role === "Wicketkeeper"
    );


    let batsmen = pool.filter(
        p => p.role === "Batsman"
    );


    let allRounders = pool.filter(
        p => p.role === "All Rounder"
    );


    let bowlers = pool.filter(
        p => p.role === "Bowler" || p.role === "All Rounder"
    );



    team.push(...pickPlayers(keepers,1));

    team.push(...pickPlayers(batsmen,4));

    team.push(...pickPlayers(allRounders,3));

    team.push(...pickPlayers(bowlers,3));



    // safety if less than 11

    while(team.length < 11){

        let extra = pool.find(
            p => !team.includes(p)
        );

        if(extra){
            team.push(extra);
        }
        else{
            break;
        }

    }


    return team;

}





function displayTeam(name,team){


    let html = `<h2>${name}</h2>`;


    team.forEach((player,index)=>{


        html += 
        `${index+1}. ${player.name} 
        (${player.role})<br>`;

    });



    html += `<br>
    Squad Size: ${team.length}
    `;


    return html;

}





// ===============================
// CREATE TEAMS BUTTON
// ===============================


function showTeams(){


    let pool = shuffle([...players]);



    teamA = createBalancedTeam(pool);



    let remaining = pool.filter(
        p => !teamA.includes(p)
    );



    teamB = createBalancedTeam(remaining);



    document.getElementById("teams").innerHTML =

    displayTeam("🏏 TEAM A",teamA)

    +

    "<hr>"

    +

    displayTeam("🏏 TEAM B",teamB);



    document.getElementById("matchSetup").style.display="block";



    console.log(teamA);
    console.log(teamB);


}





// ===============================
// TOSS SYSTEM
// ===============================


function tossWinner(team){

    let winnerName;

    if(
        currentTournamentFixtureIndex !== null &&
        tournamentFixtures[currentTournamentFixtureIndex]
    ){

        let fixture =
            tournamentFixtures[currentTournamentFixtureIndex];

        winnerName =
            team === "A"
            ? fixture.teamA.name
            : fixture.teamB.name;

    }

    else{

        winnerName =
            team === "A"
            ? "Team A"
            : "Team B";

    }


    let message =
        `🪙 ${winnerName} won the toss!`;


    document.getElementById("batBowlChoice").innerHTML =

    `
    <h3>${message}</h3>

    <button onclick="chooseDecision('Bat','${team}')">
    🏏 Bat First
    </button>

    <button onclick="chooseDecision('Bowl','${team}')">
    ⚾ Bowl First
    </button>
    `;

}





function randomToss(){

    let winner =
    Math.random()<0.5
    ?
    "A"
    :
    "B";


    tossWinner(winner);

}





function chooseDecision(choice,winner){


    if(choice==="Bat"){


        battingTeam =
        winner==="A"
        ?
        teamA
        :
        teamB;



        bowlingTeam =
        winner==="A"
        ?
        teamB
        :
        teamA;


    }


    else{


        battingTeam =
        winner==="A"
        ?
        teamB
        :
        teamA;



        bowlingTeam =
        winner==="A"
        ?
        teamA
        :
        teamB;


    }



    document.getElementById("batBowlChoice").innerHTML =

    `
    <h3>
    ${choice==="Bat"
    ?
    "🏏 Batting First!"
    :
    "⚾ Bowling First!"}
    </h3>


    <button onclick="startMatch()">
    🚀 Start Match
    </button>

    `;


}






// ===============================
// START MATCH
// ===============================


function startMatch(){

    if(
    countEligibleBowlers(teamA) < 5 ||
    countEligibleBowlers(teamB) < 5
){

    alert("Both teams must have at least 5 eligible bowlers.");

    return;
}

    // Clear previous Super Over state
pendingKnockoutSuperOver = null;
    
    // Reset Season 9 player form
    s9ResetPlayerForm();
    freeHit = false;
    
    // Stop any Auto Play from the previous match
    if(autoPlayTimer){
        clearTimeout(autoPlayTimer);
        autoPlayTimer = null;
    }

    matchSession++;

    // RESET MATCH COMPLETELY
    bowlerStats = {};

   score = 0;
wickets = 0;
balls = 0;

target = 0;

firstInningsScore = 0;
firstInningsWickets = 0;
firstInningsBalls = 0;

secondInningsWickets = 0;
secondInningsBalls = 0;

secondInnings = false;
matchOver = false;

    newBatsmanSettling = false;

    bowlerIndex = 0;

    // ===============================
    // IDENTIFY TOURNAMENT TEAMS
    // ===============================

    if(
        currentTournamentFixtureIndex !== null &&
        tournamentFixtures[currentTournamentFixtureIndex]
    ){

        let fixture =
            tournamentFixtures[currentTournamentFixtureIndex];

        currentFirstInningsTeam =
            battingTeam === teamA
            ? fixture.teamA
            : fixture.teamB;

        currentSecondInningsTeam =
            battingTeam === teamA
            ? fixture.teamB
            : fixture.teamA;
    }


    document.getElementById("matchSetup").style.display="none";

    document.getElementById("matchArea").style.display="block";

 document.querySelector(
    "button[onclick='nextBall()']"
).style.display = "inline-block";

let autoButton =
    document.querySelector(
        "button[onclick='autoPlayMatch()']"
    );

if(autoButton){
    autoButton.style.display = "inline-block";
}

    striker = battingTeam[0];

    nonStriker = battingTeam[1];
battingTeam.forEach(player => {

    batsmanStats[player.name] = {

        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        out: false

    };

});


let bowlers = bowlingTeam.filter(
    p => p.role === "Bowler" || p.role === "All Rounder"
);

currentBowler = bowlers[0];

bowlingTeam.forEach(player => {

    if(
        player.role === "Bowler" ||
        player.role === "All Rounder"
    ){

        bowlerStats[player.name] = {
            
    balls: 0,
    runs: 0,
    wickets: 0,
    overs: 0
       };

    }

});


    updateScoreboard(
        "Match Started!"
    );


}

// ===============================
// FINISH MATCH
// ===============================

// ===============================
// TOURNAMENT SUPER OVER STATE
// ===============================

let pendingKnockoutSuperOver = null;

function isKnockoutFixture(fixture){

    return [
        "semi",
        "qualifier",
        "eliminator",
        "third",
        "final"
    ].includes(fixture.stage);

}

function initialiseKnockoutSuperOver(){

    const pending = pendingKnockoutSuperOver;

    if(!pending){
        return;
    }

    const fixture =
        tournamentFixtures[pending.fixtureIndex];

    if(!fixture || fixture.played){
        return;
    }

    // Stop normal match autoplay

    if(autoPlayTimer){
        clearTimeout(autoPlayTimer);
        autoPlayTimer = null;
    }

    matchSession++;
    matchOver = true;

    // Hide normal match controls

    const nextButton = document.querySelector(
        "button[onclick='nextBall()']"
    );

    const autoButton = document.querySelector(
        "button[onclick='autoPlayMatch()']"
    );

    if(nextButton){
        nextButton.style.display = "none";
    }

    if(autoButton){
        autoButton.style.display = "none";
    }

    // Display Super Over announcement

    document.getElementById("scoreboard").innerHTML = `

        <h2>🔥 SUPER OVER ${pending.round}</h2>

        <h3>🤝 MATCH TIED!</h3>

        ${fixture.teamA.name}: ${pending.scoreA}

        <br>

        ${fixture.teamB.name}: ${pending.scoreB}

        <br><br>

        Each team will face one over.

        <br>

        Maximum 2 wickets per team.

        <br><br>

        <h3>🏆 Winner Takes All</h3>
        <button onclick="showSuperOverSelection()">
            🏏 Select Super Over Players
        </button>
    `;

}

function showSuperOverSelection(){

    const pending = pendingKnockoutSuperOver;

    if(!pending){
        return;
    }

    const fixture =
        tournamentFixtures[pending.fixtureIndex];

    if(!fixture || fixture.played){
        return;
    }

    function createSelection(squad, prefix, teamName){

        const battingOptions = squad.map((player, index) => `
            <option value="${index}">
                ${player.name}
            </option>
        `).join("");

        const bowlingOptions = squad.map((player, index) => {

            if(
                player.role !== "Bowler" &&
                player.role !== "All Rounder"
            ){
                return "";
            }

            return `
                <option value="${index}">
                    ${player.name}
                </option>
            `;

        }).join("");

        return `

            <h3>${teamName}</h3>

            Opening Batsman 1:
            <select id="${prefix}Bat1">
                <option value="">Select batsman</option>
                ${battingOptions}
            </select>

            <br><br>

            Opening Batsman 2:
            <select id="${prefix}Bat2">
                <option value="">Select batsman</option>
                ${battingOptions}
            </select>

            <br><br>

            Reserve Batsman:
            <select id="${prefix}Bat3">
                <option value="">Select batsman</option>
                ${battingOptions}
            </select>

            <br><br>

            Bowler:
            <select id="${prefix}Bowler">
                <option value="">Select bowler</option>
                ${bowlingOptions}
            </select>

            <br><br>

        `;

    }

    document.getElementById("scoreboard").innerHTML = `

        <h2>🔥 SUPER OVER ${pending.round}</h2>

        <h3>SELECT YOUR PLAYERS</h3>

        ${createSelection(teamA, "soA", fixture.teamA.name)}

        <hr>

        ${createSelection(teamB, "soB", fixture.teamB.name)}

        <hr>

        <button onclick="confirmSuperOverSelection()">
            🚀 Confirm Super Over Teams
        </button>

        <div id="superOverSelectionMessage"></div>

    `;

}

function confirmSuperOverSelection(){

    const pending = pendingKnockoutSuperOver;

    if(!pending){
        return;
    }

    const fixture =
        tournamentFixtures[pending.fixtureIndex];

    if(!fixture || fixture.played){
        return;
    }

    const message = document.getElementById(
        "superOverSelectionMessage"
    );

    function readSelection(squad, prefix){

        const bat1 = document.getElementById(
            prefix + "Bat1"
        ).value;

        const bat2 = document.getElementById(
            prefix + "Bat2"
        ).value;

        const bat3 = document.getElementById(
            prefix + "Bat3"
        ).value;

        const bowler = document.getElementById(
            prefix + "Bowler"
        ).value;

        // All four selections must be completed

        if(
            bat1 === "" ||
            bat2 === "" ||
            bat3 === "" ||
            bowler === ""
        ){
            return null;
        }

        // Three different batsmen required

        if(new Set([bat1, bat2, bat3]).size !== 3){
            return null;
        }

        const selectedBowler = squad[Number(bowler)];

        if(
            !selectedBowler ||
            (
                selectedBowler.role !== "Bowler" &&
                selectedBowler.role !== "All Rounder"
            )
        ){
            return null;
        }

        const batsmen = [
            squad[Number(bat1)],
            squad[Number(bat2)],
            squad[Number(bat3)]
        ];

        if(batsmen.some(player => !player)){
            return null;
        }

        return {

            batsmen: batsmen,

            bowler: selectedBowler

        };

    }

    const selectionA = readSelection(teamA, "soA");

    const selectionB = readSelection(teamB, "soB");

    if(!selectionA || !selectionB){

        message.innerHTML = `
            <p style="color: red;">
                ❌ Both teams must select three different
                batsmen and one eligible bowler.
            </p>
        `;

        return;

    }

    pending.selectionA = selectionA;
    pending.selectionB = selectionB;

    message.innerHTML = `
        <h3 style="color: limegreen;">
            ✅ Super Over Teams Confirmed!
        </h3>
    `;

  startSuperOverRound();

}

function startSuperOverRound(){

    const pending = pendingKnockoutSuperOver;

    if(!pending || !pending.selectionA || !pending.selectionB){
        return;
    }

    const fixture =
        tournamentFixtures[pending.fixtureIndex];

    if(!fixture || fixture.played){
        return;
    }

    // The team batting second in the original
    // match bats first in the first Super Over.
    // Alternate batting order for repeated rounds.

    const originalSecond =
        pending.secondInningsTeam === fixture.teamA
        ? "A"
        : "B";

    pending.firstSide =
        pending.round % 2 === 1
        ? originalSecond
        : originalSecond === "A" ? "B" : "A";

    pending.secondSide =
        pending.firstSide === "A" ? "B" : "A";

    pending.innings = 1;
    pending.firstScore = 0;

    startSuperOverInnings(pending.firstSide);

}


function startSuperOverInnings(side){

    const pending = pendingKnockoutSuperOver;

    if(!pending){
        return;
    }

    const battingSelection =
        side === "A"
        ? pending.selectionA
        : pending.selectionB;

    const bowlingSelection =
        side === "A"
        ? pending.selectionB
        : pending.selectionA;

    pending.live = {

        side: side,

        score: 0,
        wickets: 0,
        balls: 0,

        striker: battingSelection.batsmen[0],
        nonStriker: battingSelection.batsmen[1],
        reserve: battingSelection.batsmen[2],

        bowler: bowlingSelection.bowler,

        batsmanBalls: {},

        freeHit: false,

        target:
            pending.innings === 2
            ? pending.firstScore + 1
            : 0

    };

    updateSuperOverScoreboard("Super Over started!");

}

function nextSuperOverBall(){

    const pending = pendingKnockoutSuperOver;

    if(!pending || !pending.live){
        return;
    }

    const live = pending.live;

    if(
        live.balls >= 6 ||
        live.wickets >= 2 ||
        !live.striker ||
        !live.nonStriker
    ){
        return;
    }

    const venue =
        document.getElementById("venueSelect")?.value
        || "melbourne";

    const matchContext = {

        venue: venue,

        balls: live.balls,

        score: live.score,

        wickets: live.wickets,

        target: live.target,

        secondInnings: pending.innings === 2,

        batsmanBalls:
            live.batsmanBalls[live.striker.name] || 0,

        bowlerBalls: live.balls,

        bowlerRuns: live.score,

        bowlerWickets: live.wickets

    };

    // Use the existing Season 9 probability engine

    let result = s9SimulateBall(
        live.striker,
        live.bowler,
        matchContext
    );

    let message = "";

    // ===============================
    // EXTRAS
    // ===============================

    if(result === "WD" || result === "NB"){

        live.score++;

        if(result === "NB"){
            live.freeHit = true;
        }

        message =
            result === "WD"
            ? "Wide ball (+1)"
            : "No-ball (+1) — FREE HIT!";

    }

    else{

        // Free hit protection

        if(live.freeHit){

            if(result === "W"){
                result = 0;
            }

            live.freeHit = false;

        }

        live.balls++;

        const batterName = live.striker.name;

        live.batsmanBalls[batterName] =
            (live.batsmanBalls[batterName] || 0) + 1;

        // ===============================
        // WICKET
        // ===============================

        if(result === "W"){

            live.wickets++;

            message = `💥 OUT! ${batterName}`;

            if(live.wickets === 1){

                live.striker = live.reserve;

            }

            else{

                live.striker = null;

            }

        }

        // ===============================
        // RUNS
        // ===============================

        else{

            live.score += result;

            message =
                result === 6
                ? `🚀 SIX! ${batterName}`
                : result === 4
                ? `🔥 FOUR! ${batterName}`
                : `${batterName} scores ${result}`;

            if(result % 2 === 1){

                const temp = live.striker;

                live.striker = live.nonStriker;

                live.nonStriker = temp;

            }

        }

    }

    updateSuperOverScoreboard(message);

    // Successful chase or completed innings

    if(
        (pending.innings === 2 &&
        live.score >= live.target) ||

        live.balls >= 6 ||

        live.wickets >= 2
    ){

        finishSuperOverInnings();

        return;

    }

}

function updateSuperOverScoreboard(message){

    const pending = pendingKnockoutSuperOver;

    if(!pending || !pending.live){
        return;
    }

    const live = pending.live;

    const fixture =
        tournamentFixtures[pending.fixtureIndex];

    const battingName =
        live.side === "A"
        ? fixture.teamA.name
        : fixture.teamB.name;

    const overs =
        Math.floor(live.balls / 6) +
        "." +
        (live.balls % 6);

    document.getElementById("scoreboard").innerHTML = `

        <h2>🔥 SUPER OVER ${pending.round}</h2>

        <h3>${battingName}</h3>

        <h2>${live.score}/${live.wickets}</h2>

        Overs: ${overs}

        <br><br>

        ${
            pending.innings === 2
            ? `Target: ${live.target}<br>
               Need ${Math.max(0, live.target - live.score)}
               runs from ${6 - live.balls} balls`
            : "FIRST INNINGS"
        }

        <br><br>

        🏏 ${live.striker?.name || "ALL OUT"} ⭐

        <br>

        🏏 ${live.nonStriker?.name || "-"}

        <br><br>

        ⚾ ${live.bowler.name}

        <br><br>

        🗣 ${message}

        <br><br>

        <button onclick="nextSuperOverBall()"
            ${
                live.balls >= 6 ||
                live.wickets >= 2 ||
                (pending.innings === 2 &&
                live.score >= live.target)
                ? "disabled"
                : ""
            }>
            🏏 Next Ball
        </button>

        <hr>

        Original Match Result:

        <br>

        ${fixture.teamA.name}: ${pending.scoreA}

        <br>

        ${fixture.teamB.name}: ${pending.scoreB}

    `;

}

function finishSuperOverInnings(){

    const pending = pendingKnockoutSuperOver;

    if(!pending || !pending.live){
        return;
    }

    const fixture =
        tournamentFixtures[pending.fixtureIndex];

    if(!fixture || fixture.played){
        return;
    }

    const live = pending.live;

    // Prevent premature innings completion

    if(
        live.balls < 6 &&
        live.wickets < 2 &&
        !(pending.innings === 2 &&
          live.score >= live.target)
    ){
        return;
    }

    // ===============================
    // FIRST INNINGS COMPLETE
    // ===============================

    if(pending.innings === 1){

        pending.firstScore = live.score;
        pending.firstWickets = live.wickets;
        pending.firstBalls = live.balls;

        pending.innings = 2;

        startSuperOverInnings(pending.secondSide);

        return;

    }

    // ===============================
    // SECOND INNINGS COMPLETE
    // ===============================

    const secondScore = live.score;

    const scoreA =
        pending.firstSide === "A"
        ? pending.firstScore
        : secondScore;

    const scoreB =
        pending.firstSide === "B"
        ? pending.firstScore
        : secondScore;

    // Save Super Over history separately

    pending.results.push({

        round: pending.round,

        scoreA: scoreA,
        scoreB: scoreB,

        tied: scoreA === scoreB

    });

    pending.live = null;

    // ===============================
    // SUPER OVER TIED AGAIN
    // ===============================

    if(scoreA === scoreB){

        pending.round++;

        pending.selectionA = null;
        pending.selectionB = null;

        document.getElementById("scoreboard").innerHTML = `

            <h2>🔥 SUPER OVER TIED!</h2>

            <h3>SUPER OVER ${pending.round - 1} RESULT</h3>

            ${fixture.teamA.name}: ${scoreA}

            <br>

            ${fixture.teamB.name}: ${scoreB}

            <br><br>

            <h2>⚔️ SUPER OVER ${pending.round} REQUIRED</h2>

            <p>Another Super Over will decide the winner.</p>

            <button onclick="showSuperOverSelection()">
                🏏 Select Super Over Players
            </button>

        `;

        return;

    }

    // ===============================
    // SUPER OVER WINNER
    // ===============================

    const winnerTeam =
        scoreA > scoreB
        ? fixture.teamA
        : fixture.teamB;

    completeKnockoutSuperOver(winnerTeam);

}

function completeKnockoutSuperOver(winnerTeam){

    const pending = pendingKnockoutSuperOver;

    if(!pending){
        return;
    }

    const fixture =
        tournamentFixtures[pending.fixtureIndex];

    if(!fixture || fixture.played){
        return;
    }

    if(
        winnerTeam !== fixture.teamA &&
        winnerTeam !== fixture.teamB
    ){
        return;
    }

    // Save Super Over results separately

    fixture.decidedBySuperOver = true;

    fixture.superOverResults = pending.results.map(
        result => ({...result})
    );

    // Restore original match information

    currentTournamentFixtureIndex =
        pending.fixtureIndex;

    firstInningsScore =
        pending.firstInningsScore;

    firstInningsWickets =
        pending.firstInningsWickets;

    secondInningsWickets =
        pending.secondInningsWickets;

    firstInningsBalls =
        pending.firstInningsBalls;

    secondInningsBalls =
        pending.secondInningsBalls;

    currentFirstInningsTeam =
        pending.firstInningsTeam;

    currentSecondInningsTeam =
        pending.secondInningsTeam;

    const originalSecondScore =
        pending.secondInningsFinalScore;

    // Clear Super Over state

    pendingKnockoutSuperOver = null;

    // Allow normal result processing

    matchOver = false;

    // Reuse existing knockout progression

    finishMatch(
        winnerTeam,
        originalSecondScore
    );

}

function finishMatch(winnerTeam, secondInningsFinalScore){

    if(matchOver){
        return;
    }

    if(autoPlayTimer){
        clearTimeout(autoPlayTimer);
        autoPlayTimer = null;
    }

    matchOver = true;

    // ===============================
    // TOURNAMENT MATCH
    // ===============================

    if(
        currentTournamentFixtureIndex !== null &&
        tournamentFixtures[currentTournamentFixtureIndex]
    ){

        let fixture =
            tournamentFixtures[currentTournamentFixtureIndex];

        // Prevent duplicate result processing
        if(!fixture.played){

            let scoreA;
            let scoreB;

            // Work out which tournament team batted first

            if(currentFirstInningsTeam === fixture.teamA){

                scoreA = firstInningsScore;
                scoreB = secondInningsFinalScore;

            }

            else{

                scoreA = secondInningsFinalScore;
                scoreB = firstInningsScore;

            }

                       // ===============================
            // KNOCKOUT TIE — SUPER OVER
            // ===============================

           if(
    isKnockoutFixture(fixture) &&
    scoreA === scoreB &&
    !fixture.decidedBySuperOver
){

                pendingKnockoutSuperOver = {

                    fixtureIndex: currentTournamentFixtureIndex,

                    scoreA: scoreA,
                    scoreB: scoreB,

                    firstInningsScore: firstInningsScore,

                    secondInningsFinalScore: secondInningsFinalScore,

                    firstInningsWickets: firstInningsWickets,
                    secondInningsWickets: secondInningsWickets,

                    firstInningsBalls: firstInningsBalls,
                    secondInningsBalls: secondInningsBalls,

                    firstInningsTeam: currentFirstInningsTeam,
                    secondInningsTeam: currentSecondInningsTeam,

                    round: 1,
                    results: []

                };

                              fixture.winner = null;

                initialiseKnockoutSuperOver();

                return;

                console.log(
                    "🔥 KNOCKOUT TIE — SUPER OVER REQUIRED",
                    pendingKnockoutSuperOver
                );

                return;
            }

            // Save result

            fixture.played = true;

fixture.scoreA = scoreA;
fixture.scoreB = scoreB;

fixture.wicketsA =
    currentFirstInningsTeam === fixture.teamA
    ? firstInningsWickets
    : secondInningsWickets;

fixture.wicketsB =
    currentFirstInningsTeam === fixture.teamA
    ? secondInningsWickets
    : firstInningsWickets;

fixture.oversA =
    currentFirstInningsTeam === fixture.teamA
    ? Math.floor(firstInningsBalls / 6) + "." + (firstInningsBalls % 6)
    : Math.floor(secondInningsBalls / 6) + "." + (secondInningsBalls % 6);

fixture.oversB =
    currentFirstInningsTeam === fixture.teamA
    ? Math.floor(secondInningsBalls / 6) + "." + (secondInningsBalls % 6)
    : Math.floor(firstInningsBalls / 6) + "." + (firstInningsBalls % 6);

fixture.winner = winnerTeam;
// ===============================
// KNOCKOUT MATCH
// ===============================

if(
    fixture.stage === "semi" ||
    fixture.stage === "qualifier" ||
    fixture.stage === "eliminator" ||
    fixture.stage === "third" ||
    fixture.stage === "final"
){


    // ===============================
    // SEMI-FINALS
    // SF1: 1st vs 3rd
    // SF2: 2nd vs 4th
    // ===============================

    if (fixture.stage === "semi") {

        const semi1 = tournamentFixtures.find(
            f => f.stage === "semi" && f.semiNumber === 1
        );

        const semi2 = tournamentFixtures.find(
            f => f.stage === "semi" && f.semiNumber === 2
        );

        if (
            semi1 &&
            semi2 &&
            semi1.played &&
            semi2.played &&
            semi1.winner &&
            semi2.winner &&
            !finalCreated
        ) {

            tournamentFixtures.push({

                teamA: semi1.winner,
                teamB: semi2.winner,

                stage: "final",

                played: false,
                scoreA: null,
                scoreB: null,
                winner: null

            });

            finalCreated = true;
        }
    }

    // Continue to the existing result display below.
    // Do not add a return here.
    else

    
    // ===============================
    // QUALIFIER
    // ===============================

    if(fixture.stage === "qualifier"){

        let qualifierWinner = winnerTeam;

        let qualifierLoser =
            winnerTeam === fixture.teamA
            ? fixture.teamB
            : fixture.teamA;

        // Find the original 3rd place team

        let sortedTeams = [...tournamentTeams].sort((a,b) => {

            if(b.points !== a.points){
                return b.points - a.points;
            }

            if(b.nrr !== a.nrr){
                return b.nrr - a.nrr;
            }

            return b.wins - a.wins;

        });

        let thirdTeam = sortedTeams[2];

        // Create Eliminator

        if(!eliminatorCreated){

            tournamentFixtures.push({

                teamA: qualifierLoser,
                teamB: thirdTeam,

                stage: "eliminator",

                played: false,

                scoreA: null,
                scoreB: null,

                winner: null

            });

            eliminatorCreated = true;

        }

    }


    // ===============================
    // ELIMINATOR
    // ===============================

    else if(fixture.stage === "eliminator"){

        let eliminatorWinner = winnerTeam;

        let eliminatorLoser =
            winnerTeam === fixture.teamA
            ? fixture.teamB
            : fixture.teamA;

        // Find original 4th place team

        let sortedTeams = [...tournamentTeams].sort((a,b) => {

            if(b.points !== a.points){
                return b.points - a.points;
            }

            if(b.nrr !== a.nrr){
                return b.nrr - a.nrr;
            }

            return b.wins - a.wins;

        });

        let fourthTeam = sortedTeams[3];

        // Create 3rd Place Playoff

        if(!thirdPlaceCreated){

            tournamentFixtures.push({

                teamA: eliminatorLoser,
                teamB: fourthTeam,

                stage: "third",

                played: false,

                scoreA: null,
                scoreB: null,

                winner: null

            });

            thirdPlaceCreated = true;

        }

        // Find Qualifier

        let qualifier =
            tournamentFixtures.find(
                f => f.stage === "qualifier"
            );

        // Create Final

        if(!finalCreated){

            tournamentFixtures.push({

                teamA: qualifier.winner,
                teamB: eliminatorWinner,

                stage: "final",

                played: false,

                scoreA: null,
                scoreB: null,

                winner: null

            });

            finalCreated = true;

        }

    }


    // ===============================
    // 3RD PLACE PLAYOFF
    // ===============================

    else if(fixture.stage === "third"){

        tournamentThirdPlace = winnerTeam;

    }


    // ===============================
    // FINAL
    // ===============================

    else if(fixture.stage === "final"){

        tournamentChampion = winnerTeam;

        tournamentRunnerUp =
            winnerTeam === fixture.teamA
            ? fixture.teamB
            : fixture.teamA;

    }


    // ===============================
    // DISPLAY KNOCKOUT RESULT
    // ===============================

    displayFixtures();

   document.getElementById("scoreboard").innerHTML =
`
<h2>🏆 MATCH RESULT</h2>

<h3>
${
    fixture.decidedBySuperOver
    ? `🏆 ${winnerTeam.name} WINS THE SUPER OVER!`
    : scoreA === scoreB
    ? "🤝 MATCH TIED!"
    : `🏆 ${winnerTeam.name} WINS!`
}
</h3>

<br>

${fixture.teamA.name}:
${scoreA}

<br>

${fixture.teamB.name}:
${scoreB}

<br><br>

${
    fixture.decidedBySuperOver
    ? `
        <hr>

        ${fixture.superOverResults.map(result => `

            <h3>🔥 SUPER OVER ${result.round}</h3>

            ${fixture.teamA.name}: ${result.scoreA}

            <br>

            ${fixture.teamB.name}: ${result.scoreB}

            <br>

            ${result.tied ? "🤝 TIED" : ""}

            <br>

        `).join("")}

        <hr>
    `
    : ""
}

<button onclick="returnToTournament()">
    🏆 TOURNAMENT
</button>
`;

    // Hide Next Ball

    let nextButton =
        document.querySelector(
            "button[onclick='nextBall()']"
        );

    if(nextButton){
        nextButton.style.display = "none";
    }

    // Hide Auto Play

    let autoButton =
        document.querySelector(
            "button[onclick='autoPlayMatch()']"
        );

    if(autoButton){
        autoButton.style.display = "none";
    }

    return;

}
       // Update tournament statistics

            fixture.teamA.played++;
            fixture.teamB.played++;

fixture.teamA.runsFor += scoreA;
fixture.teamB.runsFor += scoreB;

fixture.teamA.runsAgainst += scoreB;
fixture.teamB.runsAgainst += scoreA;

// ===============================
// OFFICIAL T20 NRR CALCULATION
// ===============================

const nrrFirstInningsBalls =
    firstInningsWickets >= 10
    ? 120
    : firstInningsBalls;

const nrrSecondInningsBalls =
    secondInningsWickets >= 10
    ? 120
    : secondInningsBalls;

fixture.teamA.ballsFaced +=
    currentFirstInningsTeam === fixture.teamA
    ? nrrFirstInningsBalls
    : nrrSecondInningsBalls;

fixture.teamB.ballsFaced +=
    currentFirstInningsTeam === fixture.teamA
    ? nrrSecondInningsBalls
    : nrrFirstInningsBalls;

fixture.teamA.ballsBowled +=
    currentFirstInningsTeam === fixture.teamA
    ? nrrSecondInningsBalls
    : nrrFirstInningsBalls;

fixture.teamB.ballsBowled +=
    currentFirstInningsTeam === fixture.teamA
    ? nrrFirstInningsBalls
    : nrrSecondInningsBalls;

            
            fixture.teamA.nrr =
    (fixture.teamA.runsFor / (fixture.teamA.ballsFaced / 6)) -
    (fixture.teamA.runsAgainst / (fixture.teamA.ballsBowled / 6));

fixture.teamB.nrr =
    (fixture.teamB.runsFor / (fixture.teamB.ballsFaced / 6)) -
    (fixture.teamB.runsAgainst / (fixture.teamB.ballsBowled / 6));
            // ===============================
// RESULT / POINTS
// ===============================

if(scoreA === scoreB){

    // TIE — 1 POINT EACH

    fixture.winner = null;

    fixture.teamA.points += 1;
    fixture.teamB.points += 1;

    console.log(
        `🤝 TIE: ${fixture.teamA.name} ${scoreA} - ${scoreB} ${fixture.teamB.name}`
    );

}
else{

    // WIN — 2 POINTS
    // LOSS — 0 POINTS

    winnerTeam.wins++;
    winnerTeam.points += 2;

    let loserTeam =
        winnerTeam === fixture.teamA
        ? fixture.teamB
        : fixture.teamA;

    loserTeam.losses++;

}

            // ===============================
// CHECK GROUP STAGE COMPLETION
// ===============================

let groupFixtures =
    tournamentFixtures.filter(
        fixture => fixture.stage === "group"
    );

let groupStageComplete =
    groupFixtures.length > 0 &&
    groupFixtures.every(
        fixture => fixture.played
    );

console.log(
    "GROUP CHECK:",
    "fixtures =", groupFixtures.length,
    "complete =", groupStageComplete,
    "knockoutStarted =", knockoutStarted
);

if(groupStageComplete && !knockoutStarted){

    console.log("🔥 GENERATING KNOCKOUTS");

    generateKnockoutStage();

}
        
        }
      // Update tournament screens

displayPointsTable();
displayFixtures();


// Show result

document.getElementById("scoreboard").innerHTML =
`
<h2>🏆 MATCH RESULT</h2>

<h3>
${
    fixture.scoreA === fixture.scoreB
    ? "🤝 MATCH TIED — 1 POINT EACH"
    : `🏆 ${winnerTeam.name} WINS!`
}
</h3>

<br>

${fixture.teamA.name}:
${fixture.scoreA}

<br>

${fixture.teamB.name}:
${fixture.scoreB}

<br><br>

<button onclick="returnToTournament()">
    🏆 TOURNAMENT
</button>
`;

document.querySelector(
    "button[onclick='nextBall()']"
).style.display = "none";

let autoButton =
    document.querySelector(
        "button[onclick='autoPlayMatch()']"
    );

if(autoButton){
    autoButton.style.display = "none";
}

return;
    }

    // ===============================
    // NORMAL MATCH
    // ===============================

    document.getElementById("scoreboard").innerHTML =
    `
    <h2>🏆 MATCH RESULT</h2>

    <h3>🏆 ${winnerTeam.name} WINS!</h3>

    <br>

    Final Score:
    ${secondInningsFinalScore}/${wickets}

    `;

    document.querySelector(
        "button[onclick='nextBall()']"
    ).style.display = "none";

    let autoButton =
        document.querySelector(
            "button[onclick='autoPlayMatch()']"
        );

    if(autoButton){
        autoButton.style.display = "none";
    }

}



// ===============================
// NEXT BALL
// ===============================


function nextBall(){

     // Do not bowl while a selection is pending

    if(
        document.getElementById("nextBatsman") ||
        document.getElementById("nextBowler")
    ){
        return;
    }


    // =====================================
    // SEASON 9 - SAFETY CHECKS
    // =====================================

    if (
        matchOver ||
        !striker ||
        !nonStriker ||
        !currentBowler ||
        balls >= 120 ||
        wickets >= 10
    ) {
        return;
    }


    // =====================================
    // SEASON 9 - MATCH CONTEXT
    // =====================================

    const venue =
        document.getElementById("venueSelect")?.value
        || "melbourne";

    const matchContext = {

        venue: venue,

        balls: balls,

        score: score,

        wickets: wickets,

        target: target,

        secondInnings: secondInnings,

        batsmanBalls:
            batsmanStats[striker.name]?.balls ?? 0,

        bowlerBalls:
            bowlerStats[currentBowler.name]?.balls ?? 0,

        bowlerRuns:
            bowlerStats[currentBowler.name]?.runs ?? 0,

        bowlerWickets:
            bowlerStats[currentBowler.name]?.wickets ?? 0

    };


    // =====================================
    // SEASON 9 - SIMULATE DELIVERY
    // =====================================

    let result = s9SimulateBall(
        striker,
        currentBowler,
        matchContext
    );

// ===================================
// WICKET
// ===================================

// =====================================
// SEASON 9 - PROCESS DELIVERY
// =====================================

// Remember who actually faced the ball

const facingBatsman = striker;
const deliveringBowler = currentBowler;

const batterRecord =
    batsmanStats[facingBatsman.name];

const bowlerRecord =
    bowlerStats[deliveringBowler.name];

// =====================================
// SEASON 9 - HANDLE EXTRAS
// =====================================

if(result === "WD" || result === "NB"){

        if(result === "NB"){
        freeHit = true;
    }

    score += 1;

    bowlerRecord.runs += 1;

    commentary = result === "WD"
        ? `Wide ball by ${deliveringBowler.name} (+1)`
        : `No-ball by ${deliveringBowler.name} (+1) — FREE HIT!`;

    // Check if the extra wins the match

    if(secondInnings && score >= target){

        secondInningsWickets = wickets;

        secondInningsBalls = balls;

        finishMatch(
            currentSecondInningsTeam,
            score
        );

        return;

    }

    updateScoreboard(commentary);

    return;

}

// =====================================
// FREE HIT PROTECTION
// =====================================

if(freeHit){

    if(result === "W"){
        result = 0;
    }

    freeHit = false;

}
    
// =====================================
// COUNT DELIVERY ONCE
// =====================================

balls++;

batterRecord.balls++;

bowlerRecord.balls++;

if(secondInnings){

    secondInningsBalls++;

}
else{

    firstInningsBalls++;

}


// =====================================
// WICKET
// =====================================

if(result === "W"){

    wickets++;

    batterRecord.out = true;

    bowlerRecord.wickets++;

    commentary =
        `💥 OUT! ${facingBatsman.name} dismissed by ${deliveringBowler.name}`;

    if(window.triggerStumpsWicketEffect){

        window.triggerStumpsWicketEffect();

    }

    striker = null;

}


// =====================================
// RUNS
// =====================================

else{

    score += result;

    batterRecord.runs += result;

    bowlerRecord.runs += result;


    if(result === 6){

        batterRecord.sixes++;

        commentary =
            `🚀 SIX! ${facingBatsman.name} hits ${deliveringBowler.name}`;

    }

    else if(result === 4){

        batterRecord.fours++;

        commentary =
            `🔥 FOUR! ${facingBatsman.name} finds the boundary`;

    }

    else if(result === 0){

        commentary =
            `Dot ball by ${deliveringBowler.name}`;

    }

    else{

        commentary =
            `${facingBatsman.name} scores ${result}`;

    }


    // Rotate strike AFTER recording runs

    if(result % 2 === 1){

        let temp = striker;

        striker = nonStriker;

        nonStriker = temp;

    }

}
// ===============================
// CHECK SECOND INNINGS CHASE
// ===============================

if(secondInnings && score >= target){

    secondInningsWickets = wickets;

    secondInningsBalls = balls;

    finishMatch(
        currentSecondInningsTeam,
        score
    );

    return;

}


// CHECK INNINGS END

if(wickets >= 10 || balls >= 120){
    if(!secondInnings){

        firstInningsScore = score;
        
        firstInningsWickets = wickets;
firstInningsBalls = balls;
        
        target = score + 1;

        secondInnings = true;
        freeHit = false;

        score = 0;
        wickets = 0;
        balls = 0;

        let temp = battingTeam;
        battingTeam = bowlingTeam;
        bowlingTeam = temp;


        striker = battingTeam[0];
        nonStriker = battingTeam[1];
battingTeam.forEach(player => {

    batsmanStats[player.name] = {

        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        out: false

    };

});

      let bowlers = bowlingTeam.filter(
    p => p.role === "Bowler" || p.role === "All Rounder"
);

currentBowler = bowlers[0];


// RESET BOWLER STATS FOR SECOND INNINGS

bowlerStats = {};

bowlingTeam.forEach(player => {

  if(
    player.role === "Bowler" ||
    player.role === "All Rounder"
){

        bowlerStats[player.name] = {

            balls: 0,
            runs: 0,
            wickets: 0

        };

    }

});


        document.getElementById("scoreboard").innerHTML =
        `
        <h2>🏏 SECOND INNINGS</h2>

        Target:
        ${target}

        <br><br>

        Score:
        0/0

        <br>

        Overs:
        0.0

        <br><br>

        🏏 ${striker.name}
        <br>
        🏏 ${nonStriker.name}
        <br>
        ⚾ ${currentBowler.name}

        `;


        return;
    }
// ===============================
// SECOND INNINGS FINISHED
// ALL OUT / 20 OVERS
// ===============================
secondInningsWickets = wickets;
secondInningsBalls = balls;
    
finishMatch(
    currentFirstInningsTeam,
    score
);

return;

}

// =====================================
// HANDLE INCOMING BATSMAN
// =====================================

if(result === "W"){

    updateScoreboard(commentary);

    showNextBatsman();

    return;

}
    
  if(balls % 6 === 0){

    // Swap batsmen at the end of the over

    let temp = striker;

    striker = nonStriker;

    nonStriker = temp;

newBatsmanSettling = false;
      
    // Find bowlers who can bowl

    let availableBowlers = bowlingTeam.filter(player => {

       if(
    player.role !== "Bowler" &&
    player.role !== "All Rounder"
){
    return false;
}

        if(!bowlerStats[player.name]){
            return false;
        }

        // Maximum 4 overs

        if(bowlerStats[player.name].balls >= 24){
            return false;
        }

        // Same bowler cannot bowl consecutive overs

        if(player === currentBowler){
            return false;
        }

        return true;

    });


    chooseNextBowler(availableBowlers);

    return;

}
    updateScoreboard(
        commentary
    );


}


function autoPlayMatch(){

    if(autoPlayTimer){

        clearTimeout(autoPlayTimer);

        autoPlayTimer = null;

    }

    if(matchOver){
        return;
    }

    const thisSession = matchSession;


    // Pause while user selections are pending

    if(
        document.getElementById("nextBatsman") ||
        document.getElementById("nextBowler") ||
        !striker ||
        !nonStriker ||
        !currentBowler
    ){
        return;
    }


    // Play one delivery

    nextBall();


    // Check match status

    if(
        matchOver ||
        thisSession !== matchSession
    ){
        return;
    }


    // Stop for manual selections

    if(
        document.getElementById("nextBatsman") ||
        document.getElementById("nextBowler")
    ){
        return;
    }


    // Continue autoplay

    autoPlayTimer = setTimeout(function(){

        autoPlayTimer = null;

        if(
            matchOver ||
            thisSession !== matchSession
        ){
            return;
        }

        autoPlayMatch();

    }, 100);

}


// ===============================
// DISPLAY
// ===============================


function updateScoreboard(message){

    let overs =
        Math.floor(balls / 6)
        +
        "."
        +
        (balls % 6);


    // ===============================
    // RUN RATES
    // ===============================

    let currentRunRate = 0;
    let requiredRunRate = 0;

    if(balls > 0){

        currentRunRate =
            (score / balls) * 6;

    }

    // ===============================
    // FIRST INNINGS PROJECTED SCORE
    // ===============================

    let projectedScoreInfo = "";

    if(!secondInnings && balls > 0){

        let projectedScore =
            Math.round(currentRunRate * 20);

        projectedScoreInfo = `
            <br>
            Projected: ${projectedScore} @${currentRunRate.toFixed(2)}
        `;

    }


    if(secondInnings && balls < 120){

        let runsNeeded =
            Math.max(target - score, 0);

        let ballsRemaining =
            120 - balls;

        if(ballsRemaining > 0){

            requiredRunRate =
                (runsNeeded / ballsRemaining) * 6;

        }

    }


    // ===============================
    // ADAPTIVE CHASE SPECTRUM
    // ===============================

    let chaseSpectrum = "";

    if (secondInnings && score < target && balls < 120) {

        let runRateDifference =
            currentRunRate - requiredRunRate;

        let chaseColour;

        if (runRateDifference <= -4) {
            chaseColour = "#ff3030"; // RED
        } else if (runRateDifference <= -2) {
            chaseColour = "#ffad32"; // AMBER
        } else if (runRateDifference < -1) {
            chaseColour = "#f4d738"; // YELLOW
        } else if (runRateDifference <= 1) {
            chaseColour = "#31c96b"; // GREEN
        } else {
            chaseColour = "#319cff"; // BLUE
        }

        chaseSpectrum = `
            <div style="
                margin: 4px auto;
                text-align: center;
                font-family: monospace;
                font-size: clamp(14px, 3vw, 24px);
                font-weight: bold;
                letter-spacing: 1px;
                white-space: nowrap;
                overflow: hidden;
                color: ${chaseColour};
                text-shadow: 0 0 8px ${chaseColour};
                transition: color 0.4s ease;
            "> &gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&gt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt; </div>
        `;

    }

    // ===============================
    // CHASE INFORMATION
    // ===============================

    let chaseInfo = "";

    if(secondInnings){

        let runsNeeded =
            Math.max(target - score, 0);

        let ballsRemaining =
            Math.max(120 - balls, 0);


        if(score < target){

            chaseInfo = `
                <br>

                ${
                    currentFirstInningsTeam === tournamentFixtures[currentTournamentFixtureIndex].teamA
                    ?
                    tournamentFixtures[currentTournamentFixtureIndex].teamB.name
                    :
                    tournamentFixtures[currentTournamentFixtureIndex].teamA.name
                }

                need ${runsNeeded}
                runs from ${ballsRemaining}
                balls

                <br>

                
                📈 CRR: ${currentRunRate.toFixed(2)}
                |
                📊 RRR: ${requiredRunRate.toFixed(2)}

                <br>

                ${chaseSpectrum}

            `;

        }

    }


    document.getElementById("scoreboard").innerHTML =

    `
    <h2>🏏 LIVE MATCH</h2>

    Score:
   <span style="font-size: 1.6em;">${score}/${wickets}</span>

    <br>

    Overs:
    ${overs}
    ${projectedScoreInfo}
    ${chaseInfo}

    <br><br>

    🏏 BATTERS:
    <br>

    ${striker ? striker.name : "ALL OUT"}
    ${striker && batsmanStats[striker.name]
    ? batsmanStats[striker.name].runs
        + " ("
        + batsmanStats[striker.name].balls
        + ")"
    : ""}

    ⭐

   &nbsp; | &nbsp;

    ${nonStriker ? nonStriker.name : "-"}
    ${nonStriker && batsmanStats[nonStriker.name]
    ? batsmanStats[nonStriker.name].runs
        + " ("
        + batsmanStats[nonStriker.name].balls
        + ")"
    : ""}

    <br>


    ⚾ BOWLER:

    <br>

    ${currentBowler ? currentBowler.name : "-"}

    <br>

    ${
    currentBowler && bowlerStats[currentBowler.name]
    ?
    Math.floor(
        bowlerStats[currentBowler.name].balls / 6
    )
    +
    "."
    +
    (
        bowlerStats[currentBowler.name].balls % 6
    )
    +
    " overs | "
    +
    bowlerStats[currentBowler.name].runs
    +
    " runs | "
    +
    bowlerStats[currentBowler.name].wickets
    +
    " wickets"
    :
    ""
    }

    <br><br>

    🗣 Commentary:

    <br>

    ${message}

    `;

}
// ===============================
// PLAYER SELECTION SYSTEM
// ===============================

function startTeamSelection(){

    // Disconnect Quick Match from tournament fixtures
    currentTournamentFixtureIndex = null;

    currentFirstInningsTeam = null;
    currentSecondInningsTeam = null;

    // Create fresh Quick Match squads
    teamA = [];
    teamB = [];

    displaySelectedTeams();

    document.getElementById("matchSetup").style.display = "none";
    document.getElementById("matchArea").style.display = "none";

    document.getElementById("batBowlChoice").innerHTML = "";
    document.getElementById("teamConfirmMessage").innerHTML = "";

    document.getElementById("teamSelection").style.display = "block";

    loadPlayerDropdowns();

}


function loadPlayerDropdowns(){

    let selectA = document.getElementById("playerSelectA");
    let selectB = document.getElementById("playerSelectB");

    selectA.innerHTML = '<option value="">Select a player</option>';
    selectB.innerHTML = '<option value="">Select a player</option>';


    players.forEach((player,index) => {

        let optionA = document.createElement("option");

        optionA.value = index;
        optionA.textContent =
            player.name + " (" + player.role + ")";

        selectA.appendChild(optionA);


        let optionB = document.createElement("option");

        optionB.value = index;
        optionB.textContent =
            player.name + " (" + player.role + ")";

        selectB.appendChild(optionB);

    });

}
// ===============================
// SELECTED TEAM PLAYERS
// ===============================

function addPlayerToTeam(team){

    let select = document.getElementById(
        team === "A" ? "playerSelectA" : "playerSelectB"
    );

    let playerIndex = select.value;

    if(playerIndex === ""){
        return;
    }

    let player = players[playerIndex];

    // Make sure player isn't already selected
    if(teamA.includes(player) || teamB.includes(player)){

        alert("This player is already in a team!");

        return;
    }

    if(team === "A"){

        if(teamA.length >= 11){

            alert("Team A already has 11 players!");

            return;
        }

        teamA.push(player);

    }

    else{

        if(teamB.length >= 11){

            alert("Team B already has 11 players!");

            return;
        }

        teamB.push(player);

    }

    displaySelectedTeams();

    select.value = "";

}


// ===============================
// DISPLAY SELECTED TEAMS
// ===============================

function displaySelectedTeams(){

    let teamAHTML = `
        <h3>🏏 TEAM A — ${teamA.length}/11</h3>
    `;

    teamA.forEach((player,index) => {

        teamAHTML += `
            ${index + 1}. 
            ${player.name}
            (${player.role})
            <br>
        `;

    });


    let teamBHTML = `
        <h3>🏏 TEAM B — ${teamB.length}/11</h3>
    `;

    teamB.forEach((player,index) => {

        teamBHTML += `
            ${index + 1}. 
            ${player.name}
            (${player.role})
            <br>
        `;

    });


    document.getElementById("teamAList").innerHTML =
        teamAHTML;

    document.getElementById("teamBList").innerHTML =
        teamBHTML;

}
// ===============================
// CONFIRM SELECTED TEAMS
// ===============================

function countEligibleBowlers(team){

    return new Set(
        team.filter(player =>
            player.role === "Bowler" ||
            player.role === "All Rounder"
        ).map(player => player.name)
    ).size;

}

function confirmTeams(){

    if(teamA.length !== 11){

        document.getElementById("teamConfirmMessage").innerHTML =
        "❌ Team A needs 11 players.";

        return;
    }

    if(teamB.length !== 11){

        document.getElementById("teamConfirmMessage").innerHTML =
        "❌ Team B needs 11 players.";

        return;
    }

    if(countEligibleBowlers(teamA) < 5){

    alert("Team A must have at least 5 bowlers or all-rounders.");

    return;
}

if(countEligibleBowlers(teamB) < 5){

    alert("Team B must have at least 5 bowlers or all-rounders.");

    return;
}

    document.getElementById("teamConfirmMessage").innerHTML =
    "✅ Teams confirmed!";


    document.getElementById("matchSetup").style.display = "block";

    document.getElementById("matchSetup").scrollIntoView({
        behavior: "smooth"
    });

}

function showNextBatsman(){

    let available = battingTeam.filter(player => {

        return !batsmanStats[player.name].out &&
               player !== nonStriker;

    });


    let options = "";

    available.forEach(player => {

        options += `
            <option value="${player.name}">
                ${player.name} (${player.role})
            </option>
        `;

    });


    document.getElementById("scoreboard").innerHTML += `

        <br><br>

        <h3>🏏 Choose Next Batsman</h3>

        <select id="nextBatsman">

            <option value="">
                Select batsman
            </option>

            ${options}

        </select>

        <button onclick="confirmNextBatsman()">
            🏏 Send In
        </button>

    `;

}

function confirmNextBatsman(){

    const selectedName =
        document.getElementById("nextBatsman")?.value;

    if(!selectedName || striker !== null){
        return;
    }

    const selectedPlayer = battingTeam.find(player => {

        return player.name === selectedName &&
               player !== nonStriker &&
               !batsmanStats[player.name]?.out;

    });

    if(!selectedPlayer){
        return;
    }

    striker = selectedPlayer;

    newBatsmanSettling = true;

    const message =
        `🏏 ${striker.name} comes to the crease!`;


    // =====================================
    // WICKET ON LAST BALL OF OVER
    // =====================================

    if(balls > 0 && balls % 6 === 0){

        // Surviving batsman faces next over

        let temp = striker;

        striker = nonStriker;

        nonStriker = temp;


        // Find eligible bowlers

        let availableBowlers =
            bowlingTeam.filter(player => {

                if(!bowlerStats[player.name]){
                    return false;
                }

                if(bowlerStats[player.name].balls >= 24){
                    return false;
                }

                if(player === currentBowler){
                    return false;
                }

                return true;

            });


        updateScoreboard(message);

        chooseNextBowler(availableBowlers);

        return;

    }


    // Normal mid-over wicket

    updateScoreboard(message);

}
// ===============================
// CHOOSE NEXT BOWLER
// ===============================

function chooseNextBowler(availableBowlers){

    let options = "";

    availableBowlers.forEach(player => {

        let stats = bowlerStats[player.name];

        let overs =
            Math.floor(stats.balls / 6)
            +
            "."
            +
            (stats.balls % 6);

        options += `
            <option value="${player.name}">
                ${player.name} — ${overs} overs
            </option>
        `;

    });


    document.getElementById("scoreboard").innerHTML += `

        <br><br>

        <h3>⚾ CHOOSE NEXT BOWLER</h3>

        <select id="nextBowler">

            <option value="">
                Select bowler
            </option>

            ${options}

        </select>

        <button onclick="confirmNextBowler()">
            ⚾ Bowl Over
        </button>

    `;

}

function confirmNextBowler(){

    let selectedName =
        document.getElementById("nextBowler").value;


    if(!selectedName){

        return;

    }


    currentBowler =
        bowlingTeam.find(
            player => player.name === selectedName
        );


    updateScoreboard(
        `⚾ ${currentBowler.name} will bowl the next over!`
    );

}

// ===============================
// TOURNAMENT MODE
// ===============================

let tournamentTeams = [];


// CREATE TEAM NAME BOXES

function createTeamNameInputs(){

    let count =
        Number(
            document.getElementById(
                "tournamentTeamCount"
            ).value
        );


    let container =
        document.getElementById(
            "teamNameInputs"
        );


    container.innerHTML = "";


    for(let i = 1; i <= count; i++){

        container.innerHTML += `

            <label>
                Team ${i} Name:
            </label>

            <input
                type="text"
                id="tournamentTeam${i}"
                placeholder="Enter team name"
            >

            <br><br>

        `;

    }

}

function createTournament(){

    let count =
        Number(
            document.getElementById(
                "tournamentTeamCount"
            ).value
        );


    tournamentTeams = [];

pendingKnockoutSuperOver = null;
    
    knockoutStarted = false;
    semiFinalsCreated = false;
    finalCreated = false;
    thirdPlaceCreated = false;

    tournamentChampion = null;
    tournamentRunnerUp = null;
    tournamentThirdPlace = null;


    for(let i = 1; i <= count; i++){

        let input =
            document.getElementById(
                "tournamentTeam" + i
            );


        let teamName =
            input.value.trim();


        if(teamName === ""){

            document.getElementById(
                "tournamentMessage"
            ).innerHTML =
                `❌ Please enter a name for Team ${i}.`;

            return;

        }


        tournamentTeams.push({

            name: teamName,

            players: [],

            played: 0,
            wins: 0,
            losses: 0,
            points: 0,
            nrr: 0,

            runsFor: 0,
            runsAgainst: 0,
            ballsFaced: 0,
            ballsBowled: 0

        });

    }


    document.getElementById(
        "tournamentMessage"
    ).innerHTML =

        `
        <h3>✅ Tournament Created!</h3>

        ${tournamentTeams
            .map(team => `🏏 ${team.name}`)
            .join("<br>")}

        <br><br>

        <h3>🏆 Choose Tournament Format</h3>

        <button onclick="selectTournamentFormat('oneOff')">
            🏏 One-off
        </button>

        <button onclick="selectTournamentFormat('homeAway')">
            🏠 Home & Away
        </button>

        <div id="tournamentFormatMessage"></div>

        `;

}

function selectTournamentFormat(format){

    tournamentFormat = format;


    let formatName =
        format === "oneOff"
        ? "One-off"
        : "Home & Away";


    document.getElementById(
        "tournamentFormatMessage"
    ).innerHTML =

        `
        <br>

        <h3>✅ ${formatName} selected!</h3>

        <button onclick="confirmTournamentFormat()">
            ✅ Confirm Format
        </button>

        `;

}


   
function confirmTournamentFormat() {
    const container = document.getElementById("tournamentFormatMessage");

    container.innerHTML = `
        <div style="margin-top: 15px;">
            <h3>Choose Playoff Format</h3>

            <button onclick="selectPlayoffFormat('top3')">
                Top 3 Qualifiers
            </button>

            <button onclick="selectPlayoffFormat('top4')">
                Top 4 Semi-Finals
            </button>

            <div id="playoffFormatMessage" style="margin-top: 10px;"></div>
        </div>
    `;
}

function selectPlayoffFormat(format) {
    playoffFormat = format;

    const message = document.getElementById("playoffFormatMessage");

    if (format === "top3") {
        message.innerHTML = `
            <p><strong>Top 3 Qualifiers</strong></p>
            <p>Qualifier 1: 1st vs 2nd</p>
            <p>Qualifier 2: Loser of Q1 vs 3rd</p>
            <p>Final: Winner of Q1 vs Winner of Q2</p>
        `;
    } else {
        message.innerHTML = `
            <p><strong>Top 4 Semi-Finals</strong></p>
            <p>Semi-Final 1: 1st vs 3rd</p>
            <p>Semi-Final 2: 2nd vs 4th</p>
            <p>Final: Winner of SF1 vs Winner of SF2</p>
        `;
    }

    message.innerHTML += `
        <button onclick="confirmPlayoffFormat()">
            Confirm Playoff Format
        </button>
    `;
}

function confirmPlayoffFormat() {
    if (playoffFormat !== "top3" && playoffFormat !== "top4") {
        alert("Please select a playoff format first.");
        return;
    }

    displayTournamentTeams();
    displayPointsTable();
    generateFixtures();
}



// ===============================
// TOURNAMENT FIXTURE GENERATOR
// ===============================

let tournamentFixtures = [];
let currentTournamentFixtureIndex = null;
let playoffFormat = "";
// ===============================
// KNOCKOUT STAGE
// ===============================

let knockoutStarted = false;

let qualifierCreated = false;
let eliminatorCreated = false;
let semiFinalsCreated = false;
let thirdPlaceCreated = false;
let finalCreated = false;

let tournamentChampion = null;
let tournamentRunnerUp = null;
let tournamentThirdPlace = null;

function generateFixtures(){

    tournamentFixtures = [];


    for(let i = 0; i < tournamentTeams.length; i++){

        for(let j = i + 1; j < tournamentTeams.length; j++){

            // ===============================
            // FIRST FIXTURE
            // ===============================

            tournamentFixtures.push({

                teamA: tournamentTeams[i],
                teamB: tournamentTeams[j],

                stage: "group",

                played: false,

                scoreA: null,
                scoreB: null

            });


            // ===============================
            // SECOND FIXTURE
            // HOME & AWAY ONLY
            // ===============================

            if(tournamentFormat === "homeAway"){

                tournamentFixtures.push({

                    teamA: tournamentTeams[j],
                    teamB: tournamentTeams[i],

                    stage: "group",

                    played: false,

                    scoreA: null,
                    scoreB: null

                });

            }

        }

    }


    displayFixtures();

}
    // ===============================
// CHECK SEMI-FINALS
// ===============================
// ===============================
// GENERATE KNOCKOUT STAGE
// ===============================


function generateKnockoutStage() {

    if (knockoutStarted) {
        return;
    }

    knockoutStarted = true;

    // Rank teams using the existing points-table rules
    let sortedTeams = [...tournamentTeams].sort((a, b) => {

        if (b.points !== a.points) {
            return b.points - a.points;
        }

        if (b.nrr !== a.nrr) {
            return b.nrr - a.nrr;
        }

        return b.wins - a.wins;

    });

    // ===============================
    // TOP 4 PLAYOFFS — SEMI-FINALS
    // SF1: 1st vs 3rd
    // SF2: 2nd vs 4th
    // ===============================

    if (playoffFormat === "top4") {

        if (sortedTeams.length < 4) {
            knockoutStarted = false;
            alert("At least four teams are required for the semi-finals.");
            return;
        }

        let first = sortedTeams[0];
        let second = sortedTeams[1];
        let third = sortedTeams[2];
        let fourth = sortedTeams[3];

        tournamentFixtures.push({

            teamA: first,
            teamB: third,

            stage: "semi",
            semiNumber: 1,

            played: false,
            scoreA: null,
            scoreB: null,
            winner: null

        });

        tournamentFixtures.push({

            teamA: second,
            teamB: fourth,

            stage: "semi",
            semiNumber: 2,

            played: false,
            scoreA: null,
            scoreB: null,
            winner: null

        });

        semiFinalsCreated = true;

        displayFixtures();
        return;
    }

    // ===============================
    // TOP 3 PLAYOFFS — QUALIFIER 1
    // 1st vs 2nd
    // ===============================

    let first = sortedTeams[0];
    let second = sortedTeams[1];

    tournamentFixtures.push({

        teamA: first,
        teamB: second,

        stage: "qualifier",

        played: false,
        scoreA: null,
        scoreB: null,
        winner: null

    });

    qualifierCreated = true;

    displayFixtures();

}

  
function displayFixtures(){

    let html = `<h2>📅 TOURNAMENT FIXTURES</h2>`;

    tournamentFixtures.forEach((fixture,index) => {

     let matchTitle = `🏏 MATCH ${index + 1}`;

if (fixture.stage === "qualifier") {
    matchTitle = "🏆 QUALIFIER 1";
}

else if (fixture.stage === "eliminator") {
    matchTitle = "🏆 QUALIFIER 2";
}

        if(fixture.stage === "semi"){
            matchTitle =
                fixture.semiNumber === 1
                ? "🥇 SEMI-FINAL 1"
                : "🥈 SEMI-FINAL 2";
        }

        else if(fixture.stage === "third"){
            matchTitle = "🥉 3RD PLACE PLAYOFF";
        }

        else if(fixture.stage === "final"){
            matchTitle = "🏆 FINAL";
        }

        html += `
            <div>

                <h3>${matchTitle}</h3>

                ${fixture.teamA.name}
                vs
                ${fixture.teamB.name}

                <br><br>
        `;

        if(fixture.played){

            html += `
                <strong>✅ PLAYED</strong>

                <br><br>

                ${fixture.teamA.name}:
                ${fixture.scoreA}/${fixture.wicketsA}
                (${fixture.oversA} overs)

                <br>

                ${fixture.teamB.name}:
                ${fixture.scoreB}/${fixture.wicketsB}
                (${fixture.oversB} overs)

                <br><br>

               ${
    fixture.decidedBySuperOver
    ? `🏆 Winner: ${fixture.winner.name} (Super Over)`
    : fixture.winner
    ? `🏆 Winner: ${fixture.winner.name}`
    : "🤝 MATCH TIED — 1 POINT EACH"
}

${
    fixture.decidedBySuperOver
    ? fixture.superOverResults.map(result => `
        <br><br>
        🔥 Super Over ${result.round}: 
        ${result.scoreA} - ${result.scoreB}
        ${result.tied ? "(Tied)" : ""}
    `).join("")
    : ""
}
            `;

        } else {

            html += `
                <button onclick="playTournamentMatch(${index})">
                    ▶️ PLAY MATCH
                </button>
            `;
        }

        html += `
            <hr>
            </div>
        `;
    });

    document.getElementById("fixtureArea").innerHTML = html;
}
// ===============================
// TOURNAMENT TEAM XI SELECTION
// ===============================

function displayTournamentTeams(){

    let html = `
        <h2>🏏 TOURNAMENT TEAMS</h2>
    `;


    tournamentTeams.forEach((team,index) => {

        html += `

            <div>

                <h3>🏏 ${team.name}</h3>

                <p>
                    Playing XI:
                    ${team.players.length}/11
                </p>

                <button
                    onclick="startTournamentTeamSelection(${index})">

                    👥 CHOOSE PLAYING XI

                </button>

                <hr>

            </div>

        `;

    });


    document.getElementById(
        "tournamentTeamsArea"
    ).innerHTML = html;

}
// ===============================
// TOURNAMENT PLAYING XI SELECTOR
// ===============================

let tournamentSelectingTeam = null;

let tournamentSelectedPlayers = [];


function startTournamentTeamSelection(index){

    tournamentSelectingTeam = index;

    tournamentSelectedPlayers = [];


    let team =
        tournamentTeams[index];


    document.getElementById(
        "tournamentTeamsArea"
    ).innerHTML = `

        <h2>🏏 SELECT PLAYING XI</h2>

        <h3>
            ${team.name}
        </h3>

        <p>
            Selected:
            <span id="tournamentSelectedCount">
                0
            </span>
            /11
        </p>

        <div id="tournamentPlayerList"></div>

        <br>

        <button onclick="confirmTournamentXI()">
            ✅ CONFIRM PLAYING XI
        </button>

        <button onclick="displayTournamentTeams()">
            ❌ CANCEL
        </button>

    `;


    displayTournamentPlayers();

}

function displayTournamentPlayers(){

    let html = "";


    players.forEach((player,index) => {

        let alreadyUsed =
            tournamentTeams.some((team,teamIndex) => {

                if(teamIndex === tournamentSelectingTeam){
                    return false;
                }

                return team.players.some(
                    selected =>
                        selected.name === player.name
                );

            });


        let selected =
            tournamentSelectedPlayers.some(
                selected =>
                    selected.name === player.name
            );


        html += `

            <div>

                <button
                    onclick="toggleTournamentPlayer(${index})"
                    ${alreadyUsed ? "disabled" : ""}>

                    ${selected ? "✅" : "⬜"}

                    ${player.name}

                    (${player.role})

                </button>

            </div>

        `;

    });


    document.getElementById(
        "tournamentPlayerList"
    ).innerHTML = html;

}
function toggleTournamentPlayer(index){

    let player = players[index];


    let alreadySelected =
        tournamentSelectedPlayers.some(
            selected =>
                selected.name === player.name
        );


    if(alreadySelected){

        tournamentSelectedPlayers =
            tournamentSelectedPlayers.filter(
                selected =>
                    selected.name !== player.name
            );

    }

    else{

        if(tournamentSelectedPlayers.length >= 11){

            return;

        }

        tournamentSelectedPlayers.push(player);

    }


    document.getElementById(
        "tournamentSelectedCount"
    ).textContent =
        tournamentSelectedPlayers.length;


    displayTournamentPlayers();

}
function confirmTournamentXI(){

    if(tournamentSelectedPlayers.length !== 11){

        alert(
            "You must select exactly 11 players."
        );

        return;

    }

    if(countEligibleBowlers(tournamentSelectedPlayers) < 5){

    alert("Your Playing XI must contain at least 5 bowlers or all-rounders.");

    return;
}

    tournamentTeams[
        tournamentSelectingTeam
    ].players =
        [...tournamentSelectedPlayers];


    tournamentSelectingTeam = null;

    tournamentSelectedPlayers = [];


    displayTournamentTeams();

}
// ===============================
// PLAY TOURNAMENT MATCH
// ===============================

function playTournamentMatch(index){

    let fixture = tournamentFixtures[index];
currentTournamentFixtureIndex = index;
    if(!fixture){
        return;
    }


    let tournamentTeamA = fixture.teamA;
    let tournamentTeamB = fixture.teamB;


    // Make sure both teams have a Playing XI

    if(
        !tournamentTeamA.players ||
        tournamentTeamA.players.length !== 11
    ){

        alert(
            tournamentTeamA.name +
            " needs a complete Playing XI."
        );

        return;
    }


    if(
        !tournamentTeamB.players ||
        tournamentTeamB.players.length !== 11
    ){

        alert(
            tournamentTeamB.name +
            " needs a complete Playing XI."
        );

        return;
    }


    // Load the tournament XIs

    teamA = [...tournamentTeamA.players];

    teamB = [...tournamentTeamB.players];


    // Show the normal match setup

    document.getElementById(
        "tournamentSetup"
    ).style.display = "none";


    document.getElementById(
        "matchSetup"
    ).style.display = "block";

    document.getElementById("batBowlChoice").innerHTML = `
    <p><b>Who won the toss?</b></p>

   <button onclick="tossWinner('A')">${tournamentTeamA.name}</button>
<button onclick="tossWinner('B')">${tournamentTeamB.name}</button>
    <button onclick="randomToss()">🎲 Random Toss</button>
`;

    document.getElementById(
        "matchSetup"
    ).scrollIntoView({
        behavior: "smooth"
    });

}


// ===============================
// TOURNAMENT POINTS TABLE
// ===============================

function displayPointsTable(){

    let html = `
        <h2>🏆 POINTS TABLE</h2>

        <table class="stumpsPointsTable">

            <tr>
                <th>Pos</th>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>T</th>
                <th>L</th>
                <th>Pts</th>
                <th>NRR</th>
            </tr>
    `;


    // Sort teams by points
    // Then wins as the tie-breaker

    let sortedTeams = [...tournamentTeams].sort((a,b) => {

        if(b.points !== a.points){
            return b.points - a.points;
        }
if(b.nrr !== a.nrr){
    return b.nrr - a.nrr;
}

return b.wins - a.wins;

    });


    sortedTeams.forEach((team,index) => {

        html += `

            <tr>

                <td>${index + 1}</td>

               <td>
    <span class="stumpsTableTeam">
        <span class="stumpsTableLogo" data-team-name="${encodeURIComponent(team.name)}"></span>
        <span>${team.name}</span>
    </span>
</td>

                <td>${team.played}</td>

<td>${team.wins}</td>

<td>${team.played - team.wins - team.losses}</td>

<td>${team.losses}</td>

<td><b>${team.points}</b></td>

                <td>${team.nrr.toFixed(3)}</td>
 
            </tr>

        `;

    });


    html += `</table>`;


    document.getElementById(
        "pointsTableArea"
    ).innerHTML = html;


/* Display saved team logos in the points table */

const savedLogos = JSON.parse(
    localStorage.getItem("stumps:team-logos:v1") || "{}"
);

document.querySelectorAll(
    "#pointsTableArea .stumpsTableLogo"
).forEach(slot => {

    const name = decodeURIComponent(slot.dataset.teamName)
        .trim()
        .toLowerCase();

    const logo = savedLogos[name];

    if (!logo) {
        slot.textContent = "🏏";
        return;
    }

    const img = document.createElement("img");
    img.src = logo;
    img.alt = "";
    img.loading = "lazy";

    img.onerror = () => {
        slot.textContent = "🏏";
    };

    slot.appendChild(img);
});

    
}
// ===============================
// PLAY NEXT TOURNAMENT MATCH
// ===============================

function playNextTournamentMatch(){

    let nextIndex =
        tournamentFixtures.findIndex(
            fixture => !fixture.played
        );

    if(nextIndex === -1){

        document.getElementById("scoreboard").innerHTML =
        `
        <h2>🏆 TOURNAMENT COMPLETE!</h2>

        <p>
        All tournament matches have been played.
        </p>

        <button onclick="returnToTournament()">
            🏆 VIEW TOURNAMENT
        </button>
        `;

        return;
    }

    playTournamentMatch(nextIndex);
}

function returnToTournament(){

    document.getElementById("matchArea").style.display = "none";

    document.getElementById("matchSetup").style.display = "none";

    document.getElementById("tournamentSetup").style.display = "block";

    displayTournamentTeams();
    displayPointsTable();
    displayFixtures();

    document.getElementById("fixtureArea").scrollIntoView({
        behavior: "smooth"
    });
}


// ===============================
// TRI-SERIES MODE
// ===============================

let triSeriesTeams = [];

let triSeriesFixtures = [];

let triSeriesStarted = false;


// ===============================
// CREATE TRI-SERIES
// ===============================

function createTriSeries(){

    // Reset Tri-Series

    triSeriesTeams = [];

    triSeriesFixtures = [];

    triSeriesStarted = true;


    // Clear old Tri-Series areas

    document.getElementById(
        "triSeriesMessage"
    ).innerHTML = "";

    document.getElementById(
        "triSeriesTeamsArea"
    ).innerHTML = "";

    document.getElementById(
        "triSeriesTableArea"
    ).innerHTML = "";

    document.getElementById(
        "triSeriesFixtureArea"
    ).innerHTML = "";


    // Ask for 3 team names

    document.getElementById(
        "triSeriesTeamsArea"
    ).innerHTML = `

        <h3>🏏 Enter Your 3 Teams</h3>

        <input
            type="text"
            id="triTeamName1"
            placeholder="Team 1"
        >

        <br><br>

        <input
            type="text"
            id="triTeamName2"
            placeholder="Team 2"
        >

        <br><br>

        <input
            type="text"
            id="triTeamName3"
            placeholder="Team 3"
        >

        <br><br>

        <button onclick="confirmTriSeriesTeams()">
            ✅ Confirm Teams
        </button>

    `;
}
// ===============================
// CONFIRM TRI-SERIES TEAMS
// ===============================
// ===============================
// CONFIRM TRI-SERIES TEAMS
// ===============================

function confirmTriSeriesTeams(){

    let name1 =
        document.getElementById("triTeamName1").value.trim();

    let name2 =
        document.getElementById("triTeamName2").value.trim();

    let name3 =
        document.getElementById("triTeamName3").value.trim();


    if(!name1 || !name2 || !name3){

        alert("Please enter all 3 team names.");

        return;

    }


    // CREATE TEAMS

    triSeriesTeams = [

        {
            name: name1,
            players: [],
            played: 0,
            wins: 0,
            losses: 0,
            points: 0,
            nrr: 0
        },

        {
            name: name2,
            players: [],
            played: 0,
            wins: 0,
            losses: 0,
            points: 0,
            nrr: 0
        },

        {
            name: name3,
            players: [],
            played: 0,
            wins: 0,
            losses: 0,
            points: 0,
            nrr: 0
        }

    ];


  
    // USE NEW TOURNAMENT-STYLE PLAYER SELECTION

    displayTriSeriesSelection();

}

// ===============================
// LOAD TRI-SERIES PLAYER DROPDOWNS
// ===============================


// ===============================
// LOAD TRI-SERIES PLAYER DROPDOWNS
// ===============================

function loadTriSeriesPlayerDropdowns(){

    for(let teamIndex = 0; teamIndex < 3; teamIndex++){

        let select =
            document.getElementById(
                "triPlayerSelect" + teamIndex
            );

        players.forEach((player, index) => {

            let option =
                document.createElement("option");

            option.value = index;

            option.textContent =
                player.name +
                " - " +
                player.role;

            select.appendChild(option);

        });

    }

}

    // ===============================
// ADD TRI-SERIES PLAYER
// ===============================

function addTriSeriesPlayer(teamIndex){

    let select =
        document.getElementById(
            "triPlayerSelect" + teamIndex
        );

    let playerIndex = select.value;

    if(playerIndex === ""){
        return;
    }

    let player = players[playerIndex];


    // CHECK IF PLAYER IS ALREADY IN ANY TRI-SERIES TEAM

    for(let team of triSeriesTeams){

        if(team.players.includes(player)){

            alert(
                "This player is already selected in the Tri-Series!"
            );

            return;

        }

    }


    // CHECK 11 PLAYER LIMIT

    if(
        triSeriesTeams[teamIndex].players.length >= 11
    ){

        alert(
            triSeriesTeams[teamIndex].name +
            " already has 11 players!"
        );

        return;

    }


    triSeriesTeams[teamIndex].players.push(player);


    displayTriSeriesTeams();


    select.value = "";

}

    // ===============================
// DISPLAY TRI-SERIES TEAMS
// ===============================

function displayTriSeriesTeams(){

    for(let i = 0; i < 3; i++){

        let team =
            triSeriesTeams[i];

        let html = "";

        team.players.forEach((player, index) => {

            html += `
                ${index + 1}. ${player.name}
                - ${player.role}
                <br>
            `;

        });

        document.getElementById(
            "triTeamList" + i
        ).innerHTML = html;

    }

}

// ===============================
// CONFIRM TRI-SERIES PLAYING XIs
// ===============================

// ===============================
// CONFIRM TRI-SERIES PLAYING XIs
// ===============================

function confirmTriSeriesXIs(){

    // Make sure all 3 teams have 11 players

    for(let i = 0; i < 3; i++){

        if(triSeriesTeams[i].players.length !== 11){

            document.getElementById(
                "triXIMessage"
            ).innerHTML =
                `❌ ${triSeriesTeams[i].name} needs 11 players.`;

            return;
        }

    }


    // ===============================
    // CREATE 6 LEAGUE MATCHES
    // ===============================

    triSeriesFixtures = [

        {
            teamA: triSeriesTeams[0],
            teamB: triSeriesTeams[1],
            stage: "league",
            played: false,
            scoreA: null,
            scoreB: null,
            winner: null
        },

        {
            teamA: triSeriesTeams[1],
            teamB: triSeriesTeams[0],
            stage: "league",
            played: false,
            scoreA: null,
            scoreB: null,
            winner: null
        },

        {
            teamA: triSeriesTeams[1],
            teamB: triSeriesTeams[2],
            stage: "league",
            played: false,
            scoreA: null,
            scoreB: null,
            winner: null
        },

        {
            teamA: triSeriesTeams[2],
            teamB: triSeriesTeams[1],
            stage: "league",
            played: false,
            scoreA: null,
            scoreB: null,
            winner: null
        },

        {
            teamA: triSeriesTeams[2],
            teamB: triSeriesTeams[0],
            stage: "league",
            played: false,
            scoreA: null,
            scoreB: null,
            winner: null
        },

        {
            teamA: triSeriesTeams[0],
            teamB: triSeriesTeams[2],
            stage: "league",
            played: false,
            scoreA: null,
            scoreB: null,
            winner: null
        }

    ];


    // ===============================
    // CONFIRMATION
    // ===============================

    document.getElementById(
        "triXIMessage"
    ).innerHTML =

        `
        <h3>✅ All Playing XIs confirmed!</h3>

        <p>
        🏏 3 teams<br>
        🏏 6 league matches<br>
        🏏 Top 2 qualify for the Final
        </p>
        `;


    // ===============================
    // DISPLAY POINTS TABLE
    // ===============================

    displayTriSeriesTable();


    // ===============================
    // DISPLAY FIXTURES
    // ===============================

    displayTriSeriesFixtures();

}

// ===============================
// TRI-SERIES POINTS TABLE
// ===============================

function displayTriSeriesTable(){

    let sortedTeams = [...triSeriesTeams].sort((a,b) => {

        if(b.points !== a.points){
            return b.points - a.points;
        }

        if(b.nrr !== a.nrr){
            return b.nrr - a.nrr;
        }

        return b.wins - a.wins;

    });


    let html = `

        <h2>🏆 TRI-SERIES POINTS TABLE</h2>

        <table border="1" cellpadding="8" cellspacing="0">

            <tr>
                <th>Pos</th>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>L</th>
                <th>Pts</th>
                <th>NRR</th>
            </tr>

    `;


    sortedTeams.forEach((team,index) => {

        html += `

           <tr class="stumpsPointsRow">

    <td>${index + 1}</td>

    <td>🏏 ${team.name}</td>

                <td>${team.played}</td>

                <td>${team.wins}</td>

                <td>${team.losses}</td>

                <td><b>${team.points}</b></td>

                <td>${team.nrr.toFixed(3)}</td>

            </tr>

        `;

    });


    html += `</table>`;


    document.getElementById(
        "triSeriesTableArea"
    ).innerHTML = html;

}

// ===============================
// DISPLAY TRI-SERIES FIXTURES
// ===============================

function displayTriSeriesFixtures(){

    let html = `
        <h3>🏏 TRI-SERIES FIXTURES</h3>
    `;


    triSeriesFixtures.forEach((fixture, index) => {

        html += `

            <div>

                <b>
                    Match ${index + 1}
                </b>

                <br>

                
${fixture.teamA.name}
🆚
${fixture.teamB.name}

<br><br>

${
    fixture.played
    ? "✅ Match Completed"
    : `<button onclick="playTriSeriesMatch(${index})">
           🏏 Play Match
       </button>`
}

<br><br>


            </div>

        `;

    });


    document.getElementById(
        "triSeriesFixtureArea"
    ).innerHTML = html;

}


function playTriSeriesMatch(index){

    const fixture = triSeriesFixtures[index];

    if(!fixture || fixture.played){
        return;
    }

    if(
        fixture.teamA.players.length !== 11 ||
        fixture.teamB.players.length !== 11
    ){
        alert("Both teams need a complete Playing XI.");
        return;
    }

    // Load selected Tri-Series squads
    teamA = [...fixture.teamA.players];
    teamB = [...fixture.teamB.players];

    // Keep regular tournament fixture processing inactive
    currentTournamentFixtureIndex = null;

    // Open existing toss and match setup
    document.getElementById("triSeriesSetup").style.display = "none";
    document.getElementById("matchSetup").style.display = "block";

    document.getElementById("batBowlChoice").innerHTML = "";

    document.getElementById("matchSetup").scrollIntoView({
        behavior: "smooth"
    });

}


/* ==========================================
   TRI-SERIES — TOURNAMENT STYLE XI SELECTOR
   ========================================== */

let triSelectingTeam = null;
let triSelectedPlayers = [];

function displayTriSeriesSelection() {

    let html = "<h2>🏏 TRI-SERIES PLAYING XIs</h2>";

    triSeriesTeams.forEach((team, index) => {

        html += `
            <div>
                <h3>${team.name}</h3>

                <p>Playing XI: ${team.players.length}/11</p>

                <button onclick="startTriSeriesSelection(${index})">
                    👥 CHOOSE PLAYING XI
                </button>

                <hr>
            </div>
        `;
    });

    html += `
        <button onclick="confirmTriSeriesXIs()">
            ✅ CONFIRM ALL PLAYING XIs
        </button>

        <div id="triXIMessage"></div>
    `;

    document.getElementById(
        "triSeriesTeamsArea"
    ).innerHTML = html;
}

function startTriSeriesSelection(index) {

    triSelectingTeam = index;

    // Preserve existing selections when editing an XI
    triSelectedPlayers = [
        ...triSeriesTeams[index].players
    ];

    const team = triSeriesTeams[index];

    document.getElementById(
        "triSeriesTeamsArea"
    ).innerHTML = `
        <h2>🏏 SELECT PLAYING XI</h2>

        <h3>${team.name}</h3>

        <p>
            Selected:
            <span id="triSelectedCount">
                ${triSelectedPlayers.length}
            </span>/11
        </p>

        <div id="triPlayerList"></div>

        <br>

        <button onclick="confirmTriSeriesSelection()">
            ✅ CONFIRM PLAYING XI
        </button>

        <button onclick="displayTriSeriesSelection()">
            ❌ CANCEL
        </button>
    `;

    displayTriSeriesPlayers();
}

function displayTriSeriesPlayers() {

    let html = "";

    players.forEach((player, index) => {

        const alreadyUsed = triSeriesTeams.some(
            (team, teamIndex) =>
                teamIndex !== triSelectingTeam &&
                team.players.some(
                    p => p.name === player.name
                )
        );

        const selected = triSelectedPlayers.some(
            p => p.name === player.name
        );

        html += `
            <div>
                <button
                    onclick="toggleTriSeriesPlayer(${index})"
                    ${alreadyUsed ? "disabled" : ""}>

                    ${selected ? "✅" : "⬜"}
                    ${player.name} (${player.role})

                </button>
            </div>
        `;
    });

    document.getElementById(
        "triPlayerList"
    ).innerHTML = html;
}

function toggleTriSeriesPlayer(index) {

    const player = players[index];

    const selected = triSelectedPlayers.some(
        p => p.name === player.name
    );

    if(selected) {

        triSelectedPlayers = triSelectedPlayers.filter(
            p => p.name !== player.name
        );

    } else {

        const used = triSeriesTeams.some(
            (team, teamIndex) =>
                teamIndex !== triSelectingTeam &&
                team.players.some(
                    p => p.name === player.name
                )
        );

        if(used || triSelectedPlayers.length >= 11) {
            return;
        }

        triSelectedPlayers.push(player);
    }

    document.getElementById(
        "triSelectedCount"
    ).textContent = triSelectedPlayers.length;

    displayTriSeriesPlayers();
}

function confirmTriSeriesSelection() {

    if(triSelectedPlayers.length !== 11) {

        alert("Select exactly 11 players.");
        return;
    }

    triSeriesTeams[triSelectingTeam].players = [
        ...triSelectedPlayers
    ];

    triSelectingTeam = null;
    triSelectedPlayers = [];

    displayTriSeriesSelection();
}
