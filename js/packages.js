/* ============================================================
   packages.js — Package databases & dependency resolver (simulated)
   ============================================================ */
"use strict";
(function () {
  const DB = {
    gentoo: [
      { atom: "sys-apps/portage", ver: "3.0.61", desc: "Gentoo's package manager", deps: ["dev-lang/python", "app-portage/gentoolkit"] },
      { atom: "dev-lang/python", ver: "3.11.9", desc: "Python programming language", deps: ["sys-libs/zlib"] },
      { atom: "sys-libs/zlib", ver: "1.3.1", desc: "Compression library", deps: [] },
      { atom: "sys-devel/gcc", ver: "13.2.1_p20240210", desc: "GNU Compiler Collection", deps: ["sys-devel/binutils", "sys-libs/glibc"] },
      { atom: "sys-devel/binutils", ver: "2.41-r5", desc: "GNU assembler/linker tools", deps: [] },
      { atom: "sys-libs/glibc", ver: "2.38-r10", desc: "GNU C Library", deps: [] },
      { atom: "sys-kernel/gentoo-sources", ver: "6.6.30", desc: "Full Linux sources for Gentoo", deps: [] },
      { atom: "sys-kernel/gentoo-kernel-bin", ver: "6.6.52", desc: "Prebuilt Gentoo kernel", deps: [] },
      { atom: "sys-boot/grub", ver: "2.12-r3", desc: "GNU GRand Unified Bootloader", deps: ["sys-libs/zlib"] },
      { atom: "sys-apps/systemd", ver: "255-r3", desc: "System and service manager", deps: ["sys-libs/glibc"] },
      { atom: "sys-apps/openrc", ver: "0.52.1", desc: "OpenRC init system", deps: [] },
      { atom: "net-misc/networkmanager", ver: "1.46.0", desc: "Network configuration manager", deps: ["sys-apps/dbus"] },
      { atom: "sys-apps/dbus", ver: "1.16.0", desc: "Message bus system", deps: [] },
      { atom: "app-editors/vim", ver: "9.1.0600", desc: "Vi improved text editor", deps: ["sys-libs/ncurses"] },
      { atom: "sys-libs/ncurses", ver: "6.4_p20240404", desc: "Terminal handling library", deps: [] },
      { atom: "app-editors/nano", ver: "8.0", desc: "Small friendly text editor", deps: ["sys-libs/ncurses"] },
      { atom: "app-misc/fastfetch", ver: "2.14.0", desc: "Fast system information tool", deps: [] },
      { atom: "app-misc/neofetch", ver: "7.1.0", desc: "System information tool", deps: [] },
      { atom: "dev-vcs/git", ver: "2.44.0", desc: "Git distributed version control", deps: ["sys-libs/zlib"] },
    ],
    lfs: [
      { atom: "binutils", ver: "2.41", desc: "GNU linker/assembler (pass 1 & 2)", deps: [] },
      { atom: "gcc", ver: "13.2.0", desc: "GNU Compiler Collection", deps: ["binutils"] },
      { atom: "glibc", ver: "2.38", desc: "GNU C Library", deps: ["gcc"] },
      { atom: "linux", ver: "6.6.52", desc: "Linux kernel headers & sources", deps: [] },
      { atom: "coreutils", ver: "9.4", desc: "Core GNU utilities", deps: ["gcc","glibc"] },
      { atom: "bash", ver: "5.2.26", desc: "GNU Bourne Again SHell", deps: ["gcc","glibc"] },
      { atom: "make", ver: "4.4.1", desc: "GNU make", deps: [] },
      { atom: "sed", ver: "4.9", desc: "GNU stream editor", deps: [] },
      { atom: "grep", ver: "3.11", desc: "GNU grep", deps: [] },
      { atom: "gawk", ver: "5.3.0", desc: "GNU awk", deps: [] },
      { atom: "vim", ver: "9.1", desc: "Vi improved editor", deps: [] },
      { atom: "grub", ver: "2.12", desc: "GRUB bootloader", deps: [] },
    ],
  };

  function find(atom, distro) {
    const db = DB[distro] || DB.gentoo;
    return db.find(p => p.atom === atom || p.atom.endsWith("/" + atom) || p.atom.startsWith(atom + "-"));
  }
  function search(q, distro) {
    const db = DB[distro] || DB.gentoo;
    return db.filter(p => (p.atom + " " + p.desc).toLowerCase().includes(q.toLowerCase()));
  }
  function deps(atom, distro, seen) {
    seen = seen || new Set();
    const p = find(atom, distro);
    if (!p || seen.has(p.atom)) return [];
    seen.add(p.atom);
    const out = [];
    for (const d of p.deps) { out.push(...deps(d, distro, seen)); if (!find(d, distro)) out.push(d); }
    out.push(p.atom + "-" + p.ver);
    return Array.from(new Set(out));
  }
  function pretend(atom, distro) {
    const list = deps(atom, distro);
    return list.map((a,i) => `[ebuild  N    ] ${a}`).join("\n");
  }
  window.DS_PACKAGES = { DB, find, search, deps, pretend };
})();
