/* ============================================================
   manpages.js — Manual pages for simulated commands
   Compact but authentic man-page formatting.
   ============================================================ */
"use strict";
(function () {
  const PAGES = {
    bash: { name: "bash", section: "1", synopsis: "bash [options] [file]", desc: "GNU Bourne Again SHell — the default Linux shell.",
      body: [
        "  -c string   read and execute commands from string",
        "  -i          force interactive mode",
        "  -l          act as a login shell",
        "  --noprofile do not load ~/.bash_profile",
        "",
        "BUILTINS: cd, echo, export, history, alias, source, test, read, set",
        "PROMPT: PS1 controls the primary prompt string.",
      ]},
    ls: { name: "ls", section: "1", synopsis: "ls [OPTION]... [FILE]...", desc: "List directory contents.",
      body: ["  -a  do not ignore entries starting with '.'", "  -l  use a long listing format",
        "  -h  print human-readable sizes", "  -R  list subdirectories recursively",
        "  -t  sort by modification time, newest first", "  -S  sort by file size"]},
    cd: { name: "cd", section: "1", synopsis: "cd [-L|-P] [dir]", desc: "Change the shell working directory.",
      body: ["  cd /       go to root", "  cd ~       go to home", "  cd -       go to previous directory", "  cd ..      go to parent"]},
    cat: { name: "cat", section: "1", synopsis: "cat [OPTION]... [FILE]...", desc: "Concatenate files and print to standard output.",
      body: ["  -n  number all output lines", "  -b  number nonempty output lines", "  -A  equivalent to -vET"]},
    grep: { name: "grep", section: "1", synopsis: "grep [OPTION]... PATTERN [FILE]...", desc: "Print lines matching a pattern.",
      body: ["  -i  ignore case", "  -r  recursive", "  -n  print line numbers",
        "  -v  invert match", "  -E  extended regular expressions", "  -c  print count of matching lines"]},
    find: { name: "find", section: "1", synopsis: "find [-H] [-L] [path] [expression]", desc: "Search for files in a directory hierarchy.",
      body: ["  -name PATTERN   match filename", "  -type f|d       match file type",
        "  -size +10M      larger than 10 MiB", "  -exec CMD {} +  execute command"]},
    sed: { name: "sed", section: "1", synopsis: "sed [OPTION]... SCRIPT [FILE]...", desc: "Stream editor for filtering and transforming text.",
      body: ["  s/old/new/      substitute", "  -n              quiet mode", "  -i              edit files in place",
        "  p               print pattern space"]},
    awk: { name: "awk", section: "1", synopsis: "awk [-F sep] 'program' file...", desc: "Pattern scanning and processing language.",
      body: ["  {print $1}      print first field", "  -F:             use ':' as field separator",
        "  BEGIN{...}      run before processing", "  END{...}        run after processing"]},
    emerge: { name: "emerge", section: "1", synopsis: "emerge [options] [atom]", desc: "Gentoo's package manager — install, update and remove packages.",
      body: ["  -pv             pretend verbose (dry run)", "  -a              ask before merging",
        "  -uDN @world     update deep, newuse, world set", "  -C atom         unmerge a package",
        "  --search        search package database"]},
    fastfetch: { name: "fastfetch", section: "1", synopsis: "fastfetch [options]", desc: "Fast system information tool (neofetch alternative written in C).",
      body: ["  --logo TYPE     display a specific ASCII logo", "  --color         enable colors",
        "  --clearmemory    clear cached module results", "  --list-modules   list available info modules"]},
    uname: { name: "uname", section: "1", synopsis: "uname [OPTION]...", desc: "Print system information.",
      body: ["  -a  all information", "  -r  kernel release", "  -m  machine hardware name", "  -o  operating system"]},
    ip: { name: "ip", section: "8", synopsis: "ip [OPTIONS] OBJECT { COMMAND | help }", desc: "Show / manipulate routing, network devices and addresses.",
      body: ["  ip a            show addresses", "  ip r            show routing table",
        "  ip link set dev eth0 up", "  ip addr add 192.168.1.10/24 dev eth0"]},
    systemctl: { name: "systemctl", section: "1", synopsis: "systemctl [OPTIONS] COMMAND [NAME]", desc: "Control the systemd system and service manager.",
      body: ["  status NAME     show service status", "  start NAME      start a unit",
        "  enable NAME     enable at boot", "  list-units      list loaded units"]},
    rc_service: { name: "rc-service", section: "8", synopsis: "rc-service SERVICE COMMAND", desc: "OpenRC service management command.",
      body: ["  rc-service sshd start|stop|restart|status", "  rc-update add sshd default"]},
    gcc: { name: "gcc", section: "1", synopsis: "gcc [-o out] file.c [libs]", desc: "GNU C compiler.",
      body: ["  -o FILE         place output in FILE", "  -O2             optimize",
        "  -Wall           enable all warnings", "  -g              produce debugging information"]},
    make: { name: "make", section: "1", synopsis: "make [-jN] [target]", desc: "GNU make — build automation using Makefiles.",
      body: ["  -jN             allow N jobs at once", "  -C DIR          change directory first",
        "  -n              dry run", "  clean           remove build artifacts"]},
    calamares: { name: "calamares", section: "1", synopsis: "calamares", desc: "Distribution-independent system installer (GUI).",
      body: ["  Ctrl+M          toggle from this simulator", "  Runs through Welcome → Location → Keyboard →",
        "  Partitions → Users → Summary → Install → Finish"]},
    tar: { name: "tar", section: "1", synopsis: "tar [OPTION]... [FILE]...", desc: "Manipulate archive files (tarballs).",
      body: ["  -cvf a.tar FILES    create archive", "  -xvf a.tar          extract archive",
        "  -czf a.tar.gz DIR   create gzip archive", "  -xzf a.tar.gz       extract gzip archive"]},
    chmod: { name: "chmod", section: "1", synopsis: "chmod [OPTION] MODE FILE", desc: "Change file mode bits (permissions).",
      body: ["  chmod 755 file      rwxr-xr-x", "  chmod +x script     add execute bit",
        "  chmod -R 644 dir    recursive"],
    }
  };

  function page(name) {
    const key = name.replace("-", "_");
    const p = PAGES[key] || PAGES[name];
    if (!p) return `No manual entry for ${name}\n(More pages are available as this simulator grows.)`;
    const header = `${p.name}(${p.section})`.padEnd(16) + `Linux Manual`.padEnd(28) + `${p.name}(${p.section})`;
    return [
      header,
      "",
      "NAME",
      `    ${p.name} - ${p.desc}`,
      "",
      "SYNOPSIS",
      `    ${p.synopsis}`,
      "",
      "DESCRIPTION",
      `    ${p.desc}`,
      "",
      "OPTIONS",
      ...p.body.map(l => "    " + l),
      "",
      `Manual page ${p.name}(${p.section}) — simulated for lfs-gentoo-tui`,
    ].join("\n");
  }
  function listPages() { return Object.keys(PAGES).sort(); }

  window.DS_MAN = { PAGES, page, listPages };
})();
