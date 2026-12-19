/* ============================================================
   distros.js — Distro profiles for fastfetch/neofetch & branding
   ============================================================ */
"use strict";
(function () {
  const DISTROS = {
    gentoo: {
      id: "gentoo", name: "Gentoo Linux", pretty: "Gentoo Linux", pkg: "emerge", pkgCount: "1243 (emerge)",
      shell: "bash 5.2.32", wm: "KWin / i3", de: "Plasma / TTY", init: "OpenRC", kernel: "6.6.52-gentoo-dist",
      colors: ["#cfcfcf", "#a8a8a8"],
      logo: [
        "         -/oyddmdhs+:.                ",
        "     -odNMMMMMMMMNNmhy+-`             ",
        "   -yNMMMMMMMMMMMNNNmmdhy+-           ",
        " `omMMMMMMMMMMMMNmdmmmmddhhy/`        ",
        " omMMMMMMMMMMMNhhyyyohmdddhhhdo`      ",
        ".ydMMMMMMMMMMdhs++so/smdddhhhhdm+`    ",
        " oyhdmNMMMMMMMNdyooydmddddhhhhyhNd.   ",
        "  :oyhhdNNMMMMMMMNNNmmdddhhhhhyymMh   ",
        "    .:+sydNMMMMMNNNmmmdddhhhhhhmMmy   ",
        "       /mMMMMMMNNNmmmdddhhhhhmMNhs:   ",
        "    `oNMMMMMMMNNNmmmddddhhdmMNhs+`    ",
        "  `sNMMMMMMMMNNNmmmdddddmNMmhs/.      ",
        " /NMMMMMMMMNNNNmmmdddmNMNdso:`        ",
        "+MMMMMMMNNNNNmmmmdmNMNdso/-           ",
        "yMMNNNNNNNmmmmmNNMmhs+/-`             ",
        "/hMMNNNNNNNNMNdhs++/-`                ",
        "`/ohdmmddhys+++/:.`                   ",
        "  `-//////:--.                        ",
      ]
    },
    lfs: {
      id: "lfs", name: "Linux From Scratch", pretty: "Linux From Scratch 12.2", pkg: "manual (sources)", pkgCount: "156 (lfs)",
      shell: "bash 5.2.32", wm: "sway / i3", de: "Custom", init: "SysVinit / custom", kernel: "6.6.52-lfs",
      colors: ["#e0e0e0", "#a8a8a8"],
      logo: [
        "                 _       ",
        "                | |      ",
        "                | |      ",
        "                | |      ",
        "                | |      ",
        "                | |      ",
        "   ___          |_|__    ",
        "  / _ \\        |  ___|   ",
        " | | | |       | |_      ",
        " | |_| |       |  _|     ",
        "  \\___/        |_|       ",
        "                         ",
        "   L F S                 ",
        "   Linux From Scratch    ",
        "                         ",
      ]
    },
    arch: {
      id: "arch", name: "Arch Linux", pretty: "Arch Linux", pkg: "pacman", pkgCount: "1042 (pacman)",
      shell: "bash 5.2.32", wm: "i3", de: "none", init: "systemd", kernel: "6.6.52-arch1-1",
      colors: ["#d8d8d8", "#aaaaaa"],
      logo: [
        "                   -`                 ",
        "                  .o+`                ",
        "                 `ooo/                ",
        "                `+oooo:               ",
        "               `+oooooo:              ",
        "               -+oooooo+:             ",
        "             `/:-:++oooo+:            ",
        "            `/++++/+++++++:           ",
        "           `/++++++++++++++:          ",
        "          `/+++ooooooooooooo/`        ",
        "         ./ooosssso++osssssso+`       ",
        "        .oossssso-````/ossssss+`      ",
        "       -osssssso.      :ssssssso.     ",
        "      :osssssss/        osssso+++.    ",
        "     /ossssssss/        +ssssooo/-    ",
        "   `/ossssso+/:-        -:/+osssso+-  ",
        "  `+sso+:-`                 `.-/+oso: ",
        " `++:.                           `-/+/",
      ]
    },
    debian: {
      id: "debian", name: "Debian GNU/Linux", pretty: "Debian GNU/Linux 12 (bookworm)", pkg: "apt", pkgCount: "1876 (dpkg)",
      shell: "bash 5.2.15", wm: "GNOME Shell", de: "GNOME", init: "systemd", kernel: "6.1.0-25-amd64",
      colors: ["#d0d0d0", "#a0a0a0"],
      logo: [
        "       _,met$$$$$gg.          ",
        "    ,g$$$$$$$$$$$$$$$P.       ",
        "  ,g$$P\"     \"\"\"Y$$.\"`.        ",
        " ,$$P'              `$$$.     ",
        "',$$P       ,ggs.     `$$b:   ",
        "`d$$'     ,$P\"'   .    $$$    ",
        " $$P      d$'     ,    $$P    ",
        " $$:      $$.   -    ,d$$'    ",
        " $$;      Y$b._   _,d$P'      ",
        " Y$$.    `.`\"Y$$$$P\"'         ",
        " `$$b      \"-.__              ",
        "  `Y$$                        ",
        "   `Y$$.                      ",
        "     `$$b.                    ",
        "       `Y$$b.                 ",
        "          `\"Y$b._             ",
        "              `\"\"\"            ",
      ]
    },
    nixos: {
      id: "nixos", name: "NixOS", pretty: "NixOS 24.05 (Uakari)", pkg: "nix", pkgCount: "1320 (nix)",
      shell: "bash 5.2.32", wm: "Hyprland", de: "none", init: "systemd", kernel: "6.6.52",
      colors: ["#d8d8d8", "#b0b0b0"],
      logo: [
        "          ▗▄▄▄       ▗▄▄▄▄    ▄▄▄▖ ",
        "          ▜███▙       ▜███▙  ▟███▛ ",
        "           ▜███▙       ▜███▙▟███▛  ",
        "            ▜███▙       ▜██████▛   ",
        "     ▟█████████████████▙ ▜████▛    ",
        "    ▟███████████████████▙ ▜███▙    ",
        "            ▄▄▄▄▖           ▜███▙  ",
        "           ▟███▛             ▜██▛  ",
        "          ▟███▛               ▜▛   ",
        " ▟███████████▛                  ▟  ",
        " ▜██████████▛                  ▟██ ",
        "       ▟███▛ ▟▙               ▟███ ",
        "      ▟███▛ ▟██▙             ▟███▛ ",
        "     ▟███▛  ▜███▙           ▝▀▀▀   ",
        "     ▜██▛    ▜███▙ ▜█████████████▛",
        "      ▜▛     ▟████▙ ▜████████████▛",
        "            ▟██████▙       ▜███▙  ",
        "           ▟███▛▜███▙       ▜███▙ ",
      ]
    }
  };

  function get(id) { return DISTROS[id] || DISTROS.gentoo; }
  function list() { return Object.keys(DISTROS); }
  window.DS_DISTROS = { DISTROS, get, list };
})();
