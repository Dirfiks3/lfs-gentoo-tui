/* ============================================================
   textutils.js — Text processing: sed, awk, cut, sort, uniq, tr
   Operates on file contents from DS_FS.
   ============================================================ */
"use strict";
(function () {
  const FS = window.DS_FS;

  function readSource(args, ctx) {
    const f = args.filter(a => !a.startsWith("-")).pop();
    if (!f) return null;
    const node = FS.getNode(ctx.fs, f);
    return node && node.type === "file" ? String(node.content || "") : null;
  }

  function handle(cmd, args, ctx) {
    if (cmd === "sed") {
      const script = (args.find(a => a.startsWith("s/")) || "");
      const m = script.match(/^s\/([^/]*)\/([^/]*)\/(g)?$/);
      const text = readSource(args, ctx);
      if (!m || text === null) return `sed: no script or file\nUsage: sed 's/old/new/[g]' file`;
      const [, from, to, g] = m;
      const re = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), g ? "g" : "");
      return text.replace(re, to);
    }
    if (cmd === "awk") {
      const prog = args.find(a => a.includes("{print")) || "{print $0}";
      const text = readSource(args, ctx);
      if (text === null) return "awk: missing file operand";
      const fieldMatch = prog.match(/\$(\d+)/);
      const field = fieldMatch ? parseInt(fieldMatch[1],10) : 0;
      let fs = /\s+/;
      const fi = args.indexOf("-F");
      if (fi !== -1 && args[fi+1]) fs = new RegExp("[" + args[fi+1] + "]");
      return text.split("\n").map(line => {
        if (!line.trim()) return "";
        const fields = line.trim().split(fs);
        return field === 0 ? line : (fields[field-1] || "");
      }).join("\n");
    }
    if (cmd === "cut") {
      const text = readSource(args, ctx);
      if (text === null) return "cut: missing file operand";
      const dIdx = args.indexOf("-d");
      const fIdx = args.indexOf("-f");
      const delim = dIdx !== -1 ? args[dIdx+1] : "\t";
      const fields = fIdx !== -1 ? args[fIdx+1] : "1";
      const nums = fields.split(",").map(s => s.includes("-") ? s.split("-").map(Number) : [Number(s),Number(s)]);
      return text.split("\n").map(line => {
        const parts = line.split(delim);
        const out = [];
        for (const [a,b] of nums) { for (let i=a;i<=b;i++) if (parts[i-1] !== undefined) out.push(parts[i-1]); }
        return out.join(delim);
      }).join("\n");
    }
    if (cmd === "sort") {
      const text = readSource(args, ctx);
      if (text === null) return "sort: missing file operand";
      const lines = text.split("\n").filter(l => l.length);
      const reverse = args.includes("-r");
      const numeric = args.includes("-n");
      const unique = args.includes("-u");
      lines.sort((a,b) => {
        let r = numeric ? (parseFloat(a)-parseFloat(b)) : a.localeCompare(b);
        return reverse ? -r : r;
      });
      return (unique ? Array.from(new Set(lines)) : lines).join("\n");
    }
    if (cmd === "uniq") {
      const text = readSource(args, ctx);
      if (text === null) return "uniq: missing file operand";
      const lines = text.split("\n");
      const out = [];
      for (let i=0;i<lines.length;i++) if (i===0 || lines[i] !== lines[i-1]) out.push(lines[i]);
      return out.join("\n");
    }
    if (cmd === "tr") {
      const text = readSource(args, ctx);
      if (text === null || args.length < 2) return "tr: usage: tr SET1 SET2 < file";
      const set1 = args[0].replace(/\\n/g,"\n").replace(/\\t/g,"\t");
      const set2 = args[1].replace(/\\n/g,"\n").replace(/\\t/g,"\t");
      return text.split("").map(ch => { const i = set1.indexOf(ch); return i !== -1 ? (set2[i]||set2[set2.length-1]||"") : ch; }).join("");
    }
    if (cmd === "tee") {
      const text = args.join(" ");
      return text;
    }
    if (cmd === "xargs") {
      return "xargs: simulated — would build argument lists from stdin";
    }
    if (cmd === "seq") {
      const nums = args.map(Number).filter(n => !isNaN(n));
      if (nums.length === 1) return Array.from({length:nums[0]},(_,i)=>i+1).join("\n");
      if (nums.length >= 2) { const [s,e] = nums; const step = nums[2] || 1; const out=[]; for(let i=s;i<=e;i+=step) out.push(i); return out.join("\n"); }
      return "seq: missing operand";
    }
    if (cmd === "printf") {
      let fmt = args[0] || "";
      fmt = fmt.replace(/\\n/g,"\n").replace(/\\t/g,"\t").replace(/\\/g,"\\");
      let i = 1;
      fmt = fmt.replace(/%[sdif]/g, () => args[i++] || "");
      return fmt;
    }
    return null;
  }

  window.DS_TEXT = { handle };
})();
