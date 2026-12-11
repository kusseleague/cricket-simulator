/* ==========================================
   KWICK KRICK - MAIN MENU NAVIGATION
   ========================================== */

/* SEPARATE TRI-SERIES FROM TOURNAMENT */

document.addEventListener("DOMContentLoaded", function () {

    const triSeries = document.getElementById("triSeriesSetup");
    const tournament = document.getElementById("tournamentSetup");

    if (triSeries && tournament && tournament.contains(triSeries)) {
        tournament.insertAdjacentElement("afterend", triSeries);
    }

    kkHideAllModes();
});


/* HIDE ALL GAME MODES */

function kkHideAllModes() {

    const sections = [
        "stumpsOneVsOne",
        "tournamentSetup",
        "triSeriesSetup",
        "superOverPanel",
        "matchSetup",
        "matchArea"
    ];

    sections.forEach(id => {

        const section = document.getElementById(id);

        if (section) {
            section.style.display = "none";
        }

    });
}


/* HIDE MAIN MENU */

function kkHideMainMenu() {

    document.getElementById("kkMainMenu").hidden = true;
    document.getElementById("kkBackButton").hidden = false;

    window.scrollTo(0, 0);
}


/* RETURN TO MAIN MENU */

function kkReturnToMenu() {

    // Stop any active autoplay

    if (typeof autoPlayTimer !== "undefined") {

        clearTimeout(autoPlayTimer);

        autoPlayTimer = null;
    }

    // Invalidate any pending autoplay callbacks

    if (typeof matchSession !== "undefined") {

        matchSession++;
    }

    kkHideAllModes();

    document.getElementById("kkMainMenu").hidden = false;
    document.getElementById("kkBackButton").hidden = true;

    window.scrollTo(0, 0);
}


/* OPEN SELECTED GAME MODE */

function kkOpenMode(mode) {

    kkHideAllModes();

    const modes = {
        "1vs1": "stumpsOneVsOne",
        "tournament": "tournamentSetup",
        "tri": "triSeriesSetup"
    };

    const section = document.getElementById(modes[mode]);

    if (section) {
        section.style.display = "block";
        kkHideMainMenu();
    }
}


/* SUPER OVER */

function kkOpenSuperOver() {

    kkHideAllModes();

    openSuperOver();

    kkHideMainMenu();
}
