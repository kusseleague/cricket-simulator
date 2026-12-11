/* ==========================================
   KWICK KRICK - MAIN MENU NAVIGATION
   ========================================== */

function kkHideMainMenu() {
    document.getElementById("kkMainMenu").hidden = true;

    window.scrollTo(0, 0);
}

/* QUICK MATCH / TOURNAMENT / TRI-SERIES */

function kkOpenMode(mode) {
    switchStumpsMode(mode);

    kkHideMainMenu();
}

/* SUPER OVER */

function kkOpenSuperOver() {
    openSuperOver();

    kkHideMainMenu();
}
