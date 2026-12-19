/* ============================================================
   netutils.js — Network tools: curl, wget, ssh, scp, ss, etc.
   ============================================================ */
"use strict";
(function () {
  const SITES = {
    "https://www.gentoo.org/": "<!DOCTYPE html>\n<html><head><title>Gentoo Linux</title></head>\n<body><h1>Gentoo Linux</h1><p>A Linux distribution built around the portage package manager.</p></body></html>",
    "https://wiki.gentoo.org/": "<!DOCTYPE html>\n<html><head><title>Gentoo Wiki</title></head>\n<body><h1>Gentoo Wiki</h1><p>The community documentation source.</p></body></html>",
    "https://www.linuxfromscratch.org/": "<!DOCTYPE html>\n<html><head><title>Linux From Scratch</title></head>\n<body><h1>Linux From Scratch</h1><p>Build your own Linux system from source.</p></body></html>",
    "https://example.com/": "<!DOCTYPE html>\n<html><head><title>Example Domain</title></head>\n<body><h1>Example Domain</h1><p>This domain is for use in illustrative examples.</p></body></html>",
    "http://example.com/": "<!DOCTYPE html>\n<html><head><title>Example Domain</title></head>\n<body><h1>Example Domain</h1><p>This domain is for use in illustrative examples.</p></body></html>",
  };
  const HEADERS = ["HTTP/1.1 200 OK", "Server: nginx/1.25.3", "Content-Type: text/html; charset=UTF-8", "Content-Length: 512", "Connection: keep-alive", "Date: Thu, 07 Nov 2026 12:10:00 GMT"];

  function urlFor(arg) {
    if (!arg) return "";
    if (arg.startsWith("http://") || arg.startsWith("https://")) return arg;
    return "https://" + arg;
  }

  function handle(cmd, args, ctx) {
    if (cmd === "curl") {
      const a0 = args.find(a => !a.startsWith("-"));
      const url = urlFor(a0);
      if (!url) return "curl: no URL specified\ntry: curl https://example.com";
      const headOnly = args.includes("-I") || args.includes("--head");
      if (headOnly) return HEADERS.join("\n");
      const body = SITES[url] || `<!DOCTYPE html>\n<html><body><h1>${url}</h1><p>(simulated response body)</p></body></html>`;
      return body;
    }
    if (cmd === "wget") {
      const a0 = args.find(a => !a.startsWith("-"));
      const url = urlFor(a0);
      if (!url) return "wget: missing URL";
      const idx = args.indexOf("-O");
      const out = idx !== -1 ? args[idx+1] : url.split("/").pop() || "index.html";
      const body = SITES[url] || `<html><body><h1>${url}</h1></body></html>`;
      if (window.DS_FS && ctx.fs) {
        window.DS_FS.setNode(ctx.fs, window.DS_FS.resolve(ctx.fs, out), {
          type: "file", perm: "-rw-r--r--", owner: ctx.fs.user, group: ctx.fs.user, content: body
        });
      }
      return `--2026-11-07 12:10:00--  ${url}\nResolving host... done.\nConnecting to host... connected.\nHTTP request sent, awaiting response... 200 OK\nLength: ${body.length} [text/html]\nSaving to: '${out}'\n\n${out}  100%[========================>]  ${body.length}  --.-KB/s  in 0s\n\n2026-11-07 12:10:00 (${body.length}/s) - saved [${body.length}/${body.length}]`;
    }
    if (cmd === "ssh") {
      const target = args.find(a => !a.startsWith("-")) || "localhost";
      return `The authenticity of host '${target}' can't be established.\nED25519 key fingerprint is SHA256:7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3.\nAre you sure you want to continue connecting (yes/no)? [simulated: yes]\nWarning: Permanently added '${target}' to the list of known hosts.\nLast login: Thu Nov  7 12:00:01 2026 from 192.168.122.1\n${ctx.fs.user}@${target}:~$ `;
    }
    if (cmd === "scp") {
      return "scp: simulated file copy (no real network in this environment)";
    }
    if (cmd === "ss" || cmd === "netstat") {
      return ["State      Recv-Q Send-Q Local Address:Port  Peer Address:Port",
        "LISTEN     0      128         0.0.0.0:22          0.0.0.0:*",
        "LISTEN     0      128         0.0.0.0:80          0.0.0.0:*",
        "ESTAB      0      0      192.168.122.101:22   192.168.122.1:51342"].join("\n");
    }
    if (cmd === "dig" || cmd === "nslookup") {
      const host = args.find(a => !a.startsWith("-")) || "example.com";
      return `; <<>> DiG 9.18.24 <<>> ${host}\n;; global options: +cmd\n;; Got answer:\n;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 12345\n\n;; ANSWER SECTION:\n${host}.\t\t300\tIN\tA\t93.184.216.34\n\n;; Query time: 12 msec\n;; SERVER: 1.1.1.1#53`;
    }
    if (cmd === "traceroute") {
      const host = args[0] || "example.com";
      return [`traceroute to ${host} (93.184.216.34), 30 hops max, 60 byte packets`,
        " 1  _gateway (192.168.122.1)  0.2 ms  0.1 ms  0.1 ms",
        " 2  10.0.0.1 (10.0.0.1)  1.4 ms  1.2 ms  1.1 ms",
        " 3  93.184.216.34 (93.184.216.34)  12.4 ms  12.1 ms  12.0 ms"].join("\n");
    }
    return null;
  }

  window.DS_NET = { handle, SITES };
})();
