/* ============================================================
   completion.js — Smart tab completion for the virtual shell
   Commands, options, files, packages, hostnames, env vars.
   ============================================================ */
"use strict";
(function () {
  const COMMANDS = [
    "help","ls","cd","pwd","cat","echo","printf","touch","mkdir","rmdir","rm","cp","mv","ln",
    "tree","find","grep","egrep","fgrep","sed","awk","cut","sort","uniq","tr","head","tail",
    "wc","stat","file","du","df","dd","tar","gzip","gunzip","xz","unxz","zip","unzip","sha256sum",
    "whoami","id","hostname","uname","date","uptime","env","printenv","export","unset","alias",
    "which","whereis","type","history","clear","reset","exit","logout","fastfetch","neofetch",
    "lscpu","free","lsblk","fdisk","mount","umount","ip","ping","curl","wget","ssh","scp","netstat",
    "ss","ps","top","htop","kill","killall","nice","renice","jobs","fg","bg","dmesg","journalctl",
    "systemctl","rc-service","rc-status","emerge","eix","emaint","eselect","equery","portage",
    "make","cmake","gcc","g++","cc","ld","as","git","vim","nano","vi","ed","man","info","apropos",
    "chmod","chown","chgrp","umask","su","sudo","passwd","useradd","userdel","groupadd","reboot",
    "poweroff","halt","shutdown","calamares","bash","sh","dash","zsh","fish","ksh","csh","tcsh",
    "chsh","exec","source",".", "test","true","false","sleep","seq","yes","xargs","tee","strings",
    "objdump","readelf","strace","ltrace","gdb","valgrind","make","pkg-config","ldconfig"
  ];

  const OPTS = {
    ls: ["-a","-l","-la","-al","-h","-R","-r","-t","-S","-i","-1","--color"],
    cat: ["-n","-b","-A","-E","-T","-v"],
    grep: ["-i","-r","-n","-v","-E","-w","-c","-l","-o","--color=auto"],
    find: ["-name","-type","-size","-mtime","-exec","-maxdepth","-print"],
    tar: ["-xvf","-cvf","-xzf","-czf","-tf"],
    rm: ["-r","-f","-rf","-i","-v"],
    cp: ["-r","-i","-v","-p","-a"],
    mv: ["-i","-v","-f"],
    mkdir: ["-p","-v"],
    chmod: ["-R","-v"],
    ps: ["aux","-ef","-ax","-u"],
    ip: ["a","addr","r","route","link","neigh"],
    systemctl: ["status","start","stop","restart","enable","disable","list-units"],
    emerge: ["-pv","-p","-a","-u","-U","--pretend","--ask","-s","--search","-C"],
    git: ["status","add","commit","push","pull","clone","log","diff","checkout","branch"],
    dd: ["if=","of=","bs=","count=","status=progress"],
    curl: ["-I","-L","-o","-s","-v","-k","--header"],
    wget: ["-q","-O","-c","--no-check-certificate"]
  };

  function completions(input, ctx) {
    const v = String(input || "");
    const parts = v.split(/\s+/);
    const last = parts[parts.length - 1] || "";
    const isFirst = parts.length === 1;

    // command name completion
    if (isFirst && !last.includes("/")) {
      return COMMANDS.filter(c => c.startsWith(last)).sort();
    }

    // option completion
    if (last.startsWith("-")) {
      const base = parts[0];
      return (OPTS[base] || []).filter(o => o.startsWith(last)).sort();
    }

    // environment variable completion
    if (last.startsWith("$")) {
      const env = window.DS_SHELL ? window.DS_SHELL.makeEnv(ctx) : {};
      return Object.keys(env).filter(k => ("$" + k).startsWith(last)).map(k => "$" + k);
    }

    // path completion
    const slashIdx = last.lastIndexOf("/");
    const dirPart = slashIdx >= 0 ? last.slice(0, slashIdx + 1) : "";
    const base = slashIdx >= 0 ? last.slice(slashIdx + 1) : last;
    const dirNode = window.DS_FS.getNode(ctx.fs, dirPart || ctx.fs.cwd);
    if (!dirNode || dirNode.type !== "dir") return [];
    return Object.keys(dirNode.children)
      .filter(n => n.startsWith(base))
      .map(n => dirPart + n + (dirNode.children[n].type === "dir" ? "/" : ""));
  }

  function commonPrefix(items) {
    if (!items.length) return "";
    let p = items[0];
    for (const s of items) {
      while (!s.startsWith(p)) p = p.slice(0, -1);
    }
    return p;
  }

  function complete(input, ctx) {
    const items = completions(input, ctx);
    if (items.length === 0) return { value: input, items: [] };
    if (items.length === 1) {
      const parts = String(input).split(/\s+/);
      parts[parts.length - 1] = items[0];
      return { value: parts.join(" ") + (items[0].endsWith("/") || items[0].endsWith(" ") ? "" : " "), items };
    }
    const cp = commonPrefix(items);
    if (cp.length > (String(input).split(/\s+/).pop() || "").length) {
      const parts = String(input).split(/\s+/);
      parts[parts.length - 1] = cp;
      return { value: parts.join(" "), items };
    }
    return { value: input, items };
  }

  window.DS_COMPLETION = { COMMANDS, OPTS, completions, complete };
})();
