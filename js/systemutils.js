/* ============================================================
   systemutils.js — System administration commands & services
   ============================================================ */
"use strict";
(function () {
  const SERVICES = {
    sshd: { desc: "OpenSSH Daemon", port: 22, enabled: true, pid: 412 },
    NetworkManager: { desc: "Network Manager", port: 0, enabled: true, pid: 210 },
    cronie: { desc: "Cronie daemon", port: 0, enabled: true, pid: 305 },
    syslogd: { desc: "System logger", port: 0, enabled: true, pid: 120 },
    elogind: { desc: "Login manager (elogind)", port: 0, enabled: true, pid: 240 },
    nginx: { desc: "Nginx web server", port: 80, enabled: false, pid: 0 },
    docker: { desc: "Docker daemon", port: 0, enabled: false, pid: 0 },
    dbus: { desc: "D-Bus message bus", port: 0, enabled: true, pid: 150 },
  };
  const state = {};

  function handle(cmd, args, ctx) {
    if (cmd === "systemctl") {
      const action = args[0];
      const name = (args[1] || "").replace(/\.service$/, "");
      if (action === "status") {
        const s = SERVICES[name] || { desc: name + " service", port: 0, enabled: false, pid: 900 };
        const running = state[name] !== false && (s.enabled || state[name] === true);
        return `● ${name}.service - ${s.desc}\n     Loaded: loaded (/usr/lib/systemd/system/${name}.service; ${s.enabled ? "enabled" : "disabled"}; preset: enabled)\n     Active: ${running ? "active (running)" : "inactive (dead)"} since Thu 2026-11-07 12:00:02 UTC; 10min ago\n   Main PID: ${s.pid || 900} (${name})\n      Tasks: 1 (limit: 8192)\n     Memory: 3.2M\n        CPU: 12ms\n     CGroup: /system.slice/${name}.service\n             └─${s.pid || 900} /usr/sbin/${name}`;
      }
      if (["start","stop","restart","enable","disable"].includes(action)) {
        if (!SERVICES[name]) return `Failed to ${action} ${name}.service: Unit ${name}.service not found.`;
        if (action === "start" || action === "enable" || action === "restart") state[name] = true;
        if (action === "stop" || action === "disable") state[name] = false;
        return "";
      }
      if (action === "list-units" || action === "list") {
        return ["UNIT                     LOAD   ACTIVE SUB     DESCRIPTION",
          "sshd.service             loaded active running OpenSSH Daemon",
          "NetworkManager.service   loaded active running Network Manager",
          "cronie.service           loaded active running Cronie daemon",
          "dbus.service             loaded active running D-Bus message bus",
          "multi-user.target        loaded active active  Multi-User System"].join("\n");
      }
      return `Unknown operation '${action || ""}'. (simulated systemctl)`;
    }
    if (cmd === "rc-service") {
      const name = args[0]; const action = args[1] || "status";
      const s = SERVICES[name];
      if (!s) return ` * service ${name} does not exist`;
      if (action === "status") return ` * status: ${state[name] === false ? "stopped" : "started"}`;
      if (["start","stop","restart"].includes(action)) { state[name] = action !== "stop"; return ` * ${action} ${name} ... [ ok ]`; }
      return `rc-service: unknown action ${action}`;
    }
    if (cmd === "rc-update") {
      return args[2] ? ` * ${args[0]} | *${args[2]}` : "Usage: rc-update add|del SERVICE RUNLEVEL";
    }
    if (cmd === "kill" || cmd === "killall") {
      const t = args[args.length-1];
      return `kill: (${t}) - simulated signal delivery`;
    }
    if (cmd === "jobs") return "[1]+  Running                 sleep 100 &";
    if (cmd === "useradd") {
      const name = args.filter(a=>!a.startsWith("-")).pop();
      if (!name) return "useradd: missing username";
      return `useradd: user '${name}' created (simulated). Home: /home/${name}`;
    }
    if (cmd === "passwd") return "Changing password for user.\nNew password: \nRetype new password: \npasswd: all authentication tokens updated successfully. (simulated)";
    if (cmd === "shutdown" || cmd === "halt" || cmd === "poweroff" || cmd === "reboot") return null; // handled in shell.js
    if (cmd === "uname") return null;
    if (cmd === "file") {
      const f = args.filter(a=>!a.startsWith("-")).pop();
      if (!f) return "file: missing operand";
      const node = window.DS_FS.getNode(ctx.fs, f);
      if (!node) return `file: ${f}: cannot open (No such file or directory)`;
      if (node.type === "dir") return `${f}: directory`;
      if (String(node.content).startsWith("[binary")) return `${f}: ELF 64-bit LSB executable, x86-64`;
      return `${f}: ASCII text`;
    }
    if (cmd === "du") {
      const dirs = ["8.0K\t./bin","12K\t./etc","4.0K\t./home","16K\t./usr","4.0K\t./var","44K\t."];
      return args.includes("-h") ? dirs.join("\n") : dirs.map(l=>l.replace("K\t","\t")).join("\n");
    }
    if (cmd === "sha256sum") {
      const f = args.filter(a=>!a.startsWith("-")).pop();
      return `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  ${f || "-"}`;
    }
    if (cmd === "strings") return "ELF binary strings (simulated):\n/lib64/ld-linux-x86-64.so.2\nlibc.so.6\nGLIBC_2.34";
    if (cmd === "ldd") return `\tlinux-vdso.so.1 (0x00007fff)\n\tlibc.so.6 => /lib64/libc.so.6 (0x00007f00)\n\t/lib64/ld-linux-x86-64.so.2 (0x00007f10)`;
    if (cmd === "modinfo") return `filename:       /lib/modules/6.6.52-gentoo-dist/kernel/drivers/virtio/virtio_net.ko\nlicense:        GPL v2\ndescription:    Virtio network device driver`;
    return null;
  }

  window.DS_SYSTEM = { SERVICES, handle };
})();
