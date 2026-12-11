/* ==========================================
   KWICK KRICK - MAIN MENU NAVIGATION
   ========================================== */

function kkHideMainMenu() {
    document.getElementById("kkMainMenu").hidden = true;
    document.getElementById("kkBackButton").hidden = false;

    window.scrollTo(0, 0);
}

function kkReturnToMenu() {
    document.getElementById("kkMainMenu").hidden = false;
    document.getElementById("kkBackButton").hidden = true;

    window.scrollTo(0, 0);
}

/* GAME MODES */

function kkOpenMode(mode) {
    switchStumpsMode(mode);
    kkHideMainMenu();
}

/* SUPER OVER */

function kkOpenSuperOver() {
    openSuperOver();
    kkHideMainMenu();
}
