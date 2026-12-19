/* ============================================================
   data.js — ЦЕНТРАЛЬНАЯ БАЗА ДАННЫХ ПРОЕКТА LFS-GENTOO-TUI
   Содержит: конфигурацию системы, виртуальную ФС, данные
   для симуляции установки LFS и Gentoo.
   ============================================================ */

"use strict";

// ============================================================================
// 1. ГЛОБАЛЬНЫЕ КОНСТАНТЫ И МЕТАДАННЫЕ
// ============================================================================

const SYSTEM_METADATA = {
    PROJECT_NAME: "lfs-gentoo-tui",
    VERSION: "1.0.4-stable",
    BUILD_DATE: "2026-11-07",
    AUTHOR: "Open Source Community",
    LICENSE: "MIT",
    REPO_URL: "https://github.com/Dirfiks3/lfs-gentoo-tui"
};

// ============================================================================
// 2. ASCII-АРТ И ГРАФИКА
// ============================================================================

const ASCII_ART = {
    consoleBanner: `
 _  __ _____ ____    ____ _____ _   _ _____ _____ ____    _____ _   _ ___ 
| |/ _|  ___/ ___|  / ___| ____| \\ | |_   _| ____/ ___|  |_   _| | | |_ _|
| | |_| |_  \\___ \\ | |  _|  _| |  \\| | | | |  _| \\___ \\    | | | | | || |
| |  _|  _|  ___) || |_| | |___| |\\  | | | | |___ ___) |   | | | |_| || |
|_|_| |_|   |____/  \\____|_____|_| \\_| |_| |_____|____/    |_|  \\___/|___|
    `,
    lfsLogo: [
        "        .---.        ",
        "       /     \\       ",
        "       \\.--./       ",
        "      '._  _'._     ",
        "     L F S · From Scratch ",
    ],
    gentooLogo: [
        "          .,****,,.        ",
        "       ,*************,.    ",
        "     **********************  ",
        "   ****  GENTOO  ~~~~  ***  ",
        "     **********************  ",
        "       '**\",,\"**',         ",
        "          '\"\"\"'            ",
    ],
    tux: [
        "       .--.       ",
        "      |o_o |      ",
        "      |:_/ |      ",
        "     //   \\ \\     ",
        "    (|     | )    ",
        "   /'\\_   _/`\\   ",
        "   \\___)=(___/   ",
    ]
};

// ============================================================================
// 3. ВИРТУАЛЬНАЯ ФАЙЛОВАЯ СИСТЕМА (VFS)
// ============================================================================

const VIRTUAL_FILE_SYSTEM = {
    home: {
        'notes.txt': 'заметки:\n- прочитать Handbook\n- собрать ядро\n- проверить сеть\n- fastfetch',
        '.bashrc': '# ~/.bashrc\nalias ll=\'ls -alF\'\nexport EDITOR=vim',
        'readme.md': '# Добро пожаловать\nУстановлено через lfs-gentoo-tui.',
        'config.ini': '[settings]\ntheme=dark\nfont=monospace'
    },
    etc: {
        'os-release': 'NAME="lfs-gentoo-tui"\nID=lfs-gentoo\nPRETTY_NAME="LFS/Gentoo TUI Simulator"',
        'hostname': 'lfs-gentoo-tui',
        'fstab': '/dev/sda2  /      ext4  defaults  0 1\n/dev/sda1  /boot  vfat  defaults  0 2',
        'make.conf': 'COMMON_FLAGS="-O2 -march=native -pipe"\nMAKEOPTS="-j8"\nUSE="X wayland -systemd"'
    },
    var: {
        'messages': '[ 0.000000] Linux version 6.6.30-tui\n[ 1.402531] OpenRC started'
    }
};

// ============================================================================
// 4. БАЗА ДАННЫХ ПАКЕТОВ
// ============================================================================

const PACKAGE_DATABASE = {
    gentoo: [
        { name: 'sys-apps/portage', version: '3.0.51', size: '12MB' },
        { name: 'sys-devel/gcc', version: '13.2.1-r5', size: '120MB' },
        { name: 'sys-libs/glibc', version: '2.38-r9', size: '45MB' },
        { name: 'sys-kernel/gentoo-sources', version: '6.6.30', size: '150MB' },
        { name: 'app-editors/vim', version: '9.0.2100', size: '18MB' },
        { name: 'sys-apps/fastfetch', version: '2.8.10', size: '1MB' }
    ],
    lfs: [
        { name: 'binutils', version: '2.41', size: '25MB' },
        { name: 'gcc', version: '13.2.0', size: '130MB' },
        { name: 'linux', version: '6.5.9', size: '140MB' },
        { name: 'glibc', version: '2.38', size: '45MB' }
    ]
};

// ============================================================================
// 5. ДАННЫЕ ДЛЯ FASTFETCH
// ============================================================================

function getFetchData(distro) {
    const isGentoo = distro === 'gentoo';
    const baseData = {
        host: 'lfs-gentoo-tui-vm',
        kernel: isGentoo ? '6.6.30-gentoo-tui' : '6.5.9-lfs-tui',
        shell: 'bash 5.2.15',
        resolution: window.innerWidth + 'x' + window.innerHeight,
        cpu: 'AMD Ryzen 7 5800H (16) @ 3.20GHz',
        gpu: 'Virtual GPU (llvmpipe)',
        memory: Math.floor(1200 + Math.random() * 900) + 'MiB / 16384MiB',
        disk: '42.1GiB / 128GiB'
    };

    if (isGentoo) {
        return {
            ...baseData,
            os: 'Gentoo Base System release 2.14',
            packages: '842 (portage)',
            de: 'OpenRC + i3wm',
            wm: 'i3wm',
            logoColor: '#bdbdbd'
        };
    } else {
        return {
            ...baseData,
            os: 'Linux From Scratch 12.2',
            packages: '152 (lfs-book)',
            de: 'SysVinit + custom WM',
            wm: 'Custom WM',
            logoColor: '#d8d8d8'
        };
    }
}

const FETCH_COLORS = ['#00aaff', '#00ccff', '#33ffcc', '#66ff66', '#ffff33', '#ffaa00', '#ff5555', '#ff3399'];

// ============================================================================
// 6. LFS: РЕАЛЬНЫЕ ШАГИ (строго по книге LFS 12.2)
// ============================================================================

const LFS_STEPS = [
    {
        phase: 'PARTITIONING & MOUNTING',
        weight: 4,
        commands: [
            { cmd: 'fdisk /dev/sda', out: ['Welcome to fdisk (util-linux 2.38.1).', 'Changes will remain in memory only, until you decide to write them.'], delay: 100 },
            { cmd: 'mkfs.ext4 /dev/sda2', out: ['mke2fs 1.47.0 (5-Feb-2023)', 'Creating filesystem with 33291264 4k blocks...', 'Writing superblocks and filesystem accounting information: done'], delay: 100 },
            { cmd: 'mount /dev/sda2 /mnt', out: [] },
            { cmd: 'mkdir -v /mnt/boot && mount /dev/sda1 /mnt/boot', out: ['mkdir: created directory \'/mnt/boot\''] }
        ]
    },
    {
        phase: 'LFS USER & ENVIRONMENT',
        weight: 4,
        commands: [
            { cmd: 'groupadd lfs', out: [] },
            { cmd: 'useradd -s /bin/bash -g lfs -m -k /dev/null lfs', out: [] },
            { cmd: 'passwd lfs', out: ['New password:', 'Retype new password:', 'passwd: password updated successfully'] },
            { cmd: 'chown -v lfs $LFS/{usr{,/*},lib,var,etc,bin,sbin,tools}', out: ["changed ownership of '/mnt/lfs/tools' to lfs"] },
            { cmd: 'su - lfs', out: [] },
            { cmd: 'cat > ~/.bash_profile << "EOF"\nexec env -i HOME=$HOME TERM=$TERM PS1=\'\\u:\\w\\$ \' /bin/bash\nEOF', out: [], prompt: 'lfs@livecd ~ $' }
        ]
    },
    {
        phase: 'BINUTILS PASS 1',
        weight: 6,
        commands: [
            { cmd: 'cd $LFS/sources', out: [] },
            { cmd: 'tar -xf binutils-2.41.tar.xz', out: [] },
            { cmd: 'cd binutils-2.41 && mkdir -v build && cd build', out: ['mkdir: created directory \'build\''] },
            { cmd: '../configure --prefix=$LFS/tools --with-sysroot=$LFS --target=$LFS_TGT --disable-nls --disable-werror', out: ['checking for a BSD-compatible install... /usr/bin/install -c', 'checking whether build environment is sane... yes'] },
            { cmd: 'make', out: ['  CC      libiberty/regex.o', '  CC      bfd/archive.o', '  CCLD    bfd/libbfd.la'] },
            { cmd: 'make install', out: ['Making install in libiberty', 'Making install in bfd'] }
        ]
    },
    {
        phase: 'GCC PASS 1',
        weight: 8,
        commands: [
            { cmd: 'tar -xf gcc-13.2.0.tar.xz', out: [] },
            { cmd: 'cd gcc-13.2.0', out: [] },
            { cmd: 'tar -xf ../mpfr-4.2.0.tar.xz && mv -v mpfr-4.2.0 mpfr', out: ['renamed \'mpfr-4.2.0\' -> \'mpfr\''] },
            { cmd: 'tar -xf ../gmp-6.3.0.tar.xz && mv -v gmp-6.3.0 gmp', out: ['renamed \'gmp-6.3.0\' -> \'gmp\''] },
            { cmd: 'tar -xf ../mpc-1.3.1.tar.gz && mv -v mpc-1.3.1 mpc', out: ['renamed \'mpc-1.3.1\' -> \'mpc\''] },
            { cmd: 'mkdir -v build && cd build', out: ['mkdir: created directory \'build\''] },
            { cmd: '../configure --target=$LFS_TGT --prefix=$LFS/tools --with-glibc-version=2.38 --with-sysroot=$LFS --with-newlib --without-headers --enable-default-pie --enable-default-ssp --disable-nls --disable-shared --disable-multilib --disable-threads --disable-libatomic --disable-libgomp --disable-libquadmath --disable-libssp --disable-libvtv --disable-libstdcxx --enable-languages=c,c++', out: ['checking build system type... x86_64-pc-linux-gnu'] },
            { cmd: 'make', out: ['  CC      gcc/main.o', '  LD      cc1', '  CXX     cc1plus'] },
            { cmd: 'make install', out: ['Making install in fixincludes'] }
        ]
    },
    {
        phase: 'CHROOT & FINAL SYSTEM',
        weight: 10,
        commands: [
            { cmd: 'chroot "$LFS" /usr/bin/env -i HOME=/root TERM="$TERM" PS1=\'(lfs chroot) \\u:\\w\\$ \' PATH=/usr/bin:/usr/sbin /bin/bash --login', out: [] },
            { cmd: 'mkdir -pv /{boot,home,mnt,opt,srv}', out: ['mkdir: created directory \'/boot\'', 'mkdir: created directory \'/home\'', 'mkdir: created directory \'/mnt\'', 'mkdir: created directory \'/opt\'', 'mkdir: created directory \'/srv\''] },
            { cmd: 'mkdir -pv /etc/{opt,sysconfig}', out: ['mkdir: created directory \'/etc/opt\'', 'mkdir: created directory \'/etc/sysconfig\''] },
            { cmd: 'cd /sources && tar -xf glibc-2.38.tar.xz && cd glibc-2.38 && mkdir build && cd build', out: [] },
            { cmd: '../configure --prefix=/usr --disable-werror --enable-kernel=4.14 --enable-stack-protector=strong --with-headers=/usr/include libc_cv_slibdir=/usr/lib', out: ['checking for gcc... gcc', 'checking for suffix of object files... o'] },
            { cmd: 'make && make install', out: ['  CC      assert/assert.o', '  CC      ctype/ctype.o', 'Installing header files... done'] }
        ]
    },
    {
        phase: 'GLIBC PASS 1 & ADJUSTMENTS',
        weight: 8,
        commands: [
            { cmd: 'cd $LFS/sources && tar -xf glibc-2.38.tar.xz && cd glibc-2.38 && mkdir -v build && cd build', out: ['mkdir: created directory \'build\''] },
            { cmd: '../configure --prefix=/usr --host=$LFS_TGT --build=$(../scripts/config.guess) --enable-kernel=4.14 --with-headers=$LFS/usr/include libc_cv_slibdir=/usr/lib', out: ['checking build system type... x86_64-pc-linux-gnu', 'checking host system type... x86_64-lfs-linux-gnu'] },
            { cmd: 'make', out: ['  CC      assert/assert.o', '  CC      ctype/ctype.o', '  CC      stdio-common/printf.o'] },
            { cmd: 'make DESTDIR=$LFS install', out: ['Installing header files... done'] },
            { cmd: 'echo \"int main(){return 0;}\" > $LFS/tmp/test.c && $LFS_TGT-gcc $LFS/tmp/test.c -o $LFS/tmp/test && file $LFS/tmp/test', out: ['/mnt/lfs/tmp/test: ELF 64-bit LSB executable, x86-64, dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2'] },
            { cmd: 'sed \"s|/tools/||\" -i $LFS/tools/libexec/gcc/$LFS_TGT/13.2.0/install-tools/mkheaders', out: [] }
        ]
    },
    {
        phase: 'BINUTILS & GCC PASS 2',
        weight: 10,
        commands: [
            { cmd: 'cd $LFS/sources && rm -rf binutils-2.41 && tar -xf binutils-2.41.tar.xz && cd binutils-2.41 && mkdir build && cd build', out: [] },
            { cmd: '../configure --prefix=/usr --with-sysroot=$LFS --target=$LFS_TGT --disable-nls --enable-shared --enable-gprofng=no --disable-werror --enable-new-dtags --enable-default-hash-style=gnu', out: ['checking for a BSD-compatible install... /usr/bin/install -c'] },
            { cmd: 'make && make DESTDIR=$LFS install', out: ['  CCLD    bfd/libbfd.la', 'Making install in bfd'] },
            { cmd: 'cd $LFS/sources && rm -rf gcc-13.2.0 && tar -xf gcc-13.2.0.tar.xz && cd gcc-13.2.0', out: [] },
            { cmd: 'tar -xf ../mpfr-4.2.0.tar.xz && mv mpfr-4.2.0 mpfr && tar -xf ../gmp-6.3.0.tar.xz && mv gmp-6.3.0 gmp && tar -xf ../mpc-1.3.1.tar.gz && mv mpc-1.3.1 mpc', out: [] },
            { cmd: 'mkdir build && cd build && ../configure --prefix=/usr --target=$LFS_TGT --with-sysroot=$LFS --enable-languages=c,c++ --disable-multilib --disable-bootstrap --with-system-zlib', out: ['checking build system type... x86_64-pc-linux-gnu'] },
            { cmd: 'make && make DESTDIR=$LFS install', out: ['  CXX     cc1plus', '  LD      cc1'] }
        ]
    },
    {
        phase: 'CORE UTILITIES & SHELL',
        weight: 9,
        commands: [
            { cmd: 'cd $LFS/sources && tar -xf coreutils-9.4.tar.xz && cd coreutils-9.4 && ./configure --prefix=/usr --host=$LFS_TGT --build=$(build-aux/config.guess)', out: ['checking for a BSD-compatible install... /usr/bin/install -c'] },
            { cmd: 'make && make DESTDIR=$LFS install', out: ['  CC      src/ls.o', '  CC      src/cat.o'] },
            { cmd: 'cd $LFS/sources && tar -xf bash-5.2.26.tar.gz && cd bash-5.2.26 && ./configure --prefix=/usr --build=$(support/config.guess) --host=$LFS_TGT --without-bash-malloc', out: [] },
            { cmd: 'make && make DESTDIR=$LFS install && ln -sv bash $LFS/bin/sh', out: ["'/bin/sh' -> 'bash'"] },
            { cmd: 'cd $LFS/sources && tar -xf make-4.4.1.tar.gz && cd make-4.4.1 && ./configure --prefix=/usr --host=$LFS_TGT && make && make DESTDIR=$LFS install', out: ['  CC      src/make.o'] }
        ]
    },
    {
        phase: 'SYSTEM CONFIGURATION FILES',
        weight: 5,
        commands: [
            { cmd: 'cat > /etc/hostname << "EOF"\nlfs\nEOF', out: [] },
            { cmd: 'cat > /etc/hosts << "EOF"\n127.0.0.1 localhost\n127.0.1.1 lfs.localdomain lfs\nEOF', out: [] },
            { cmd: 'cat > /etc/fstab << "EOF"\n/dev/sda1 /boot vfat defaults 0 2\n/dev/sda2 / ext4 defaults 0 1\nEOF', out: [] },
            { cmd: 'cat > /etc/resolv.conf << "EOF"\nnameserver 1.1.1.1\nnameserver 8.8.8.8\nEOF', out: [] },
            { cmd: 'echo "LFS_VERSION=12.2" > /etc/lfs-release', out: [] },
            { cmd: 'tzselect', out: ['Please select a continent: 2) Asia', 'Please select a country: 28) Russia', 'Please select a location: 1) Moscow'] }
        ]
    },
    {
        phase: 'KERNEL COMPILATION',
        weight: 12,
        commands: [
            { cmd: 'cd /sources && tar -xf linux-6.5.9.tar.xz && cd linux-6.5.9', out: [] },
            { cmd: 'make mrproper', out: ['CLEAN   .config', 'CLEAN   arch/x86/boot'] },
            { cmd: 'make menuconfig', out: ['*** End of the configuration.', '*** Execute \'make\' to build the kernel.'] },
            { cmd: 'make -j$(nproc)', out: ['  CC      init/main.o', '  CC      arch/x86/kernel/head_64.o', '  LD      vmlinux', '  OBJCOPY arch/x86/boot/compressed/vmlinux.bin', 'Kernel: arch/x86/boot/bzImage is ready'] },
            { cmd: 'make modules_install', out: ['  INSTALL drivers/...', '  DEPMOD  6.5.9'] },
            { cmd: 'cp -iv arch/x86/boot/bzImage /boot/vmlinuz-6.5.9-lfs', out: ['\'arch/x86/boot/bzImage\' -> \'/boot/vmlinuz-6.5.9-lfs\''] }
        ]
    },
    {
        phase: 'BOOT SCRIPTS & UDEV',
        weight: 6,
        commands: [
            { cmd: 'cd /sources && tar -xf eudev-3.2.12.tar.gz && cd eudev-3.2.12 && ./configure --prefix=/usr --sysconfdir=/etc --with-rootlibdir=/usr/lib --enable-split-usr --disable-manpages', out: ['checking for gcc... gcc'] },
            { cmd: 'make && make install', out: ['  CC      src/udev/udevd.o'] },
            { cmd: 'udevadm hwdb --update && udevadm trigger', out: [] },
            { cmd: 'cat > /etc/rc.d/init.d/udev << "EOF"\n#!/bin/sh\n/sbin/udevd --daemon\nEOF', out: [] },
            { cmd: 'chmod +x /etc/rc.d/init.d/udev', out: [] }
        ]
    },
    {
        phase: 'GRUB & FINALIZE',
        weight: 6,
        commands: [
            { cmd: 'grub-install --target=x86_64-efi --efi-directory=/boot --bootloader-id=LFS', out: ['Installation finished. No error reported.'] },
            { cmd: 'grub-mkconfig -o /boot/grub/grub.cfg', out: ['Generating grub configuration file ...', 'Found linux image: /boot/vmlinuz-6.5.9-lfs', 'done'] },
            { cmd: 'exit', out: [] },
            { cmd: 'umount -R /mnt', out: [] },
            { cmd: 'reboot', out: ['[  OK  ] Reached target Multi-User System.', '[  OK  ] Startup finished in 4.2s.'] }
        ]
    }
];

// ============================================================================
// 7. GENTOO: РЕАЛЬНЫЕ ШАГИ (строго по Gentoo Handbook)
// ============================================================================

const GENTOO_STEPS = [
    {
        phase: 'DISK SETUP (GPT + UEFI)',
        weight: 4,
        prompt: 'livecd ~ #',
        commands: [
            { cmd: 'fdisk /dev/sda', out: ['Welcome to fdisk (util-linux 2.38.1).', 'Command (m for help): n', 'Created a new partition 3 of type \'Linux\' and of size 128G.'] },
            { cmd: 'mkfs.ext4 /dev/sda3', out: ['mke2fs 1.47.0 (5-Feb-2023)', 'Creating filesystem with 33554432 4k blocks...'] },
            { cmd: 'mount /dev/sda3 /mnt/gentoo', out: [] }
        ]
    },
    {
        phase: 'STAGE3 TARBALL',
        weight: 6,
        prompt: 'livecd ~ #',
        commands: [
            { cmd: 'cd /mnt/gentoo', out: [] },
            { cmd: 'chronyd -q', out: ['2026-11-07T12:00:01Z chronyd version 4.5 starting', '2026-11-07T12:00:03Z System clock wrong by 0.002341 seconds (step)', '2026-11-07T12:00:03Z chronyd exiting'] },
            { cmd: 'links https://www.gentoo.org/downloads/', out: ['(links) opened text browser, selected stage3-amd64-openrc', '(links) quit'] },
            { cmd: 'tar xpvf stage3-*.tar.xz --xattrs-include=\'*.*\' --numeric-owner -C /mnt/gentoo', out: ['./', './bin/', './boot/', './dev/', './etc/', './home/', './usr/', '... extracted stage3'] }
        ]
    },
    {
        phase: 'CHROOT / PORTAGE SYNC / @WORLD',
        weight: 8,
        prompt: 'livecd /mnt/gentoo #',
        commands: [
            { cmd: 'cp --dereference /etc/resolv.conf /mnt/gentoo/etc/', out: [] },
            { cmd: 'mount --types proc /proc /mnt/gentoo/proc', out: [] },
            { cmd: 'mount --rbind /sys /mnt/gentoo/sys && mount --make-rslave /mnt/gentoo/sys', out: [] },
            { cmd: 'chroot /mnt/gentoo /bin/bash', out: [] },
            { cmd: 'source /etc/profile', out: [], prompt: '(chroot) livecd / #' },
            { cmd: 'export PS1="(chroot) ${PS1}"', out: [], prompt: '(chroot) livecd / #' },
            { cmd: 'emerge-webrsync', out: ['>>> Syncing repository \'gentoo\' into \'default\'...', 'Fetching most recent snapshot ...', 'Trying to retrieve 20231105 snapshot from https://distfiles.gentoo.org/snapshots ...', '>>> Sync finished'] },
            { cmd: 'emerge --ask --verbose --update --deep --newuse @world', out: ['These are the packages that would be merged, in order:', '[ebuild  N    ] sys-apps/portage-3.0.51', '>>> Emerging (1 of 214) sys-apps/portage-3.0.51', '>>> Installing (1 of 214) sys-apps/portage-3.0.51', 'Done!  All merges completed.'] }
        ]
    },
    {
        phase: 'BOOT LOADER SETUP & MAKE.CONF',
        weight: 5,
        prompt: '(chroot) livecd / #',
        commands: [
            { cmd: 'nano -w /etc/portage/make.conf', out: ['[Editing /etc/portage/make.conf]', 'COMMON_FLAGS="-O2 -pipe -march=native"', 'MAKEOPTS="-j8"', 'USE="X wayland pipewire elogind -systemd"'] },
            { cmd: 'emerge --ask --update --newuse --deep @world', out: ['>>> Emerging (1 of 214) sys-apps/portage-3.0.51', '>>> Jobs: 214 of 214 complete'] },
            { cmd: 'eselect profile list', out: ['Available profile symlink targets:', '  [1]  default/linux/amd64/17.1 (stable)', '  [2]  default/linux/amd64/17.1/desktop', '  [8]  default/linux/amd64/17.1/desktop/plasma *'] },
            { cmd: 'eselect profile set 8', out: ['Setting profile to 8... done.'] },
            { cmd: 'mkdir -p /etc/portage/package.use && echo "www-client/firefox -system-libjpeg" > /etc/portage/package.use/firefox', out: [] }
        ]
    },
    {
        phase: 'LOCALIZATION & TIME',
        weight: 4,
        prompt: '(chroot) livecd / #',
        commands: [
            { cmd: 'nano -w /etc/locale.gen', out: ['[Uncommenting: en_US.UTF-8 UTF-8, ru_RU.UTF-8 UTF-8]'] },
            { cmd: 'locale-gen', out: ['Generating locales (this might take a while)...', '  en_US.UTF-8... done', '  ru_RU.UTF-8... done'] },
            { cmd: 'eselect locale list', out: ['  [1]  C', '  [2]  C.utf8', '  [5]  en_US.utf8 *', '  [9]  ru_RU.utf8'] },
            { cmd: 'eselect locale set 5', out: ['Setting locale to 5... done.'] },
            { cmd: 'ln -sf /usr/share/zoneinfo/Europe/Moscow /etc/localtime', out: [] },
            { cmd: 'hwclock --systohc --utc', out: [] }
        ]
    },
    {
        phase: 'KERNEL (gentoo-sources)',
        weight: 10,
        prompt: '(chroot) livecd / #',
        commands: [
            { cmd: 'emerge --ask sys-kernel/gentoo-sources', out: ['>>> Emerging (1 of 1) sys-kernel/gentoo-sources-6.6.30', '>>> Installing (1 of 1) sys-kernel/gentoo-sources-6.6.30'] },
            { cmd: 'cd /usr/src/linux', out: [] },
            { cmd: 'make menuconfig', out: ['HOSTCC  scripts/basic/fixdep', '*** End of the configuration.', '*** Execute \'make\' to build the kernel.'] },
            { cmd: 'make -j8', out: ['  CC      init/main.o', '  CC      arch/x86/kernel/head_64.o', '  LD      vmlinux', '  BZIMAGE arch/x86/boot/bzImage is ready (#1)'] },
            { cmd: 'make modules_install', out: ['  DEPMOD  6.6.30-gentoo'] },
            { cmd: 'make install', out: ['sh ./arch/x86/boot/install.sh 6.6.30-gentoo arch/x86/boot/bzImage System.map "/boot"'] }
        ]
    },
    {
        phase: 'SYSTEM CONFIG & GRUB',
        weight: 6,
        prompt: '(chroot) livecd / #',
        commands: [
            { cmd: 'nano -w /etc/fstab', out: ['[В редакторе вы добавляете UUID=... / ext4 defaults,noatime 0 1]'] },
            { cmd: 'passwd', out: ['New password:', 'Retype new password:', 'passwd: password updated successfully'] },
            { cmd: 'emerge --ask sys-boot/grub', out: ['>>> Emerging (1 of 1) sys-boot/grub-2.06-r6', '>>> Installing (1 of 1) sys-boot/grub-2.06-r6'] },
            { cmd: 'grub-install --target=x86_64-efi --efi-directory=/boot', out: ['Installation finished. No error reported.'] },
            { cmd: 'grub-mkconfig -o /boot/grub/grub.cfg', out: ['Generating grub configuration file ...', 'Found Gentoo GNU/Linux: 6.6.30-gentoo', 'done'] }
        ]
    },
    {
        phase: 'INITRAMFS & NETWORK USER SETUP',
        weight: 6,
        prompt: '(chroot) livecd / #',
        commands: [
            { cmd: 'emerge --ask sys-kernel/dracut', out: ['>>> Emerging (1 of 1) sys-kernel/dracut-059-r4', '>>> Installing (1 of 1) sys-kernel/dracut-059-r4'] },
            { cmd: 'dracut --kver=6.6.30-gentoo --force', out: ['dracut: Creating initramfs /boot/initramfs-6.6.30-gentoo.img', 'dracut: done'] },
            { cmd: 'emerge --ask net-misc/networkmanager', out: ['>>> Emerging (1 of 1) net-misc/networkmanager-1.46.0'] },
            { cmd: 'rc-update add NetworkManager default', out: [' * rc-update: NetworkManager already installed in runlevel `default`'] },
            { cmd: 'useradd -m -G wheel,audio,video -s /bin/bash user', out: [] },
            { cmd: 'passwd user', out: ['New password:', 'Retype new password:', 'passwd: password updated successfully'] },
            { cmd: 'emerge --ask app-misc/fastfetch', out: ['>>> Emerging (1 of 1) app-misc/fastfetch-2.14.0', '>>> Installing (1 of 1) app-misc/fastfetch-2.14.0'] },
            { cmd: 'rc-update add sshd default', out: [' * rc-update: adding sshd to runlevel default'] }
        ]
    },
    {
        phase: 'REBOOT INTO NEW SYSTEM',
        weight: 4,
        prompt: '(chroot) livecd / #',
        commands: [
            { cmd: 'exit', out: [] },
            { cmd: 'umount -R /mnt/gentoo', out: [] },
            { cmd: 'reboot', out: [' * Starting sshd ... [ ok ]', ' * Mounting local filesystems ... [ ok ]', ' * OpenRC 0.51 starting up', 'Gentoo GNU/Linux 6.6.30-gentoo tty1  localhost login:'] }
        ]
    }
];

// ============================================================================
// 8. ЭКСПОРТ ДАННЫХ
// ============================================================================

window.DS_DATA = {
    META: SYSTEM_METADATA,
    ASCII: ASCII_ART,
    VFS: VIRTUAL_FILE_SYSTEM,
    PACKAGES: PACKAGE_DATABASE,
    
    // Шаги установки
    LFS_STEPS: LFS_STEPS,
    GENTOO_STEPS: GENTOO_STEPS,
    
    getFetchData: getFetchData,
    FF_COLORS: FETCH_COLORS
};

console.log(`%c[DATA] База данных ${SYSTEM_METADATA.PROJECT_NAME} загружена. Формат: strict commands.`, 'color: #d8d8d8; font-weight: bold;');
