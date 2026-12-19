/* ============================================================
   shells.js — Shell profiles (bash/zsh/fish/sh/dash/ksh/csh)
   Each shell has its own prompt, syntax flavor and quirks.
   ============================================================ */
"use strict";
(function () {
  const SHELLS = {
    bash: {
      id: "bash", path: "/bin/bash", ver: "5.2.32(1)-release",
      prompt: (ctx) => `${ctx.fs.user}@${ctx.fs.host}:${shortCwd(ctx.fs.cwd)}${ctx.fs.user === "root" ? "# " : "$ "}`,
      cont: "> ", alias: { ll: "ls -la", la: "ls -A", l: "ls -laF" },
      features: ["history", "tab-completion", "aliases", "job-control", "brace-expansion"]
    },
    sh: {
      id: "sh", path: "/bin/sh", ver: "Dash 0.5.12",
      prompt: (ctx) => `${ctx.fs.user === "root" ? "# " : "$ "}`,
      cont: "> ", alias: {}, features: ["posix", "no-aliases-in-noninteractive"]
    },
    dash: {
      id: "dash", path: "/bin/dash", ver: "0.5.12",
      prompt: (ctx) => `${ctx.fs.user === "root" ? "# " : "$ "}`,
      cont: "> ", alias: {}, features: ["posix", "small", "fast"]
    },
    zsh: {
      id: "zsh", path: "/bin/zsh", ver: "5.9 (zsh-5.9)",
      prompt: (ctx) => `${ctx.fs.user}@${ctx.fs.host} ${shortCwd(ctx.fs.cwd)} %# `,
      cont: "> ", alias: { ll: "ls -la", g: "git", ...{} },
      features: ["oh-my-zsh", "autocd", "spelling-correction", "named-directories"]
    },
    fish: {
      id: "fish", path: "/usr/bin/fish", ver: "3.7.1",
      prompt: (ctx) => `${ctx.fs.user}@${ctx.fs.host} ${shortCwd(ctx.fs.cwd)}> `,
      cont: "> ", alias: {}, features: ["syntax-highlighting", "autosuggestions", "no-posix"]
    },
    ksh: {
      id: "ksh", path: "/bin/ksh", ver: "93u+ 2012-08-01",
      prompt: (ctx) => `${ctx.fs.user}@${ctx.fs.host}:${shortCwd(ctx.fs.cwd)}$ `,
      cont: "> ", alias: { ll: "ls -l" }, features: ["posix", "emacs-vi-modes"]
    },
    csh: {
      id: "csh", path: "/bin/csh", ver: "6.20.00",
      prompt: (ctx) => `${ctx.fs.host}:\ ${shortCwd(ctx.fs.cwd)}\ ${ctx.fs.user === "root" ? "#" : "%"} `,
      cont: "? ", alias: { ll: "ls -l" }, features: ["c-syntax", "history-substitution"]
    },
    tcsh: {
      id: "tcsh", path: "/bin/tcsh", ver: "6.24.07",
      prompt: (ctx) => `${ctx.fs.host}:\ ${shortCwd(ctx.fs.cwd)}\ ${ctx.fs.user === "root" ? "#" : "%"} `,
      cont: "? ", alias: { ll: "ls -l" }, features: ["c-syntax", "completion", "spell-check"]
    }
  };

  function shortCwd(cwd) {
    if (!cwd) return "~";
    if (cwd.startsWith("/root")) return "~" + cwd.slice(5);
    if (cwd.startsWith("/home/lfs")) return "~" + cwd.slice(9);
    if (cwd === "/") return "/";
    return cwd;
  }

  function get(id) { return SHELLS[id] || SHELLS.bash; }
  function switchShell(ctx, id) {
    const s = get(id);
    ctx.shell = s.id;
    return s;
  }
  function prompt(ctx) {
    const s = get(ctx.shell || "bash");
    return s.prompt(ctx);
  }
  function expandAliases(shellId, cmd) {
    const s = get(shellId);
    const first = cmd.trim().split(/\s+/)[0];
    if (s.alias[first]) return cmd.replace(first, s.alias[first]);
    return cmd;
  }
  function list() { return Object.keys(SHELLS); }

  window.DS_SHELLS = { SHELLS, get, switchShell, prompt, expandAliases, list, shortCwd };
})();
