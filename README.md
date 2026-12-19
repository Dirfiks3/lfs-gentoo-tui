<div align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/a/af/Tux.png" alt="Tux" width="120" />
  <h1>lfs-gentoo-tui</h1>
  <p><strong>Strict TUI-style web simulator for Linux From Scratch and Gentoo.</strong></p>
  
  <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/Status-Active-success?style=flat-square" />
</div>

<br />

<div align="center">
  <a href="READMEru.md">Русская версия (Russian)</a> | 
  <a href="help.md">Documentation / Guide</a>
</div>

---

## Overview
**lfs-gentoo-tui** is a browser-based terminal simulator. No backend, no frameworks, just vanilla JS. It recreates the pain and satisfaction of manual Linux installation.

### Why?
Because compiling your own kernel from scratch is a rite of passage. I built this to capture the anxiety of manual partitioning and the joy of a successful `make`.

## Core Features
- **Interactive Terminal:** Type commands manually to progress. Type garbage and get a `command not found`.
- **Realistic Timers:** LFS takes 10 minutes, Gentoo takes 10 minutes of real time.
- **Dynamic Logs:** Real-time compilation noise and kernel build outputs.
- **Setup Wizard:** After compiling, choose your DE: **KDE, GNOME, XFCE, or i3wm**. The UI and settings adapt to your choice.
- **Full Desktop:** Custom window manager (drag, snap), functional terminal (`fastfetch`, `htop`), and file manager.

## Documentation
Need help navigating the installation or understanding the commands? 
Check out the **[Full Guide & Commands (help.md)](help.md)**. It contains step-by-step instructions for both LFS and Gentoo, along with links to the official real-world manuals.

## Getting Started
No builds required. Just clone and open.

1. Clone the repo: `git clone https://github.com/Dirfiks3/lfs-gentoo-tui.git`
2. Open `index.html` in any modern browser.

### Commands
Inside the simulated desktop terminal:
`help`, `fastfetch`, `ls`, `cat <file>`, `htop`, `reboot`, `clear`.

## License & Usage (Important)
MIT License.

**You CAN:** Fork it, take the HTML/CSS boilerplate, and build your own stuff.
**You SHOULD NOT:** Copy the project 1:1 and claim it as your own. The simulation logic and DE wizard were built specifically for this project. Respect the idea.

---

## Live GUI installer (Calamares mode)

Press **`Ctrl+M`** anywhere (or click the **Install System** icon on the
desktop) to open a Calamares-style GUI installer over the live session. The
flow is:

1. **Welcome** — system/kernel/session info and language selection
2. **Location** — timezone map and timezone list
3. **Keyboard** — model, layout (us/ru/de/fr/uk) and a typing test field
4. **Partitions** — disk selection, erase/replace/manual method, filesystem
   (ext4/btrfs/xfs/f2fs), swap, bootloader (GRUB/systemd-boot) with a
   GPT partition preview
5. **Users** — full name, username, hostname, passwords, autologin
6. **Summary** — review all choices + destructive-action warning
7. **Install** — progress bar and realistic log: partitioning, stage3 unpack,
   Portage snapshot, locales, user creation, kernel, initramfs, GRUB, fstab,
   services, post-install hooks
8. **Finish** — reboot-ready summary

`Ctrl+M` or the window's **× / _** buttons hide the GUI and return focus to
the installer input or the focused desktop terminal.

---

## Project structure (expanded)

| File | Purpose |
|------|---------|
| `index.html` | Screens (boot, choice, install, desktop), templates, script includes |
| `css/style.css` | Black console theme + Calamares GUI styling + desktop UI |
| `js/data.js` | LFS/Gentoo step arrays, metadata, ASCII art, package DB |
| `js/filesystem.js` | Virtual filesystem (`DS_FS`): dirs, files, permissions, cwd |
| `js/shell.js` | Shell interpreter (`DS_SHELL`): parsing, pipes, redirects, aliases |
| `js/shells.js` | Shell profiles (`DS_SHELLS`): bash, sh, dash, zsh, fish, ksh, csh, tcsh |
| `js/completion.js` | Tab completion (`DS_COMPLETION`): commands, options, paths |
| `js/manpages.js` | Manual pages (`DS_MAN`) for common commands |
| `js/netutils.js` | Network tools (`DS_NET`): curl, wget, ssh, ss, dig, traceroute |
| `js/textutils.js` | Text processing (`DS_TEXT`): sed, awk, cut, sort, uniq, tr, seq |
| `js/systemutils.js` | Service tools (`DS_SYSTEM`): systemctl, rc-service, etc. |
| `js/packages.js` | Package DB + dependency resolver (`DS_PACKAGES`) |
| `js/distros.js` | Distro profiles & ASCII logos for fastfetch (`DS_DISTROS`) |
| `js/installer.js` | Strict command-by-command installer engine |
| `js/calamares.js` | Calamares GUI simulator |
| `js/desktop.js` | Desktop environment, windows, apps, terminal integration |
| `js/app.js` | Boot sequence, router, global state, keyboard shortcuts |

---

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+M` | Toggle the Calamares live GUI installer |
| `Tab` | Complete command / option / path |
| `↑` / `↓` | Browse shell history |
| `Ctrl+L` | Clear the terminal |
| `1` / `2` | Pick LFS / Gentoo on the distro menu |
| `Enter` | Submit an installer command |

---

## Command reference (inside the simulator)

### Files & navigation
`ls [-la]`, `cd`, `pwd`, `cat`, `echo`, `touch`, `mkdir [-p]`, `rm [-rf]`,
`cp`, `mv`, `tree`, `find [-name]`, `stat`, `head`, `tail`, `wc`, `grep`, `file`,
`du`, `df`, `ln`

### Text processing
`sed 's/old/new/g' file`, `awk '{print $1}' file`, `cut -d: -f1 file`,
`sort [-n|-r|-u]`, `uniq`, `tr`, `tee`, `xargs`, `seq`, `printf`

### System information
`fastfetch` / `neofetch`, `uname -a`, `lscpu`, `free [-h]`, `lsblk`, `ip a`,
`ping -c N host`, `ps aux`, `top` / `htop`, `dmesg | tail`, `journalctl -n N`,
`lsmod`, `nproc`, `which`, `env`, `history`, `man <cmd>`, `apropos <word>`

### Services (systemd & OpenRC)
`systemctl status|start|stop|enable|disable <svc>`, `rc-status`,
`rc-service <svc> start|stop|status`, `rc-update add <svc> default`

### Gentoo / Portage
`emerge -pv <atom>`, `emerge --ask <atom>`, `eix <query>`, `emaint sync`,
`eselect profile list`

### Network
`curl [-I] <url>`, `wget [-O file] <url>`, `ssh <host>`, `scp`, `ss` /
`netstat`, `dig <host>`, `nslookup`, `traceroute <host>`

### Shells & build tools
Type `bash`, `sh`, `dash`, `zsh`, `fish`, `ksh`, `csh` or `tcsh` to switch
shells (the prompt changes to match). `chsh <shell>` changes the default.
`make -jN`, `gcc file.c -o bin`, `./bin`, `git status`.

### Power
`reboot`, `poweroff`, `exit`, `clear`, `calamares`

---

## Notes for contributors

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# http://localhost:8000
```

All JavaScript is vanilla ES2020; syntax is checked with `node --check js/*.js`.
