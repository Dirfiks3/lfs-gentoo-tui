/* ============================================================
   shell.js — Virtual shell command interpreter
   Handles many common Linux commands against DS_FS.
   ============================================================ */
"use strict";

(function () {
  const FS = window.DS_FS;

  function esc(s) { return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }

  function tokenize(input) {
    const tokens = [];
    let cur = "", quote = null;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (quote) {
        if (ch === quote) { quote = null; continue; }
        if (ch === "\\" && quote === '"' && i + 1 < input.length) { cur += input[++i]; continue; }
        cur += ch; continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (/\s/.test(ch)) { if (cur) { tokens.push(cur); cur = ""; } continue; }
      if (ch === "\\" && i + 1 < input.length) { cur += input[++i]; continue; }
      cur += ch;
    }
    if (cur) tokens.push(cur);
    return tokens;
  }

  function parse(input) {
    // handle simple pipes/redirects as raw segments for now; run first pipeline stage
    let s = input.trim();
    let append = false, redirect = null;
    const m = s.match(/^(.*?)(\s*(>>|>)\s*([^\s]+))\s*$/);
    if (m) { s = m[1].trim(); append = m[3] === ">>"; redirect = m[4]; }
    const parts = s.split("|").map(p => p.trim()).filter(Boolean);
    const segments = parts.map(p => {
      const t = tokenize(p);
      return { cmd: t[0] || "", args: t.slice(1), raw: p };
    });
    return { segments, redirect, append };
  }

  function fmtPerms(node, name) { return (node.perm || (node.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--")); }
  function fmtSize(node) { return node.type === "dir" ? 4096 : (node.content ? node.content.length : 0); }
  function fmtDate() { return "Nov  7 12:00"; }

  function cmdHelp() {
    return [
      "Available commands:",
      "  help                         show this help",
      "  ls [-la] [path]              list directory contents",
      "  cd [path]                    change directory",
      "  pwd                          print working directory",
      "  cat <file>                   print file contents",
      "  echo [text]                  print text",
      "  touch <file>                 create empty file",
      "  mkdir [-p] <dir>             create directory",
      "  rm [-rf] <path>              remove file/dir",
      "  cp <src> <dst>               copy file",
      "  mv <src> <dst>               move/rename",
      "  tree [path]                  show directory tree",
      "  find <path> [-name pat]      find files",
      "  grep <pat> <file>            search text",
      "  head [-n N] <file>           first lines",
      "  tail [-n N] <file>           last lines",
      "  wc <file>                    line/word/byte count",
      "  stat <path>                  file metadata",
      "  whoami                       current user",
      "  id                           user identity",
      "  hostname                     show hostname",
      "  uname [-a]                   system info",
      "  date                         current date/time",
      "  uptime                       system uptime",
      "  env                          environment variables",
      "  which <cmd>                  command path",
      "  history                      command history",
      "  clear                        clear terminal",
      "  fastfetch / neofetch         system summary",
      "  lscpu                        CPU info",
      "  free [-h]                    memory info",
      "  df [-h]                      disk usage",
      "  lsblk                        block devices",
      "  ip a                         network interfaces",
      "  ping [-c N] <host>           ping host",
      "  ps aux                       process list",
      "  top / htop                   process monitor (simulated)",
      "  dmesg | tail                 kernel messages",
      "  journalctl -n N              logs (simulated)",
      "  systemctl status <svc>       service status (simulated)",
      "  rc-status                    OpenRC status (simulated)",
      "  emerge -pv <pkg>             Gentoo package query (simulated)",
      "  eix <pkg>                    Gentoo package search (simulated)",
      "  make -jN                     build (simulated)",
      "  gcc <file.c> -o <bin>        compile C file (simulated)",
      "  ./<bin>                      run local program (simulated)",
      "  reboot / poweroff            reboot screen",
      "  calamares                    open GUI installer (same as Ctrl+M)",
      "",
      "Text processing:",
      "  sed 's/old/new/g' <file>     substitute text",
      "  awk '{print $1}' <file>      print first field",
      "  cut -d: -f1 <file>           cut by delimiter",
      "  sort [-n|-r|-u] <file>       sort lines",
      "  uniq <file>                  remove adjacent duplicates",
      "  tr SET1 SET2 < file          translate characters",
      "  seq N [M]                    print number sequence",
      "  printf 'fmt\\n' [args]         formatted print",
      "",
      "Network:",
      "  curl [-I] <url>              fetch URL (simulated)",
      "  wget [-O file] <url>         download to virtual FS",
      "  ssh <host>                   simulated SSH session",
      "  ss / netstat                 sockets and connections",
      "  dig / nslookup <host>        DNS lookup",
      "  traceroute <host>            network path",
      "",
      "Shells (type name to switch):",
      "  bash  sh  dash  zsh  fish  ksh  csh  tcsh",
      "  chsh <shell>                 change default shell",
      "",
      "Service management:",
      "  systemctl status <svc>       systemd service status",
      "  rc-service <svc> start|stop  OpenRC service control",
      "  rc-status                    show OpenRC runlevel",
      "",
      "Manuals:",
      "  man <cmd>                    read manual page",
      "  apropos <word>               search manual pages",
      "",
      "Tips: Tab = complete, Ctrl+L = clear, Up/Down = history,",
      "      Ctrl+M = toggle Calamares GUI installer.",
    ].join("\n");
  }

  function makeEnv(ctx) {
    return {
      USER: ctx.fs.user,
      HOME: ctx.fs.cwd.startsWith("/root") ? "/root" : (ctx.fs.user === "lfs" ? "/home/lfs" : "/root"),
      PWD: ctx.fs.cwd,
      SHELL: "/bin/bash",
      TERM: "xterm-256color",
      LANG: "C.UTF-8",
      PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
      HOSTNAME: ctx.fs.host,
      EDITOR: "vim",
    };
  }

  function expandVars(str, ctx) {
    const env = makeEnv(ctx);
    return str.replace(/\$([A-Za-z_][A-Za-z0-9_]*)|\$\{([^}]+)\}/g, (_, a, b) => {
      const k = a || b;
      return Object.prototype.hasOwnProperty.call(env, k) ? env[k] : "";
    });
  }

  function runCommand(input, ctx) {
    const raw = String(input || "");
    const trimmed = raw.trim();
    if (!trimmed) return { out: "" };

    // history
    ctx.history = ctx.history || [];
    ctx.history.push(trimmed);

    // simple && chaining
    if (trimmed.includes("&&")) {
      const parts = trimmed.split("&&").map(s => s.trim()).filter(Boolean);
      let out = [];
      for (const p of parts) {
        const r = runCommand(p, ctx);
        if (r.out) out.push(r.out);
        if (r.error && !r.out) { out.push(r.error); return { out: out.join("\n"), error: true }; }
        if (r.clear) return { clear: true, out: out.join("\n") };
        if (r.action) return { ...r, out: out.join("\n") + (r.out ? "\n" + r.out : "") };
      }
      return { out: out.join("\n") };
    }

    const parsed = parse(expandVars(trimmed, ctx));
    const seg = parsed.segments[0] || { cmd: "", args: [] };
    const cmd = seg.cmd;
    const args = seg.args;

    let result = dispatch(cmd, args, ctx, trimmed);

    // pipe to tail/head/grep minimal support
    if (parsed.segments.length > 1) {
      let text = result.out || "";
      for (let i = 1; i < parsed.segments.length; i++) {
        const s = parsed.segments[i];
        text = pipeInto(text, s.cmd, s.args, ctx);
      }
      result = { ...result, out: text };
    }

    // redirection
    if (parsed.redirect && !result.action && !result.clear) {
      const target = FS.resolve(ctx.fs, parsed.redirect);
      const parent = FS.getNode(ctx.fs, FS.parentPath(target));
      if (!parent || parent.type !== "dir") return { out: "", error: `bash: ${parsed.redirect}: No such file or directory` };
      const existing = FS.getNode(ctx.fs, target);
      const content = (parsed.append && existing && existing.type === "file" ? existing.content : "") + (result.out || "") + (result.out ? "\n" : "");
      FS.setNode(ctx.fs, target, { type: "file", perm: "-rw-r--r--", owner: ctx.fs.user, group: ctx.fs.user, content });
      return { out: "" };
    }

    return result;
  }

  function pipeInto(text, cmd, args, ctx) {
    const lines = String(text).split("\n");
    if (cmd === "tail") {
      let n = 10;
      for (let i = 0; i < args.length; i++) { if (args[i] === "-n" && args[i+1]) { n = parseInt(args[++i],10)||10; } else if (/^-\d+$/.test(args[i])) n = parseInt(args[i].slice(1),10); }
      return lines.slice(-n).join("\n");
    }
    if (cmd === "head") {
      let n = 10;
      for (let i = 0; i < args.length; i++) { if (args[i] === "-n" && args[i+1]) { n = parseInt(args[++i],10)||10; } else if (/^-\d+$/.test(args[i])) n = parseInt(args[i].slice(1),10); }
      return lines.slice(0, n).join("\n");
    }
    if (cmd === "grep") {
      const pat = args.find(a => !a.startsWith("-")) || "";
      if (!pat) return text;
      return lines.filter(l => l.toLowerCase().includes(pat.toLowerCase())).join("\n");
    }
    if (cmd === "wc") { return ` ${lines.length} ${String(text).trim().split(/\s+/).filter(Boolean).length} ${text.length}`; }
    return runCommand([cmd, ...args].join(" "), ctx).out || "";
  }
  function dispatch(cmd, args, ctx, raw) {
    const fs = ctx.fs;
    const a0 = args[0];

    // Aliases from the active shell profile
    if (window.DS_SHELLS && ctx.shell) {
      const expanded = window.DS_SHELLS.expandAliases(ctx.shell, cmd + (args.length ? " " + args.join(" ") : ""));
      if (expanded !== (cmd + (args.length ? " " + args.join(" ") : ""))) {
        return runCommand(expanded, ctx);
      }
    }

    // Network tools module
    if (window.DS_NET && ["curl","wget","ssh","scp","ss","netstat","dig","nslookup","traceroute"].includes(cmd)) {
      const out = window.DS_NET.handle(cmd, args, ctx);
      if (out !== null) return { out };
    }
    // Text-processing module
    if (window.DS_TEXT && ["sed","awk","cut","sort","uniq","tr","tee","xargs","seq","printf"].includes(cmd)) {
      const out = window.DS_TEXT.handle(cmd, args, ctx);
      if (out !== null) return { out };
    }
    // System administration module
    if (window.DS_SYSTEM && ["systemctl","rc-service","rc-update","kill","killall","jobs","useradd","passwd","file","du","sha256sum","strings","ldd","modinfo"].includes(cmd)) {
      const out = window.DS_SYSTEM.handle(cmd, args, ctx);
      if (out !== null) return { out };
    }
    // Shell switching
    if (window.DS_SHELLS && window.DS_SHELLS.list().includes(cmd)) {
      const s = window.DS_SHELLS.switchShell(ctx, cmd);
      return { out: `Switched to ${s.id} (${s.ver}). Type 'exit' to return to bash.`, shell: s.id };
    }
    if (cmd === "chsh") {
      const target = args.filter(a=>!a.startsWith("-")).pop() || "bash";
      const s = window.DS_SHELLS ? window.DS_SHELLS.switchShell(ctx, target) : null;
      return { out: s ? `Shell changed to ${s.path}.` : `chsh: shell ${target} not available` };
    }
    if (cmd === "man" && window.DS_MAN) {
      return { out: a0 ? window.DS_MAN.page(a0) : "What manual page do you want?" };
    }
    if (cmd === "apropos" && window.DS_MAN) {
      const q = args.join(" ").toLowerCase();
      const hits = window.DS_MAN.listPages().filter(p => (p + " " + window.DS_MAN.PAGES[p].desc).toLowerCase().includes(q));
      return { out: hits.length ? hits.map(h=>`${h} (1)   - ${window.DS_MAN.PAGES[h].desc}`).join("\n") : `apropos: nothing appropriate for '${q}'` };
    }
    if ((cmd === "emerge" || cmd === "eix") && window.DS_PACKAGES) {
      if (cmd === "eix" || args.includes("-s") || args.includes("--search")) {
        const q = args.filter(a=>!a.startsWith("-")).join(" ") || "portage";
        const hits = window.DS_PACKAGES.search(q, ctx.fs.distro);
        if (!hits.length) return { out: `No packages matching '${q}'` };
        return { out: hits.map(p=>`* ${p.atom}-${p.ver}\n      Description: ${p.desc}`).join("\n\n") };
      }
      if (args.includes("-pv") || args.includes("-p") || args.includes("--pretend")) {
        const atom = args.filter(a=>!a.startsWith("-")).pop() || "@world";
        const list = window.DS_PACKAGES.deps(atom === "@world" ? "sys-apps/portage" : atom, ctx.fs.distro);
        return { out: "These are the packages that would be merged, in order:\n\nCalculating dependencies... done!\n" + list.map((a,i)=>`[ebuild  N    ] ${a}`).join("\n") };
      }
    }
    switch (cmd) {
      case "help": return { out: cmdHelp() };
      case "clear": return { clear: true };
      case "exit": return { action: "close" };
      case "pwd": return { out: fs.cwd };
      case "whoami": return { out: fs.user };
      case "hostname": return { out: fs.host };
      case "id": return { out: fs.user === "root" ? "uid=0(root) gid=0(root) groups=0(root),10(wheel)" : `uid=1000(${fs.user}) gid=1000(${fs.user}) groups=1000(${fs.user}),10(wheel)` };
      case "date": return { out: new Date().toString() };
      case "uptime": {
        const mins = Math.max(1, Math.floor((Date.now() - (ctx.bootTime || Date.now())) / 60000));
        return { out: ` ${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})} up ${mins} min,  1 user,  load average: 0.08, 0.03, 0.01` };
      }
      case "echo": return { out: args.join(" ") };
      case "history": return { out: (ctx.history || []).map((h,i)=>`  ${i+1}  ${h}`).slice(-50).join("\n") };
      case "env": case "printenv": {
        const env = makeEnv(ctx);
        return { out: Object.keys(env).map(k=>`${k}=${env[k]}`).join("\n") };
      }
      case "which": {
        if (!a0) return { out: "" };
        const known = ["bash","sh","ls","cat","echo","pwd","cd","grep","find","vim","nano","fastfetch","neofetch","make","gcc","emerge","eix","ip","ping","systemctl","rc-status","calamares"];
        if (known.includes(a0)) return { out: `/usr/bin/${a0}` };
        return { error: `${a0} not found`, out: "" };
      }
      case "cd": {
        const target = a0 ? FS.resolve(fs, a0) : (fs.user === "root" ? "/root" : "/home/lfs");
        const node = FS.getNode(fs, target);
        if (!node) return { out: `bash: cd: ${a0}: No such file or directory` };
        if (node.type !== "dir") return { out: `bash: cd: ${a0}: Not a directory` };
        fs.cwd = target; return { out: "" };
      }
      case "ls": return cmdLs(args, ctx);
      case "cat": return cmdCat(args, ctx);
      case "touch": return cmdTouch(args, ctx);
      case "mkdir": return cmdMkdir(args, ctx);
      case "rm": return cmdRm(args, ctx);
      case "cp": return cmdCpMv(args, ctx, false);
      case "mv": return cmdCpMv(args, ctx, true);
      case "tree": return cmdTree(args, ctx);
      case "stat": return cmdStat(args, ctx);
      case "head": case "tail": return cmdHeadTail(cmd, args, ctx);
      case "wc": return cmdWc(args, ctx);
      case "grep": return cmdGrep(args, ctx);
      case "find": return cmdFind(args, ctx);
      case "uname": return cmdUname(args, ctx);
      case "lscpu": return { out: [
        "Architecture:            x86_64",
        "CPU op-mode(s):          32-bit, 64-bit",
        "Address sizes:           48 bits physical, 48 bits virtual",
        "Byte Order:              Little Endian",
        "CPU(s):                  8",
        "Vendor ID:               GenuineIntel",
        "Model name:              Virtual x86_64 CPU (KVM)",
        "Virtualization:          KVM",
        "Flags:                   fpu vme de pse tsc msr pae mce cx8 apic sse sse2 avx avx2",
      ].join("\n") };
      case "free": return { out: args.includes("-h")
        ? "               total        used        free      shared  buff/cache   available\nMem:            15Gi       2.1Gi       8.0Gi       128Mi       5.0Gi        12Gi\nSwap:          8.0Gi          0B       8.0Gi"
        : "               total        used        free      shared  buff/cache   available\nMem:        16384000     2200000     8240000      131072     5120000    12000000\nSwap:        8388608           0     8388608" };
      case "df": return { out: args.includes("-h")
        ? "Filesystem      Size  Used Avail Use% Mounted on\n/dev/vda3        64G   12G   49G  20% /\n/dev/vda1       512M   64M  448M  13% /boot/efi\ntmpfs           7.8G     0  7.8G   0% /run"
        : "Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/vda3       67108864 12582912  51200000  20% /\n/dev/vda1         524288    65536    458752  13% /boot/efi\ntmpfs            8192000        0   8192000   0% /run" };
      case "lsblk": return { out: "NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsr0     11:0    1  3.2G  0 rom  /run/initramfs/live\nvda    254:0    0 68.7G  0 disk\n├─vda1 254:1    0  512M  0 part /boot/efi\n├─vda2 254:2    0    8G  0 part [SWAP]\n└─vda3 254:3    0 60.2G  0 part /" };
      case "ip": return cmdIp(args);
      case "ping": return cmdPing(args);
      case "ps": return cmdPs(args);
      case "top": case "htop": return { action: "htop", out: "Opening process monitor..." };
      case "dmesg": return { out: [
        "[    0.000000] Linux version 6.6.52-gentoo-dist (root@livecd) #1 SMP PREEMPT_DYNAMIC",
        "[    0.184211] x86/fpu: Supporting XSAVE feature 0x001: 'x87 floating point registers'",
        "[    0.421903] pci 0000:00:02.0: VGA compatible controller: Virtual GPU",
        "[    0.882114] virtio_blk virtio2: [vda] 134217728 sectors (68.7 GB)",
        "[    1.204551] sr 0:0:0:0: [sr0] Attached scsi CD-ROM",
        "[    2.104221] EXT4-fs (vda3): mounted filesystem with ordered data mode.",
        "[    2.430112] IPv6: ADDRCONF(NETDEV_UP): eth0: link is not ready",
        "[    2.812004] e1000: eth0 NIC Link is Up 1000 Mbps Full Duplex",
        "[    3.002110] random: crng init done",
      ].join("\n") };
      case "journalctl": return { out: ["-- Journal begins at Thu 2026-11-07 12:00:01 UTC, ends now. --",
        "Nov 07 12:00:01 gentoo systemd[1]: Started Network Manager.",
        "Nov 07 12:00:02 gentoo sshd[412]: Server listening on 0.0.0.0 port 22.",
        "Nov 07 12:00:03 gentoo login[520]: ROOT LOGIN on 'tty1'",
      ].join("\n") };
      case "systemctl": return cmdSystemctl(args, ctx);
      case "rc-status": return { out: "Runlevel: default\n sysklogd                [  started  ]\n cronie                  [  started  ]\n sshd                    [  started  ]\n NetworkManager          [  started  ]\n elogind                 [  started  ]\nLocal\n netmount                [  started  ]" };
      case "emerge": case "emaint": case "eselect": case "eix": return cmdPortage(cmd, args, ctx);
      case "make": return { out: `make: Entering directory '${fs.cwd}'\n[  0%] Building C object CMakeFiles/demo.dir/main.c.o\n[ 50%] Linking C executable demo\n[100%] Built target demo\nmake: Leaving directory '${fs.cwd}'` };
      case "gcc": {
        const src = args.find(x=>x.endsWith('.c')) || "main.c";
        const o = args.indexOf('-o') !== -1 ? args[args.indexOf('-o')+1] : "a.out";
        const node = FS.getNode(fs, src);
        if (!node) return { out: `gcc: error: ${src}: No such file or directory\ngcc: fatal error: no input files` };
        FS.setNode(fs, FS.resolve(fs, o), { type:"file", perm:"-rwxr-xr-x", owner:fs.user, group:fs.user, content:"[compiled binary]" });
        return { out: "" };
      }
      case "fastfetch": case "neofetch": return cmdFastfetch(ctx);
      case "reboot": case "poweroff": return { action: "reboot", out: "Rebooting..." };
      case "calamares": return { action: "calamares", out: "Launching Calamares GUI installer..." };
      case "sudo": return runCommand(args.join(" "), ctx);
      case "su": return { out: "(simulated) user switch not required in this sandbox" };
      case "nano": case "vim": case "vi": return { out: `${cmd}: terminal editor simulated. Use the desktop editor or 'cat > file << EOF' pattern in real life.` };
      case "man": return { out: a0 ? `No manual entry for ${a0}\n(Manual pages are not installed in this simulation.)` : "What manual page do you want?" };
      case "chmod": case "chown": return { out: "" };
      case "mount": case "umount": return { out: cmd === "mount" ? "/dev/vda3 on / type ext4 (rw,noatime)\nproc on /proc type proc (rw,nosuid,nodev,noexec)\ntmpfs on /run type tmpfs (rw,nosuid,nodev)" : "" };
      case "lsmod": return { out: "Module                  Size  Used by\nvirtio_net             65536  0\nvirtio_blk             45056  3\ne1000                 155648  0" };
      case "nproc": return { out: "8" };
      case "": return { out: "" };
      default:
        // allow ./binary
        if (cmd.startsWith("./")) {
          const p = FS.resolve(fs, cmd.slice(2));
          const node = FS.getNode(fs, p);
          if (!node) return { out: `bash: ${cmd}: No such file or directory` };
          if (node.type !== "file") return { out: `bash: ${cmd}: Is a directory` };
          if (node.content === "[compiled binary]") return { out: "Hello from compiled binary!\n(exit 0)" };
          if (node.content && node.content.startsWith("#!")) return { out: "(script execution simulated)" };
          return { out: `bash: ${cmd}: Permission denied` };
        }
        return { out: `bash: ${cmd}: command not found` };
    }
  }
  function cmdLs(args, ctx) {
    const fs = ctx.fs;
    let long = false, all = false, target = null;
    for (const a of args) {
      if (a === "-la" || a === "-al") { long = true; all = true; }
      else if (a === "-l") long = true;
      else if (a === "-a") all = true;
      else if (a.startsWith("-")) { /* ignore unknown */ }
      else target = a;
    }
    const path = target ? FS.resolve(fs, target) : fs.cwd;
    const node = FS.getNode(fs, path);
    if (!node) return { out: `ls: cannot access '${target || path}': No such file or directory` };
    if (node.type === "file") {
      return { out: long ? `${fmtPerms(node)} 1 ${node.owner} ${node.group} ${fmtSize(node)} ${fmtDate()} ${FS.baseName(path)}` : FS.baseName(path) };
    }
    let names = Object.keys(node.children).sort();
    if (all) names = [".", "..", ...names];
    if (!long) return { out: names.join("  ") };
    const rows = names.map(name => {
      let n = node.children[name];
      if (name === ".") n = node;
      if (name === "..") n = FS.getNode(fs, FS.parentPath(path)) || node;
      return `${fmtPerms(n, name)}  ${String(Object.keys(n.children||{}).length).padStart(2)} ${ (n.owner||"root").padEnd(6)} ${(n.group||"root").padEnd(6)} ${String(fmtSize(n)).padStart(6)} ${fmtDate()} ${name}${n.type==="dir"?"/":""}`;
    });
    return { out: `total ${names.length}\n` + rows.join("\n") };
  }

  function cmdCat(args, ctx) {
    if (!args.length) return { out: "" };
    const outs = [];
    for (const a of args) {
      if (a.startsWith("-")) continue;
      const node = FS.getNode(ctx.fs, a);
      if (!node) { outs.push(`cat: ${a}: No such file or directory`); continue; }
      if (node.type === "dir") { outs.push(`cat: ${a}: Is a directory`); continue; }
      outs.push(node.content ?? "");
    }
    return { out: outs.join("\n") };
  }

  function cmdTouch(args, ctx) {
    for (const a of args) {
      if (a.startsWith("-")) continue;
      const p = FS.resolve(ctx.fs, a);
      const existing = FS.getNode(ctx.fs, p);
      if (!existing) FS.setNode(ctx.fs, p, { type:"file", perm:"-rw-r--r--", owner:ctx.fs.user, group:ctx.fs.user, content:"" });
    }
    return { out: "" };
  }

  function cmdMkdir(args, ctx) {
    const pFlag = args.includes("-p");
    for (const a of args) {
      if (a.startsWith("-")) continue;
      const p = FS.resolve(ctx.fs, a);
      if (pFlag) {
        const parts = p.split("/").filter(Boolean);
        let cur = "";
        for (const part of parts) {
          cur += "/" + part;
          if (!FS.getNode(ctx.fs, cur)) FS.setNode(ctx.fs, cur, { type:"dir", perm:"drwxr-xr-x", owner:ctx.fs.user, group:ctx.fs.user, children:{} });
        }
      } else {
        const parent = FS.getNode(ctx.fs, FS.parentPath(p));
        if (!parent) return { out: `mkdir: cannot create directory '${a}': No such file or directory` };
        if (FS.getNode(ctx.fs, p)) return { out: `mkdir: cannot create directory '${a}': File exists` };
        FS.setNode(ctx.fs, p, { type:"dir", perm:"drwxr-xr-x", owner:ctx.fs.user, group:ctx.fs.user, children:{} });
      }
    }
    return { out: "" };
  }

  function cmdRm(args, ctx) {
    const r = args.includes("-r") || args.includes("-rf") || args.includes("-fr");
    const f = args.includes("-f") || args.includes("-rf") || args.includes("-fr");
    for (const a of args) {
      if (a.startsWith("-")) continue;
      const p = FS.resolve(ctx.fs, a);
      const node = FS.getNode(ctx.fs, p);
      if (!node) { if (!f) return { out: `rm: cannot remove '${a}': No such file or directory` }; continue; }
      if (node.type === "dir" && !r) return { out: `rm: cannot remove '${a}': Is a directory` };
      FS.removeNode(ctx.fs, p);
    }
    return { out: "" };
  }

  function cmdCpMv(args, ctx, move) {
    const files = args.filter(a => !a.startsWith("-"));
    if (files.length < 2) return { out: `${move?"mv":"cp"}: missing file operand` };
    const src = files[0], dst = files[1];
    const sPath = FS.resolve(ctx.fs, src);
    const sNode = FS.getNode(ctx.fs, sPath);
    if (!sNode) return { out: `${move?"mv":"cp"}: cannot stat '${src}': No such file or directory` };
    let dPath = FS.resolve(ctx.fs, dst);
    const dNode = FS.getNode(ctx.fs, dPath);
    if (dNode && dNode.type === "dir") dPath = FS.normPath(FS.baseName(sPath), dPath);
    FS.setNode(ctx.fs, dPath, JSON.parse(JSON.stringify(sNode)));
    if (move) FS.removeNode(ctx.fs, sPath);
    return { out: "" };
  }

  function cmdTree(args, ctx) {
    const target = args.find(a => !a.startsWith("-")) || ".";
    const node = FS.getNode(ctx.fs, target);
    if (!node) return { out: `tree: ${target}: No such file or directory` };
    const lines = [FS.resolve(ctx.fs, target)];
    let dirs = 0, files = 0;
    function walk(n, prefix) {
      const names = Object.keys(n.children || {}).sort();
      names.forEach((name, idx) => {
        const child = n.children[name];
        const last = idx === names.length - 1;
        lines.push(`${prefix}${last ? "└── " : "├── "}${name}${child.type === "dir" ? "/" : ""}`);
        if (child.type === "dir") { dirs++; walk(child, prefix + (last ? "    " : "│   ")); }
        else files++;
      });
    }
    if (node.type === "dir") walk(node, ""); else files = 1;
    lines.push("", `${dirs} directories, ${files} files`);
    return { out: lines.join("\n") };
  }

  function cmdStat(args, ctx) {
    const t = args.find(a=>!a.startsWith("-"));
    if (!t) return { out: "stat: missing operand" };
    const p = FS.resolve(ctx.fs, t);
    const n = FS.getNode(ctx.fs, p);
    if (!n) return { out: `stat: cannot statx '${t}': No such file or directory` };
    return { out: [
      `  File: ${t}`,
      `  Size: ${fmtSize(n)}\tBlocks: 8\tIO Block: 4096\t${n.type === "dir" ? "directory" : "regular file"}`,
      `Device: 254,3\tInode: ${Math.floor(Math.random()*90000)+10000}\tLinks: ${n.type==='dir'?2:1}`,
      `Access: (${n.type==='dir'?'0755':'0644'}/${fmtPerms(n)})\tUid: ( ${n.owner==='root'?0:1000}/ ${n.owner})\tGid: ( ${n.group==='root'?0:1000}/ ${n.group})`,
      `Access: 2026-11-07 12:00:00.000000000 +0000`,
      `Modify: 2026-11-07 12:00:00.000000000 +0000`,
      `Change: 2026-11-07 12:00:00.000000000 +0000`,
      ` Birth: 2026-11-07 11:59:00.000000000 +0000`,
    ].join("\n") };
  }

  function cmdHeadTail(cmd, args, ctx) {
    let n = 10; const files = [];
    for (let i=0;i<args.length;i++) {
      if (args[i] === "-n" && args[i+1]) { n = parseInt(args[++i],10)||10; }
      else if (/^-\d+$/.test(args[i])) n = parseInt(args[i].slice(1),10)||10;
      else if (!args[i].startsWith("-")) files.push(args[i]);
    }
    if (!files.length) return { out: "" };
    const node = FS.getNode(ctx.fs, files[0]);
    if (!node) return { out: `${cmd}: cannot open '${files[0]}' for reading: No such file or directory` };
    if (node.type === "dir") return { out: `${cmd}: error reading '${files[0]}': Is a directory` };
    const lines = String(node.content||"").split("\n");
    return { out: (cmd === "head" ? lines.slice(0,n) : lines.slice(-n)).join("\n") };
  }

  function cmdWc(args, ctx) {
    const files = args.filter(a=>!a.startsWith("-"));
    if (!files.length) return { out: "0 0 0" };
    return { out: files.map(f=>{
      const node = FS.getNode(ctx.fs, f);
      if (!node) return `wc: ${f}: No such file or directory`;
      const c = String(node.content||"");
      return `${c.split("\n").length} ${c.trim()?c.trim().split(/\s+/).length:0} ${c.length} ${f}`;
    }).join("\n") };
  }

  function cmdGrep(args, ctx) {
    const pat = args.find(a=>!a.startsWith("-"));
    const files = args.filter(a=>!a.startsWith("-") && a !== pat);
    if (!pat || !files.length) return { out: "" };
    const out = [];
    for (const f of files) {
      const node = FS.getNode(ctx.fs, f);
      if (!node) { out.push(`grep: ${f}: No such file or directory`); continue; }
      if (node.type === "dir") { out.push(`grep: ${f}: Is a directory`); continue; }
      for (const line of String(node.content||"").split("\n")) {
        if (line.toLowerCase().includes(pat.toLowerCase())) out.push((files.length>1?f+":":"") + line);
      }
    }
    return { out: out.join("\n") };
  }

  function cmdFind(args, ctx) {
    const start = args[0] && !args[0].startsWith("-") ? args[0] : ".";
    const nameIdx = args.indexOf("-name");
    const pattern = nameIdx !== -1 ? args[nameIdx+1] : null;
    const node = FS.getNode(ctx.fs, start);
    if (!node) return { out: `find: '${start}': No such file or directory` };
    const base = FS.resolve(ctx.fs, start);
    const out = [];
    function walk(p, n) {
      const name = p === base ? start : FS.baseName(p);
      const match = !pattern || minimatch(name, pattern);
      if (match) out.push(p === base ? start : (start === "." ? "." + p.replace(fsCwd(ctx), "") : p));
      if (n.type === "dir") for (const k of Object.keys(n.children).sort()) walk((p==="/"?"":p)+"/"+k, n.children[k]);
    }
    function fsCwd(ctx){ return ctx.fs.cwd; }
    function minimatch(name, pat) { const re = new RegExp("^" + pat.split("*").map(s=>s.replace(/[.+^${}()|[\]\\]/g,"\\$&")).join(".*") + "$"); return re.test(name); }
    walk(base, node);
    return { out: out.join("\n") };
  }
  function cmdUname(args, ctx) {
    if (args.includes("-a")) return { out: `Linux ${ctx.fs.host} 6.6.52-gentoo-dist #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux` };
    if (args.includes("-r")) return { out: "6.6.52-gentoo-dist" };
    if (args.includes("-m")) return { out: "x86_64" };
    return { out: "Linux" };
  }

  function cmdIp(args) {
    if (args[0] === "a" || args[0] === "addr") {
      return { out: [
        "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000",
        "    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00",
        "    inet 127.0.0.1/8 scope host lo",
        "       valid_lft forever preferred_lft forever",
        "2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000",
        "    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff",
        "    inet 192.168.122.101/24 brd 192.168.122.255 scope global dynamic eth0",
        "       valid_lft 3599sec preferred_lft 3599sec",
      ].join("\n") };
    }
    if (args[0] === "r" || args[0] === "route") return { out: "default via 192.168.122.1 dev eth0 proto dhcp src 192.168.122.101 metric 100\n192.168.122.0/24 dev eth0 proto kernel scope link src 192.168.122.101 metric 100" };
    return { out: "Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }" };
  }

  function cmdPing(args) {
    const host = args.find(a=>!a.startsWith("-")) || "127.0.0.1";
    const cIdx = args.indexOf("-c");
    const count = cIdx !== -1 ? Math.min(5, parseInt(args[cIdx+1],10)||4) : 4;
    const lines = [`PING ${host} (${host === "localhost" ? "127.0.0.1" : "1.1.1.1"}) 56(84) bytes of data.`];
    for (let i=1;i<=count;i++) lines.push(`64 bytes from ${host}: icmp_seq=${i} ttl=64 time=${(Math.random()*2+0.2).toFixed(2)} ms`);
    lines.push("", `--- ${host} ping statistics ---`);
    lines.push(`${count} packets transmitted, ${count} received, 0% packet loss, time ${count*1000}ms`);
    return { out: lines.join("\n") };
  }

  function cmdPs(args) {
    const full = args.includes("aux") || args.includes("-ef") || args.includes("ax");
    if (full) {
      return { out: [
        "USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND",
        "root           1  0.0  0.1  16800  9200 ?        Ss   12:00   0:01 /sbin/init",
        "root           2  0.0  0.0      0     0 ?        S    12:00   0:00 [kthreadd]",
        "root         120  0.0  0.1  24000  8000 ?        Ss   12:00   0:00 /usr/sbin/sshd",
        "root         210  0.0  0.2  42000 16000 ?        Ss   12:00   0:00 /usr/bin/NetworkManager",
        "root         340  0.0  0.1  12000  6000 tty1     Ss   12:01   0:00 -bash",
        `${ctx.fs.user.padEnd(8)}     510  0.0  0.0  10000  3400 tty1     R+   12:10   0:00 ps aux`,
      ].join("\n") };
    }
    return { out: "  PID TTY          TIME CMD\n  340 tty1     00:00:00 bash\n  511 tty1     00:00:00 ps" };
  }

  function cmdSystemctl(args, ctx) {
    if (args[0] === "status") {
      const svc = args[1] || "sshd";
      return { out: `● ${svc}.service - ${svc} service\n     Loaded: loaded (/usr/lib/systemd/system/${svc}.service; enabled; preset: enabled)\n     Active: active (running) since Thu 2026-11-07 12:00:02 UTC; 10min ago\n   Main PID: 412 (${svc})\n      Tasks: 1 (limit: 8192)\n     Memory: 3.2M\n        CPU: 12ms\n     CGroup: /system.slice/${svc}.service\n             └─412 /usr/sbin/${svc}` };
    }
    if (args[0] === "list-units" || args[0] === "list") return { out: "UNIT                     LOAD   ACTIVE SUB     DESCRIPTION\nsshd.service             loaded active running OpenSSH Daemon\nNetworkManager.service   loaded active running Network Manager\nmulti-user.target        loaded active active  Multi-User System" };
    return { out: "Unknown operation '" + (args[0]||"") + "'. (simulated systemctl)" };
  }

  function cmdPortage(cmd, args, ctx) {
    if (cmd === "eix" || (cmd === "emerge" && (args.includes("-s") || args.includes("--search")))) {
      const q = args.filter(a=>!a.startsWith("-"))[0] || "portage";
      return { out: `* ${q}\n      Available versions:  3.0.61  3.0.62 ~3.0.63\n      Homepage:            https://wiki.gentoo.org/wiki/Project:Portage\n      Description:         Gentoo package manager` };
    }
    if (cmd === "emerge") {
      const pkg = args.filter(a=>!a.startsWith("-"))[0] || "@world";
      if (args.includes("-pv") || args.includes("-p") || args.includes("--pretend")) {
        return { out: `These are the packages that would be merged, in order:\n\nCalculating dependencies... done!\n[ebuild   R   ] ${pkg === "@world" ? "sys-apps/portage-3.0.61" : pkg}  USE="(ipc) native-extensions rsync-verify -build -doc -gentoo-dev"` };
      }
      return { out: `>>> Emerging (1 of 1) ${pkg}\n>>> Installing (1 of 1) ${pkg}\n>>> Jobs: 1 of 1 complete\n>>> Auto-cleaning packages...\n\n * IMPORTANT: 1 news item needs reading.` };
    }
    if (cmd === "eselect") return { out: "Usage: eselect <module> <action>\nModules: profile, kernel, editor, locale" };
    if (cmd === "emaint") return { out: "emaint: syncing repository 'gentoo'\n>>> Syncing repository 'gentoo' into '/var/db/repos/gentoo'...\n * Sync completed for gentoo" };
    return { out: `${cmd}: simulated` };
  }

  function cmdFastfetch(ctx) {
    const DD = window.DS_DISTROS;
    const wanted = ctx.distro || ctx.fs.distro || "gentoo";
    const d = DD ? DD.get(wanted) : null;
    const logo = d ? d.logo : ["Linux"];
    const info = [
      `${ctx.fs.user}@${ctx.fs.host}`,
      "--------------------------",
      `OS: ${d ? d.pretty : "Linux"} x86_64`,
      `Host: Virtual Machine (KVM, 1 vCPU)`,
      `Kernel: ${d ? d.kernel : "Linux 6.6.52"}`,
      `Uptime: ${Math.max(1, Math.floor((Date.now() - (ctx.bootTime||Date.now()))/60000))} mins`,
      `Packages: ${d ? d.pkgCount : "unknown"}`,
      `Shell: ${d ? d.shell : "bash 5.2.32"}`,
      `DE/WM: ${d ? d.de + " / " + d.wm : "none"}`,
      `Terminal: tty1`,
      `Init: ${d ? d.init : "OpenRC"}`,
      `CPU: Virtual x86_64 CPU (8) @ 2.40GHz`,
      `GPU: 00:02.0 Red Hat, Inc. Virtio GPU`,
      `Memory: 2145MiB / 16000MiB`,
      `Disk (/): 12G / 64G (20%)`,
      `Locale: C.UTF-8`,
      `Theme: Black-Console`,
    ];
    const w = Math.max(...logo.map(l => l.length), 30) + 2;
    const out = [];
    const max = Math.max(logo.length, info.length);
    for (let i=0;i<max;i++) {
      const l = (logo[i]||"").padEnd(w);
      const r = info[i]||"";
      out.push(l + r);
    }
    return { out: out.join("\n") };
  }

  window.DS_SHELL = { runCommand, tokenize, makeEnv };
})();
