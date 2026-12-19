/* ============================================================
   filesystem.js — Virtual filesystem for the simulator
   Supports paths, dirs, files, basic permissions metadata.
   ============================================================ */
"use strict";

(function () {
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function normPath(path, cwd) {
    if (!path) return cwd || "/";
    let p = String(path);
    if (p.startsWith("~")) p = (cwd && cwd.startsWith("/home/") ? "/home/" + (window.DS_STATE?.user || "user") : "/root") + p.slice(1);
    if (!p.startsWith("/")) p = (cwd || "/") + "/" + p;
    const parts = [];
    for (const part of p.split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") parts.pop();
      else parts.push(part);
    }
    return "/" + parts.join("/");
  }

  function parentPath(path) {
    const p = normPath(path, "/");
    if (p === "/") return "/";
    const parts = p.split("/").filter(Boolean);
    parts.pop();
    return "/" + parts.join("/") || "/";
  }

  function baseName(path) {
    const p = normPath(path, "/");
    if (p === "/") return "/";
    const parts = p.split("/").filter(Boolean);
    return parts[parts.length - 1] || "/";
  }

  function makeFS(distro) {
    const isGentoo = distro === "gentoo";
    const user = isGentoo ? "root" : "lfs";
    const home = isGentoo ? "/root" : "/home/lfs";
    const tree = {
      type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
        bin: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          bash: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
          sh: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
          ls: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
          cat: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
          echo: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
        }},
        boot: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          grub: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
            "grub.cfg": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: isGentoo
              ? "set timeout=5\nmenuentry 'Gentoo Linux' {\n  linux /vmlinuz-6.6.52-gentoo-dist root=/dev/vda3 ro\n  initrd /initramfs-6.6.52-gentoo-dist.img\n}"
              : "set timeout=5\nmenuentry 'Linux From Scratch' {\n  linux /vmlinuz-6.6.52-lfs root=/dev/sda2 ro\n}" }
          }},
          ...(isGentoo ? { "vmlinuz-6.6.52-gentoo-dist": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "[kernel image]" } }
                      : { "vmlinuz-6.6.52-lfs": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "[kernel image]" } })
        }},
        dev: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          null: { type: "file", perm: "crw-rw-rw-", owner: "root", group: "root", content: "" },
          zero: { type: "file", perm: "crw-rw-rw-", owner: "root", group: "root", content: "" },
          sda: { type: "file", perm: "brw-rw----", owner: "root", group: "disk", content: "[block device]" },
          vda: { type: "file", perm: "brw-rw----", owner: "root", group: "disk", content: "[block device]" },
        }},
        etc: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          hostname: { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: isGentoo ? "gentoo\n" : "lfs\n" },
          hosts: { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "127.0.0.1\tlocalhost\n::1\t\tlocalhost\n127.0.1.1\t" + (isGentoo ? "gentoo.localdomain gentoo\n" : "lfs.localdomain lfs\n") },
          "os-release": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: isGentoo
            ? 'NAME="Gentoo"\nID=gentoo\nPRETTY_NAME="Gentoo Linux"\nANSI_COLOR="1;32"\nHOME_URL="https://www.gentoo.org/"\nSUPPORT_URL="https://www.gentoo.org/support/"\nBUG_REPORT_URL="https://bugs.gentoo.org/"\n'
            : 'NAME="Linux From Scratch"\nID=lfs\nPRETTY_NAME="Linux From Scratch 12.2"\nVERSION_ID="12.2"\n' },
          passwd: { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: `root:x:0:0:root:/root:/bin/bash\n${isGentoo?"portage:x:250:250:portage:/var/tmp/portage:/bin/false\n":"lfs:x:1000:1000:LFS User:/home/lfs:/bin/bash\n"}` },
          group: { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "root:x:0:\nwheel:x:10:root\nusers:x:100:\n" },
          fstab: { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: isGentoo
            ? "# <fs>          <mountpoint>  <type>  <opts>          <dump/pass>\n/dev/vda1       /boot/efi     vfat    umask=0077      0 2\n/dev/vda2       none          swap    sw              0 0\n/dev/vda3       /             ext4    defaults,noatime 0 1\n"
            : "# <fs>      <mountpoint> <type> <opts>         <dump/pass>\n/dev/sda1   /boot        vfat   defaults       0 2\n/dev/sda2   /            ext4   defaults       0 1\n" },
          "resolv.conf": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "nameserver 1.1.1.1\nnameserver 8.8.8.8\n" },
          profile: { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\nexport PS1='\\u@\\h \\w $ '\n" },
          ...(isGentoo ? {
            "portage": { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
              "make.conf": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: 'COMMON_FLAGS="-O2 -pipe -march=native"\nCFLAGS="${COMMON_FLAGS}"\nCXXFLAGS="${COMMON_FLAGS}"\nMAKEOPTS="-j8"\nUSE="X wayland pipewire elogind -systemd dist-kernel"\nACCEPT_LICENSE="*"\n' },
              "package.use": { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {} },
            }}
          } : {})
        }},
        home: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          ...(isGentoo ? {} : { lfs: { type: "dir", perm: "drwxr-x---", owner: "lfs", group: "lfs", children: {
            ".bashrc": { type: "file", perm: "-rw-r--r--", owner: "lfs", group: "lfs", content: "alias ll='ls -alF'\nalias la='ls -A'\nexport PS1='\\u@\\h \\w $ '\n" },
            ".bash_profile": { type: "file", perm: "-rw-r--r--", owner: "lfs", group: "lfs", content: "if [ -f ~/.bashrc ]; then . ~/.bashrc; fi\n" },
            "notes.txt": { type: "file", perm: "-rw-r--r--", owner: "lfs", group: "lfs", content: "LFS build notes:\n- toolchain done\n- kernel configured\n- bootloader installed\n" },
            "hello.c": { type: "file", perm: "-rw-r--r--", owner: "lfs", group: "lfs", content: '#include <stdio.h>\nint main(void){ puts("Hello from LFS"); return 0; }\n' },
          }}})
        }},
        root: { type: "dir", perm: "drwx------", owner: "root", group: "root", children: {
          ".bashrc": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "alias ll='ls -alF'\nalias grep='grep --color=auto'\n" },
          ".profile": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "export PATH=/usr/sbin:/usr/bin:/sbin:/bin\n" },
          "install.log": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "[ok] base system installed\n[ok] kernel installed\n[ok] bootloader configured\n" },
        }},
        mnt: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          gentoo: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {} }
        }},
        proc: { type: "dir", perm: "dr-xr-xr-x", owner: "root", group: "root", children: {
          "cpuinfo": { type: "file", perm: "-r--r--r--", owner: "root", group: "root", content: "processor\t: 0\nvendor_id\t: GenuineIntel\nmodel name\t: Virtual CPU\ncpu cores\t: 4\nflags\t\t: fpu vme de pse tsc msr pae mce cx8 apic sep mtrr pge mca cmov\n" },
          "meminfo": { type: "file", perm: "-r--r--r--", owner: "root", group: "root", content: "MemTotal:       16384000 kB\nMemFree:         8240000 kB\nMemAvailable:   12000000 kB\nBuffers:          512000 kB\nCached:          4096000 kB\nSwapTotal:       8388608 kB\nSwapFree:        8388608 kB\n" },
          "version": { type: "file", perm: "-r--r--r--", owner: "root", group: "root", content: "Linux version 6.6.52-gentoo-dist (root@livecd) (gcc (Gentoo 13.2.1_p20240210 p14) 13.2.1) #1 SMP PREEMPT_DYNAMIC\n" },
          "mounts": { type: "file", perm: "-r--r--r--", owner: "root", group: "root", content: "/dev/vda3 / ext4 rw,noatime 0 0\nproc /proc proc rw,nosuid,nodev,noexec 0 0\nsysfs /sys sysfs rw,nosuid,nodev,noexec 0 0\ntmpfs /run tmpfs rw,nosuid,nodev 0 0\n" },
        }},
        tmp: { type: "dir", perm: "drwxrwxrwt", owner: "root", group: "root", children: {} },
        usr: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          bin: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
            vim: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
            nano: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
            fastfetch: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
            neofetch: { type: "file", perm: "-rwxr-xr-x", owner: "root", group: "root", content: "[binary]" },
          }},
          lib: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {} },
          share: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {} },
          src: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
            linux: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: { "Makefile": { type:"file", perm:"-rw-r--r--", owner:"root", group:"root", content:"# Linux kernel Makefile\nVERSION = 6\nPATCHLEVEL = 6\nSUBLEVEL = 52\n" } } }
          }},
        }},
        var: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
          log: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: {
            "emerge.log": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "1700000000: >>> emerge (1 of 1) sys-apps/portage-3.0.61 to /\n1700000123: ::: completed emerge (1 of 1) sys-apps/portage-3.0.61 to /\n" },
            "messages": { type: "file", perm: "-rw-r--r--", owner: "root", group: "root", content: "Nov  7 12:00:01 " + (isGentoo?"gentoo":"lfs") + " kernel: Linux version 6.6.52\nNov  7 12:00:05 " + (isGentoo?"gentoo":"lfs") + " rc-service: sshd started\n" }
          }},
          tmp: { type: "dir", perm: "drwxrwxrwt", owner: "root", group: "root", children: {} },
          db: { type: "dir", perm: "drwxr-xr-x", owner: "root", group: "root", children: { pkg: { type:"dir", perm:"drwxr-xr-x", owner:"root", group:"root", children:{} } } }
        }},
      }
    };
    return { tree, cwd: home, user, host: isGentoo ? "gentoo" : "lfs", distro: isGentoo ? "gentoo" : "lfs" };
  }

  function getNode(fs, path) {
    const p = normPath(path, fs.cwd);
    if (p === "/") return fs.tree;
    const parts = p.split("/").filter(Boolean);
    let node = fs.tree;
    for (const part of parts) {
      if (!node || node.type !== "dir" || !node.children || !node.children[part]) return null;
      node = node.children[part];
    }
    return node;
  }

  function setNode(fs, path, node) {
    const p = normPath(path, fs.cwd);
    const parent = getNode(fs, parentPath(p));
    if (!parent || parent.type !== "dir") return false;
    parent.children[baseName(p)] = node;
    return true;
  }

  function removeNode(fs, path) {
    const p = normPath(path, fs.cwd);
    if (p === "/") return false;
    const parent = getNode(fs, parentPath(p));
    if (!parent || parent.type !== "dir") return false;
    delete parent.children[baseName(p)];
    return true;
  }

  function listDir(fs, path) {
    const node = getNode(fs, path);
    if (!node) return { error: "No such file or directory" };
    if (node.type !== "dir") return { error: "Not a directory" };
    return { entries: Object.keys(node.children).sort().map(name => ({ name, node: node.children[name] })) };
  }

  function resolve(fs, path) { return normPath(path, fs.cwd); }

  window.DS_FS = { makeFS, normPath, parentPath, baseName, getNode, setNode, removeNode, listDir, resolve };
})();
