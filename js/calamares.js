/* ============================================================
   calamares.js — Live GUI installer (Calamares) simulator
   Realistic installer flow for the live GUI mode (Ctrl+M).
   ============================================================ */
"use strict";

(function () {
  const $ = (id) => document.getElementById(id);
  const qsa = (sel) => Array.from(document.querySelectorAll(sel));

  const STATE = {
    active: false,
    step: 0,
    installing: false,
    installTimer: null,
    installPct: 0,
    logLines: [],
    config: {
      language: "English (US)",
      timezone: "Europe/Moscow",
      keyboard: "us",
      keyboardVariant: "Default",
      hostname: "gentoo-live",
      username: "user",
      autologin: false,
      disk: "/dev/vda (68.7 GB, Virtio Block Device)",
      method: "Erase disk",
      filesystem: "ext4",
      swap: "swap (with hibernate)",
      bootloader: "GRUB (UEFI)",
      distro: "Gentoo Linux (Live GUI)",
    },
  };

  const STEPS = [
    { id: "welcome",   label: "Welcome" },
    { id: "location",  label: "Location" },
    { id: "keyboard",  label: "Keyboard" },
    { id: "partitions",label: "Partitions" },
    { id: "users",     label: "Users" },
    { id: "summary",   label: "Summary" },
    { id: "install",   label: "Install" },
    { id: "finish",    label: "Finish" },
  ];

  const TIMEZONES = [
    "Europe/Moscow", "Europe/London", "Europe/Berlin", "Europe/Kyiv",
    "America/New_York", "America/Los_Angeles", "Asia/Tokyo", "UTC"
  ];

  const KEYBOARDS = [
    { layout: "us", name: "English (US)" },
    { layout: "ru", name: "Russian" },
    { layout: "de", name: "German" },
    { layout: "fr", name: "French" },
    { layout: "uk", name: "Ukrainian" },
  ];

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function now() {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function log(msg) {
    STATE.logLines.push(msg);
    const el = $("calamares-log");
    if (!el) return;
    const line = document.createElement("div");
    line.className = "cal-log-line";
    line.textContent = msg;
    el.appendChild(line);
    el.scrollTop = el.scrollHeight;
  }

  function setStatus(msg) {
    const el = $("calamares-status");
    if (el) el.textContent = msg;
  }

  function renderSidebar() {
    const side = $("calamares-steps");
    if (!side) return;
    side.innerHTML = STEPS.map((s, i) => {
      const cls = ["cal-step"];
      if (i === STATE.step) cls.push("active");
      if (i < STATE.step) cls.push("done");
      return `<div class="${cls.join(" ")}" data-step="${i}">
        <span class="cal-step-bullet">${i < STATE.step ? "✓" : (i + 1)}</span>
        <span class="cal-step-label">${esc(s.label)}</span>
      </div>`;
    }).join("");
  }

  function render() {
    renderSidebar();
    const content = $("calamares-content");
    const back = $("calamares-back");
    const next = $("calamares-next");
    if (!content) return;

    back.disabled = STATE.step === 0 || STATE.installing;
    next.disabled = STATE.installing;
    next.textContent = STATE.step === STEPS.length - 2 ? "Install" : (STATE.step === STEPS.length - 1 ? "Close" : "Next");

    const s = STEPS[STATE.step].id;
    if (s === "welcome") renderWelcome(content);
    else if (s === "location") renderLocation(content);
    else if (s === "keyboard") renderKeyboard(content);
    else if (s === "partitions") renderPartitions(content);
    else if (s === "users") renderUsers(content);
    else if (s === "summary") renderSummary(content);
    else if (s === "install") renderInstall(content);
    else if (s === "finish") renderFinish(content);

    setStatus(`Calamares 3.3.6 — ${STEPS[STATE.step].label}`);
  }

  function renderWelcome(content) {
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">Welcome to the Gentoo Linux Live Installer</h1>
        <p class="cal-lead">This program will install Gentoo Linux on your computer. It is running from a live GUI environment.</p>
        <div class="cal-card">
          <div class="cal-card-row">
            <span class="cal-k">System</span>
            <span class="cal-v">Gentoo Linux (amd64, OpenRC)</span>
          </div>
          <div class="cal-card-row">
            <span class="cal-k">Kernel</span>
            <span class="cal-v">6.6.52-gentoo-dist</span>
          </div>
          <div class="cal-card-row">
            <span class="cal-k">Session</span>
            <span class="cal-v">Live GUI (X11 / Plasma-like)</span>
          </div>
          <div class="cal-card-row">
            <span class="cal-k">Installer</span>
            <span class="cal-v">Calamares 3.3.6</span>
          </div>
        </div>
        <div class="cal-note">
          <p><strong>Tip:</strong> You can return to the console installer at any time with <kbd>Ctrl</kbd>+<kbd>M</kbd>.</p>
          <p class="dim">This is a realistic simulation of the Calamares installer workflow.</p>
        </div>
        <div class="cal-field">
          <label class="cal-label">Language</label>
          <select class="cal-input" id="cal-language">
            <option ${STATE.config.language==="English (US)"?"selected":""}>English (US)</option>
            <option ${STATE.config.language==="Русский"?"selected":""}>Русский</option>
            <option ${STATE.config.language==="Deutsch"?"selected":""}>Deutsch</option>
          </select>
        </div>
      </div>`;
    $("cal-language").onchange = (e) => { STATE.config.language = e.target.value; };
  }

  function renderLocation(content) {
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">Location</h1>
        <p class="cal-lead">Select your region and timezone. This will be used for system locale and clock.</p>
        <div class="cal-split">
          <div class="cal-map">
            <div class="cal-map-label">Region</div>
            <div class="cal-map-box">
              <div class="cal-map-world">
                <div class="cal-map-dot" style="left:58%;top:32%" title="Europe/Moscow"></div>
                <div class="cal-map-dot" style="left:48%;top:34%" title="Europe/London"></div>
                <div class="cal-map-dot" style="left:28%;top:38%" title="America/New_York"></div>
                <div class="cal-map-dot" style="left:76%;top:42%" title="Asia/Tokyo"></div>
              </div>
              <div class="cal-map-caption">World map (simplified)</div>
            </div>
          </div>
          <div class="cal-field">
            <label class="cal-label">Timezone</label>
            <select class="cal-input" id="cal-timezone" size="8">
              ${TIMEZONES.map(tz => `<option value="${esc(tz)}" ${STATE.config.timezone===tz?"selected":""}>${esc(tz)}</option>`).join("")}
            </select>
            <p class="cal-help">Current selection: <span id="cal-tz-current">${esc(STATE.config.timezone)}</span></p>
          </div>
        </div>
      </div>`;
    $("cal-timezone").onchange = (e) => {
      STATE.config.timezone = e.target.value;
      $("cal-tz-current").textContent = e.target.value;
    };
  }

  function renderKeyboard(content) {
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">Keyboard</h1>
        <p class="cal-lead">Choose your keyboard layout. You can type below to test it.</p>
        <div class="cal-field">
          <label class="cal-label">Keyboard model</label>
          <select class="cal-input" id="cal-kbd-model">
            <option selected>Generic 105-key PC</option>
            <option>Generic 104-key PC</option>
          </select>
        </div>
        <div class="cal-field">
          <label class="cal-label">Layout</label>
          <div class="cal-kbd-list" id="cal-kbd-list">
            ${KEYBOARDS.map(k => `
              <button class="cal-kbd-item ${STATE.config.keyboard===k.layout?"selected":""}" data-layout="${k.layout}" data-name="${esc(k.name)}">
                <span class="cal-kbd-code">${esc(k.layout)}</span>
                <span>${esc(k.name)}</span>
              </button>`).join("")}
          </div>
        </div>
        <div class="cal-field">
          <label class="cal-label">Test typing</label>
          <input class="cal-input" id="cal-kbd-test" type="text" placeholder="Type here to test your keyboard..." />
        </div>
      </div>`;
    qsa(".cal-kbd-item").forEach(btn => {
      btn.onclick = () => {
        STATE.config.keyboard = btn.dataset.layout;
        renderKeyboard(content);
      };
    });
  }
  function renderPartitions(content) {
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">Partitions</h1>
        <p class="cal-lead">Select where and how to install the system.</p>
        <div class="cal-field">
          <label class="cal-label">Storage device</label>
          <select class="cal-input" id="cal-disk">
            <option ${STATE.config.disk.includes('/dev/vda')?'selected':''}>/dev/vda (68.7 GB, Virtio Block Device)</option>
            <option ${STATE.config.disk.includes('/dev/sda')?'selected':''}>/dev/sda (128.0 GB, Virtual Disk)</option>
          </select>
        </div>
        <div class="cal-field">
          <label class="cal-label">Partitioning method</label>
          <div class="cal-radio-group">
            ${["Erase disk","Replace a partition","Manual partitioning"].map(m => `
              <label class="cal-radio ${STATE.config.method===m?'selected':''}">
                <input type="radio" name="pmethod" value="${esc(m)}" ${STATE.config.method===m?'checked':''} />
                <span>${esc(m)}</span>
              </label>`).join("")}
          </div>
        </div>
        <div class="cal-split">
          <div class="cal-field">
            <label class="cal-label">File system</label>
            <select class="cal-input" id="cal-fs">
              ${["ext4","btrfs","xfs","f2fs"].map(fs => `<option ${STATE.config.filesystem===fs?'selected':''}>${fs}</option>`).join("")}
            </select>
          </div>
          <div class="cal-field">
            <label class="cal-label">Swap</label>
            <select class="cal-input" id="cal-swap">
              <option ${STATE.config.swap.startsWith('swap (with')?'selected':''}>swap (with hibernate)</option>
              <option ${STATE.config.swap==='swap (no hibernate)'?'selected':''}>swap (no hibernate)</option>
              <option ${STATE.config.swap==='no swap'?'selected':''}>no swap</option>
            </select>
          </div>
        </div>
        <div class="cal-field">
          <label class="cal-label">Boot loader location</label>
          <select class="cal-input" id="cal-bootloader">
            <option ${STATE.config.bootloader.includes('GRUB')?'selected':''}>GRUB (UEFI)</option>
            <option ${STATE.config.bootloader.includes('systemd')?'selected':''}>systemd-boot (UEFI)</option>
          </select>
        </div>
        <div class="cal-disk-preview">
          <div class="cal-disk-bar">
            <div class="cal-disk-part efi" style="width:8%"><span>EFI<br>512M</span></div>
            <div class="cal-disk-part swap" style="width:12%"><span>swap<br>8G</span></div>
            <div class="cal-disk-part root" style="width:80%"><span>root (${esc(STATE.config.filesystem)})<br>rest</span></div>
          </div>
          <p class="cal-help">Preview: GPT, UEFI, 1 disk. Changes will be written when you press Install.</p>
        </div>
      </div>`;
    $("cal-disk").onchange = (e) => STATE.config.disk = e.target.value;
    $("cal-fs").onchange = (e) => { STATE.config.filesystem = e.target.value; renderPartitions(content); };
    $("cal-swap").onchange = (e) => STATE.config.swap = e.target.value;
    $("cal-bootloader").onchange = (e) => STATE.config.bootloader = e.target.value;
    qsa('input[name="pmethod"]').forEach(r => r.onchange = (e) => { STATE.config.method = e.target.value; renderPartitions(content); });
  }

  function renderUsers(content) {
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">Users</h1>
        <p class="cal-lead">Set up your user account and administrator password.</p>
        <div class="cal-field">
          <label class="cal-label">Full name</label>
          <input class="cal-input" id="cal-fullname" type="text" value="${esc(STATE.config.username)}" placeholder="User name" />
        </div>
        <div class="cal-field">
          <label class="cal-label">Username</label>
          <input class="cal-input" id="cal-username" type="text" value="${esc(STATE.config.username)}" placeholder="username" />
        </div>
        <div class="cal-field">
          <label class="cal-label">Hostname</label>
          <input class="cal-input" id="cal-hostname" type="text" value="${esc(STATE.config.hostname)}" placeholder="hostname" />
        </div>
        <div class="cal-split">
          <div class="cal-field">
            <label class="cal-label">User password</label>
            <input class="cal-input" id="cal-pass" type="password" value="password" />
          </div>
          <div class="cal-field">
            <label class="cal-label">Confirm password</label>
            <input class="cal-input" id="cal-pass2" type="password" value="password" />
          </div>
        </div>
        <div class="cal-split">
          <div class="cal-field">
            <label class="cal-label">Administrator password</label>
            <input class="cal-input" id="cal-rootpass" type="password" value="root" />
          </div>
          <div class="cal-field cal-field-check">
            <label class="cal-check"><input type="checkbox" id="cal-autologin" ${STATE.config.autologin?'checked':''}/> <span>Log in automatically</span></label>
            <label class="cal-check"><input type="checkbox" checked disabled /> <span>Use same password for administrator</span></label>
          </div>
        </div>
      </div>`;
    $("cal-username").oninput = (e) => { STATE.config.username = e.target.value || "user"; };
    $("cal-hostname").oninput = (e) => { STATE.config.hostname = e.target.value || "gentoo-live"; };
    $("cal-autologin").onchange = (e) => { STATE.config.autologin = e.target.checked; };
  }

  function renderSummary(content) {
    const rows = [
      ["Language", STATE.config.language],
      ["Timezone", STATE.config.timezone],
      ["Keyboard", STATE.config.keyboard],
      ["Disk", STATE.config.disk],
      ["Method", STATE.config.method],
      ["File system", STATE.config.filesystem],
      ["Swap", STATE.config.swap],
      ["Boot loader", STATE.config.bootloader],
      ["Hostname", STATE.config.hostname],
      ["User", STATE.config.username],
      ["Autologin", STATE.config.autologin ? "yes" : "no"],
    ];
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">Summary</h1>
        <p class="cal-lead">Review your choices before installing. Clicking <strong>Install</strong> will begin the installation.</p>
        <div class="cal-card cal-summary">
          ${rows.map(([k,v]) => `
            <div class="cal-card-row">
              <span class="cal-k">${esc(k)}</span>
              <span class="cal-v">${esc(v)}</span>
            </div>`).join("")}
        </div>
        <div class="cal-note warn">
          <p><strong>Warning:</strong> In a real installer this would erase data on the selected disk. This is a simulation.</p>
        </div>
      </div>`;
  }
  function renderInstall(content) {
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">Install</h1>
        <p class="cal-lead">Installing Gentoo Linux. This may take a while.</p>
        <div class="cal-progress-wrap">
          <div class="cal-progress-label">
            <span id="calamares-step-label">Preparing...</span>
            <span id="calamares-pct">0%</span>
          </div>
          <div class="cal-progress-bar"><div class="cal-progress-fill" id="calamares-fill" style="width:0%"></div></div>
        </div>
        <div class="cal-log-wrap">
          <div class="cal-log-head">
            <span>Installation log</span>
            <span class="dim" id="calamares-log-status">running</span>
          </div>
          <div class="cal-log" id="calamares-log"></div>
        </div>
      </div>`;
    // restore any logs
    const el = $("calamares-log");
    if (el) {
      el.innerHTML = "";
      STATE.logLines.forEach(m => {
        const line = document.createElement("div");
        line.className = "cal-log-line";
        line.textContent = m;
        el.appendChild(line);
      });
      el.scrollTop = el.scrollHeight;
    }
    const fill = $("calamares-fill");
    const pct = $("calamares-pct");
    if (fill) fill.style.width = STATE.installPct + "%";
    if (pct) pct.textContent = Math.floor(STATE.installPct) + "%";
  }

  function renderFinish(content) {
    content.innerHTML = `
      <div class="cal-page">
        <h1 class="cal-title">All done</h1>
        <p class="cal-lead">The installation has finished. You can restart into the installed system.</p>
        <div class="cal-card">
          <div class="cal-card-row"><span class="cal-k">Target</span><span class="cal-v">${esc(STATE.config.distro)}</span></div>
          <div class="cal-card-row"><span class="cal-k">User</span><span class="cal-v">${esc(STATE.config.username)}</span></div>
          <div class="cal-card-row"><span class="cal-k">Hostname</span><span class="cal-v">${esc(STATE.config.hostname)}</span></div>
          <div class="cal-card-row"><span class="cal-k">Bootloader</span><span class="cal-v">${esc(STATE.config.bootloader)}</span></div>
        </div>
        <div class="cal-note">
          <p><strong>Simulation complete.</strong> Press <kbd>Close</kbd> to return to the live desktop, or <kbd>Ctrl</kbd>+<kbd>M</kbd> to switch back to console mode.</p>
        </div>
      </div>`;
  }

  function startInstall() {
    if (STATE.installing) return;
    STATE.installing = true;
    STATE.installPct = 0;
    STATE.logLines = [];
    render();

    const jobs = [
      ["Preparing install", 2],
      ["Partitioning " + STATE.config.disk.split(" ")[0], 6],
      ["Creating EFI system partition (FAT32)", 4],
      ["Creating swap", 3],
      ["Creating root partition (" + STATE.config.filesystem + ")", 5],
      ["Mounting file systems", 2],
      ["Unpacking stage3 base system", 18],
      ["Installing Portage tree snapshot", 10],
      ["Configuring locales (" + STATE.config.language + ")", 4],
      ["Configuring timezone (" + STATE.config.timezone + ")", 2],
      ["Configuring keyboard (" + STATE.config.keyboard + ")", 2],
      ["Creating user " + STATE.config.username, 3],
      ["Setting hostname " + STATE.config.hostname, 1],
      ["Installing kernel (gentoo-kernel-bin)", 14],
      ["Generating initramfs (dracut)", 6],
      ["Installing bootloader (" + STATE.config.bootloader + ")", 8],
      ["Writing fstab", 2],
      ["Enabling services (NetworkManager, sshd)", 4],
      ["Running post-install hooks", 3],
      ["Finalizing installation", 3],
    ];

    let jobIndex = 0;
    let jobProgress = 0;

    log("==> Calamares: installation started");
    log("==> Target device: " + STATE.config.disk);
    log("==> Method: " + STATE.config.method);

    function tick() {
      if (!STATE.installing) return;
      const job = jobs[jobIndex];
      if (!job) {
        finishInstall();
        return;
      }
      const [name, weight] = job;
      if (jobProgress === 0) {
        log(":: " + name + "...");
        const label = $("calamares-step-label");
        if (label) label.textContent = name;
      }
      jobProgress++;

      // add some realistic sub-lines
      if (jobProgress === Math.floor(weight / 2)) {
        const details = {
          "Partitioning": "  mklabel gpt / create ESP / create root",
          "Unpacking stage3 base system": "  extracting /usr, /var, /etc ...",
          "Installing kernel (gentoo-kernel-bin)": "  installing vmlinuz-6.6.52-gentoo-dist",
          "Generating initramfs (dracut)": "  including modules: virtio, nvme, ext4",
          "Installing bootloader (GRUB (UEFI))": "  grub-install --target=x86_64-efi --efi-directory=/boot",
          "Installing bootloader (systemd-boot (UEFI))": "  bootctl install --esp-path=/boot",
        };
        for (const k in details) { if (name.indexOf(k) === 0) log(details[k]); }
      }

      const total = jobs.reduce((a, j) => a + j[1], 0);
      const done = jobs.slice(0, jobIndex).reduce((a, j) => a + j[1], 0) + jobProgress;
      STATE.installPct = Math.min(100, (done / total) * 100);

      const fill = $("calamares-fill");
      const pct = $("calamares-pct");
      if (fill) fill.style.width = STATE.installPct + "%";
      if (pct) pct.textContent = Math.floor(STATE.installPct) + "%";

      if (jobProgress >= weight) {
        log("   OK");
        jobIndex++;
        jobProgress = 0;
      }

      if (STATE.installing) {
        STATE.installTimer = setTimeout(tick, 220);
      }
    }

    STATE.installTimer = setTimeout(tick, 300);
  }

  function finishInstall() {
    STATE.installing = false;
    if (STATE.installTimer) { clearTimeout(STATE.installTimer); STATE.installTimer = null; }
    STATE.installPct = 100;
    log("==> Installation complete.");
    log("==> You can now reboot into the installed system.");
    const fill = $("calamares-fill");
    const pct = $("calamares-pct");
    const label = $("calamares-step-label");
    const status = $("calamares-log-status");
    if (fill) fill.style.width = "100%";
    if (pct) pct.textContent = "100%";
    if (label) label.textContent = "Installation complete";
    if (status) status.textContent = "done";
    setStatus("Calamares 3.3.6 — Installation complete");
    // enable next
    const next = $("calamares-next");
    if (next) next.disabled = false;
  }
  function buildUI() {
    if ($("calamares-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "calamares-overlay";
    overlay.className = "calamares-overlay hidden";
    overlay.innerHTML = `
      <div class="cal-window" role="dialog" aria-label="Calamares Installer">
        <div class="cal-titlebar">
          <div class="cal-titlebar-left">
            <span class="cal-window-icon">⬤</span>
            <span class="cal-window-title">Calamares — System Installer</span>
          </div>
          <div class="cal-titlebar-right">
            <span class="cal-titlebar-meta">live session</span>
            <button class="cal-win-btn" id="calamares-min" title="Minimize / return to console">_</button>
            <button class="cal-win-btn cal-win-close" id="calamares-close" title="Close (Ctrl+M)">×</button>
          </div>
        </div>
        <div class="cal-main">
          <aside class="cal-sidebar">
            <div class="cal-brand">
              <div class="cal-brand-logo">Gentoo</div>
              <div class="cal-brand-sub">Live GUI Installer</div>
            </div>
            <div class="cal-steps" id="calamares-steps"></div>
            <div class="cal-sidebar-foot">
              <div class="dim">Calamares 3.3.6</div>
              <div class="dim">Ctrl+M: console mode</div>
            </div>
          </aside>
          <section class="cal-body">
            <div class="cal-content" id="calamares-content"></div>
            <div class="cal-footer">
              <div class="cal-status" id="calamares-status">Ready</div>
              <div class="cal-nav">
                <button class="cal-btn secondary" id="calamares-back">Back</button>
                <button class="cal-btn primary" id="calamares-next">Next</button>
              </div>
            </div>
          </section>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    $("calamares-close").onclick = close;
    $("calamares-min").onclick = close;
    $("calamares-back").onclick = () => {
      if (STATE.installing || STATE.step === 0) return;
      STATE.step--;
      render();
    };
    $("calamares-next").onclick = () => {
      if (STATE.installing) return;
      const id = STEPS[STATE.step].id;
      if (id === "summary") {
        STATE.step++;
        render();
        startInstall();
        return;
      }
      if (id === "install") {
        if (STATE.installPct < 100) return;
        STATE.step++;
        render();
        return;
      }
      if (id === "finish") {
        close();
        return;
      }
      STATE.step = Math.min(STEPS.length - 1, STATE.step + 1);
      render();
    };

    // click outside window closes? no, keep realistic.
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        // don't close accidentally
      }
    });
  }

  function open() {
    buildUI();
    const overlay = $("calamares-overlay");
    overlay.classList.remove("hidden");
    STATE.active = true;
    render();
    setTimeout(() => {
      // focus next button
      const next = $("calamares-next");
      if (next) next.focus({ preventScroll: true });
    }, 50);
  }

  function close() {
    const overlay = $("calamares-overlay");
    if (!overlay) return;
    overlay.classList.add("hidden");
    STATE.active = false;
    setStatus("Calamares hidden");
    // Return focus to the active context (installer input or desktop terminal)
    setTimeout(() => {
      const installInput = document.getElementById('install-input');
      const installScreen = document.getElementById('screen-install');
      if (installScreen && installScreen.classList.contains('active') && installInput && !installInput.disabled) {
        installInput.focus();
        return;
      }
      const focusedWin = document.querySelector('.app-window.focused .term-in');
      if (focusedWin) { focusedWin.focus(); return; }
      const anyTerm = document.querySelector('.app-window .term-in');
      if (anyTerm) anyTerm.focus();
    }, 50);
  }

  function toggle() {
    if (STATE.active) close(); else open();
  }

  // Global shortcut Ctrl+M
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && (e.key === "m" || e.key === "M" || e.code === "KeyM")) {
      // don't hijack when typing in terminal? Ctrl+M is carriage return in terminals sometimes,
      // but user explicitly asked for this combo. We prevent default to make it reliable.
      e.preventDefault();
      toggle();
    }
    if (e.key === "Escape" && STATE.active && !STATE.installing) {
      // optional: do not close on escape to feel like real app
    }
  });

  window.DS_CALAMARES = { open, close, toggle, getState: () => ({ ...STATE }) };
})();
