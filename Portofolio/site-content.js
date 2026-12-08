import { getLanguage, translateText } from "./language.js";

export const DEFAULT_SITE_CONTENT = {
    name: "Rio Januardi Putra",
    eyebrow: "NETWORK ENGINEER / TERBUKA UNTUK PELUANG",
    role: "Network Engineer · Network & Data Center Infrastructure",
    metaDescription: "Portofolio Rio Januardi Putra, Network Engineer di bidang jaringan dan infrastruktur data center. Terbuka untuk peluang profesional, layanan IT, pelatihan, dan bimbingan teknis.",
    heroDescription: "Saya menangani implementasi dan dukungan infrastruktur jaringan serta data center. Pengalaman saya juga mencakup network access control (NAC), dukungan operasi keamanan, dan pelatihan teknis.",
    heroFocus: ["Networking", "Data Center", "Network Security & SecOps"],
    visualCaption: "NETWORKING • DATA CENTER • SECURITY",
    visualNoteTitle: "Terbuka untuk peluang",
    visualNoteText: "Karier dan kolaborasi di bidang infrastruktur IT",
    heroContactLabel: "Diskusikan kebutuhan",
    heroExperienceLabel: "Lihat pengalaman",
    heroExperienceStatLabel: "pengalaman & proyek",
    heroCertificationStatLabel: "sertifikasi & pelatihan",
    heroProviderStatLabel: "penyedia sertifikasi",
    scrollCue: "Kenali perjalanan profesional",
    portraitUrl: "img/PP-remove.png",
    profileVideoUrl: "",
    logoAnimationUrl: "img/Animasi.mp4",
    resumeUrl: "",
    aboutEyebrow: "01 / PROFIL",
    aboutTitle: "Menghubungkan kebutuhan operasional dengan langkah teknis yang jelas.",
    aboutParagraphs: [
        "Saya bekerja di bidang jaringan dan infrastruktur data center, dengan pengalaman pada implementasi, pemeliharaan, migrasi, network access control (NAC), serta dukungan operasi keamanan. Saya terbiasa berkolaborasi dengan tim teknis dan mendukung pekerjaan yang memerlukan koordinasi serta dokumentasi.",
        "Saya juga memiliki pengalaman sebagai trainer networking. Saya terbuka untuk peluang profesional, layanan teknis, pelatihan, dan bimbingan yang sesuai dengan kompetensi serta ruang lingkup yang disepakati."
    ],
    aboutLinkLabel: "Terhubung di LinkedIn",
    aboutLinkUrl: "https://www.linkedin.com/in/rio-januardi-putra-363392308/",
    navAbout: "Tentang",
    navSkills: "Keahlian",
    navExperience: "Pengalaman",
    navCertifications: "Sertifikasi",
    navServices: "Layanan",
    navPartnership: "Kemitraan",
    navContact: "Kontak",
    skillsEyebrow: "03 / KEAHLIAN",
    skillsTitle: "Kapabilitas yang didukung pengalaman dan sertifikasi.",
    skillsDescription: "Area berikut dirangkum dari riwayat pengalaman dan sertifikasi; ini bukan penilaian tingkat kompetensi.",
    skillsNote: "Setiap area menghubungkan pengalaman dan sertifikasi relevan yang tercantum di portofolio.",
    skillsDisclaimer: "Jumlah bukti bukan skor kompetensi; rincian pekerjaan dan sertifikat menjadi acuan utama.",
    experienceEyebrow: "02 / PENGALAMAN & PROYEK",
    experienceTitle: "Kontribusi di beragam lingkungan kerja.",
    experienceDescription: "Jelajahi pengalaman berdasarkan bidang untuk meninjau peran, periode, dan lingkup kontribusi yang tercatat.",
    certificationEyebrow: "04 / SERTIFIKASI",
    certificationTitle: "Sertifikasi dan pelatihan teknis",
    certificationDescription: "Pilih penyedia untuk melihat sertifikasi dan pelatihan yang tercantum di portofolio.",
    certificationNote: "Untuk detail masa berlaku atau verifikasi sertifikat, silakan hubungi saya secara langsung.",
    partnershipEyebrow: "06 / KEMITRAAN",
    partnershipTitle: "Kolaborasi yang memberi nilai bagi kedua pihak.",
    partnershipDescription: "Lihat profil mitra yang telah disetujui untuk ditampilkan. Peluang kolaborasi baru dibahas berdasarkan kebutuhan, peran, dan manfaat yang disepakati bersama.",
    contactEyebrow: "07 / HUBUNGI SAYA",
    contactTitle: "Mari bicarakan peluang berikutnya.",
    contactDescription: "Untuk peluang profesional, konsultasi jaringan dan infrastruktur, pelatihan, atau kolaborasi, kirim ringkasan konteks melalui WhatsApp atau email. Hindari menyertakan kredensial maupun data sensitif.",
    contactButtonLabel: "Hubungi melalui WhatsApp",
    contactSocialTitle: "Temukan saya di",
    footerTagline: "Jaringan andal dimulai dari kolaborasi yang tepat.",
    footerBackToTop: "Kembali ke atas",
    whatsappUrl: "https://wa.me/6282172739372?text=Halo%20Rio%2C%20saya%20ingin%20berdiskusi%20tentang%20peluang%20kerja%20atau%20kebutuhan%20layanan%20IT.",
    socialLinks: [
        { name: "LinkedIn", url: "https://www.linkedin.com/in/rio-januardi-putra-363392308/" },
        { name: "Instagram", url: "https://www.instagram.com/riojanuardiputra/" },
        { name: "Telegram", url: "https://t.me/Riojanuardi" },
        { name: "Website", url: "https://riojanuardiputra.blogspot.com/" }
    ]
};

export const PORTFOLIO_EMAIL = "riojanuardiputra@gmail.com";

export function ensurePortfolioEmailContact(links = []) {
    const emailUrl = `mailto:${PORTFOLIO_EMAIL}`;
    const existing = Array.isArray(links) ? links : [];
    if (existing.some((link) => String(link?.url ?? "").trim().toLowerCase() === emailUrl)) {
        return existing;
    }
    return [...existing, { name: PORTFOLIO_EMAIL, url: emailUrl }];
}

export function localizeWhatsAppUrl(value = "", language = getLanguage(), message = null) {
    try {
        const url = new URL(value);
        const currentMessage = url.searchParams.get("text");
        const defaultMessages = {
            id: "Halo Rio, saya ingin berdiskusi tentang peluang kerja atau kebutuhan layanan IT.",
            en: "Hi Rio, I would like to discuss career opportunities or IT service needs."
        };
        if (message) {
            url.searchParams.set("text", message);
        } else if (currentMessage === defaultMessages.id || currentMessage === defaultMessages.en) {
            url.searchParams.set("text", defaultMessages[language]);
        }
        return url.href;
    } catch {
        return value;
    }
}

const experiencePhraseTranslations = [
    ["responsible for managing, maintaining, and optimizing network infrastructure as well as supporting various it projects and operations.", "Bertanggung jawab mengelola, memelihara, dan mengoptimalkan infrastruktur jaringan, serta mendukung berbagai proyek dan kegiatan operasional IT."],
    ["perform installation, configuration, and maintenance of network devices including routers, switches, and firewalls", "Melakukan instalasi, konfigurasi, dan pemeliharaan perangkat jaringan, termasuk router, switch, dan firewall."],
    ["troubleshoot network issues across multilayer environments (layer 1–layer 7)", "Menangani gangguan jaringan pada berbagai lapisan (Layer 1–Layer 7)."],
    ["design and document network topology for project implementations", "Merancang dan mendokumentasikan topologi jaringan untuk pelaksanaan proyek."],
    ["support deployment and implementation of network infrastructure for enterprise clients", "Mendukung penerapan infrastruktur jaringan untuk klien perusahaan."],
    ["monitor network performance and ensure high availability and reliability", "Memantau kinerja jaringan serta menjaga ketersediaan dan keandalannya."],
    ["responsible for installation and management of network infrastructure in an enterprise transportation environment.", "Bertanggung jawab atas instalasi dan pengelolaan infrastruktur jaringan di lingkungan transportasi."],
    ["install and configure network devices such as routers, switches, and access points", "Menginstal dan mengonfigurasi perangkat jaringan seperti router, switch, dan access point."],
    ["perform network troubleshooting and ensure stable connectivity across operational areas", "Menangani gangguan jaringan dan menjaga konektivitas di area operasional."],
    ["support network infrastructure management to maintain performance and uptime", "Mendukung pengelolaan infrastruktur jaringan untuk menjaga kinerja dan ketersediaan layanan."],
    ["assist in documentation and reporting of network configurations and issues", "Membantu menyusun dokumentasi dan laporan konfigurasi maupun gangguan jaringan."],
    ["handled network installation and management in a hospitality environment with a focus on service reliability.", "Menangani instalasi dan pengelolaan jaringan di lingkungan perhotelan dengan fokus pada keandalan layanan."],
    ["install and configure network infrastructure to support hotel operations", "Menginstal dan mengonfigurasi infrastruktur jaringan untuk mendukung operasional hotel."],
    ["ensure stable internet connectivity for guests and internal systems", "Menjaga konektivitas internet bagi tamu dan sistem internal."],
    ["perform maintenance and troubleshooting of network devices", "Melakukan pemeliharaan perangkat jaringan dan menangani gangguan."],
    ["support optimization of network performance in high-usage environments", "Mendukung optimalisasi kinerja jaringan di lingkungan dengan penggunaan tinggi."],
    ["provided maintenance and support for network infrastructure in a commercial environment.", "Memberikan dukungan dan pemeliharaan infrastruktur jaringan di lingkungan komersial."],
    ["perform routine maintenance on network devices", "Melakukan pemeliharaan rutin perangkat jaringan."],
    ["troubleshoot connectivity issues and ensure network stability", "Menangani gangguan konektivitas dan menjaga kestabilan jaringan."],
    ["support operational needs related to network infrastructure", "Mendukung kebutuhan operasional terkait infrastruktur jaringan."],
    ["assist in ensuring minimal downtime during operational hours", "Membantu meminimalkan waktu henti selama jam operasional."],
    ["delivered training sessions in programming and networking, focusing on both theoretical and hands-on learning.", "Menyampaikan pelatihan pemrograman dan jaringan dengan pendekatan teori serta praktik."],
    ["it trainer (programming & networking)", "Fokus pelatihan: pemrograman dan jaringan."],
    ["served as a trainer for mikrotik certified network associate", "Menyampaikan pelatihan MikroTik Certified Network Associate."],
    ["technical trainer / lab support (aruba acsp)", "Mendukung pelatihan dan laboratorium Aruba ACSP."],
    ["conduct training classes for it programming and networking", "Mengajar kelas pemrograman IT dan jaringan."],
    ["guide participants through practical lab sessions and exercises", "Mendampingi peserta dalam sesi laboratorium dan latihan praktik."],
    ["explain technical concepts in a clear and structured manner", "Menjelaskan konsep teknis secara jelas dan terstruktur."],
    ["provide troubleshooting assistance during lab activities", "Membantu peserta menangani kendala selama kegiatan laboratorium."],
    ["support skill development of participants in real-world scenarios", "Mendukung pengembangan keterampilan peserta melalui skenario praktik."],
    ["involved in installation, migration, and maintenance of it infrastructure within a government data center environment.", "Terlibat dalam instalasi, migrasi, dan pemeliharaan infrastruktur IT di lingkungan data center pemerintahan."],
    ["perform installation and migration of network and server infrastructure in data center (bsre bssn)", "Melakukan instalasi dan migrasi infrastruktur jaringan serta server di data center (BSrE BSSN)."],
    ["ensure system and network availability during migration and maintenance activities", "Menjaga ketersediaan sistem dan jaringan selama kegiatan migrasi dan pemeliharaan."],
    ["conduct monitoring and basic troubleshooting of data center infrastructure", "Memantau infrastruktur data center dan menangani gangguan dasar."],
    ["support ongoing maintenance to ensure optimal performance and reliability of systems", "Mendukung pemeliharaan berkala untuk menjaga kinerja dan keandalan sistem."],
    ["follow security and operational standards required in a government environment", "Mengikuti standar keamanan dan operasional yang berlaku di lingkungan pemerintahan."],
    ["supported training delivery and lab activities for aruba acsp certification program.", "Mendukung penyampaian pelatihan dan kegiatan laboratorium untuk program sertifikasi Aruba ACSP."],
    ["assist in delivering training sessions and guiding participants during lab exercises", "Membantu menyampaikan pelatihan dan mendampingi peserta saat latihan laboratorium."],
    ["ensure lab environment and server systems run properly during sessions", "Memastikan lingkungan laboratorium dan sistem server berfungsi selama sesi pelatihan."],
    ["provide technical support and troubleshooting for participants", "Memberikan dukungan teknis dan membantu peserta menangani kendala."],
    ["temporarily lead training sessions when required", "Memimpin sesi pelatihan sementara saat diperlukan."],
    ["ensure smooth execution of hands-on labs and training activities", "Memastikan praktik laboratorium dan kegiatan pelatihan berjalan lancar."],
    ["assigned as mobile support team for lombok area during wi-fi installation project at police headquarters (polda & polres ntb).", "Bertugas dalam tim dukungan lapangan di wilayah Lombok untuk proyek instalasi Wi-Fi di lingkungan Polda dan Polres NTB."],
    ["installed networking devices (access points, switches, routers) based on provided design.", "Memasang perangkat jaringan (access point, switch, dan router) sesuai rancangan."],
    ["performed cable pulling, termination, and proper labeling (lan & fiber optic).", "Melakukan penarikan, terminasi, dan pelabelan kabel LAN serta fiber optik."],
    ["assisted documentation team with photo evidence, device placement records, and progress reporting.", "Membantu tim dokumentasi menyiapkan bukti foto, catatan penempatan perangkat, dan laporan progres."],
    ["ensured installed devices were ready for configuration by the central engineering team.", "Memastikan perangkat yang terpasang siap dikonfigurasi oleh tim engineering pusat."],
    ["as the co-lead of the it infrastructure project at astahara skyfront city airport, i was responsible for coordinating the deployment of mission-critical systems to support airport operations:", "Sebagai Co-Lead proyek infrastruktur IT di Asthara Skyfront City Airport, saya mengoordinasikan penerapan sistem penting untuk mendukung operasional bandara:"],
    ["led the implementation of structured cabling, lan/wlan infrastructure using dcn network equipment, and communication systems across airport facilities.", "Memimpin implementasi structured cabling, infrastruktur LAN/WLAN dengan perangkat jaringan DCN, serta sistem komunikasi di fasilitas bandara."],
    ["oversaw the installation and configuration of server systems for operational and service applications.", "Mengawasi instalasi dan konfigurasi sistem server untuk aplikasi operasional dan layanan."],
    ["managed integration of both analog and ip-based pabx systems to optimize internal communication.", "Mengelola integrasi sistem PABX analog dan berbasis IP untuk mendukung komunikasi internal."],
    ["collaborated with vendors, engineers, and st", ""]
].sort((left, right) => right[0].length - left[0].length);

export function normalizePortfolioText(value = "", language = getLanguage()) {
    let text = String(value ?? "").trim();
    experiencePhraseTranslations.forEach(([phrase, translation]) => {
        if (!translation) return;
        const englishText = language === "en" ? translation : phrase;
        const localizedText = language === "en" ? phrase : translation;
        const escapedPhrase = englishText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        text = text.replace(new RegExp(escapedPhrase, "gi"), localizedText);
    });

    const shortTranslations = language === "en"
        ? { analisa: "Analysis", analisis: "Analysis", pemantauan: "Monitoring", pelaporan: "Reporting", pemeliharaan: "Maintenance" }
        : { analisa: "Analisis", monitoring: "Pemantauan", reporting: "Pelaporan", maintenance: "Pemeliharaan" };
    text = text.split(/\r?\n/).map((line) => {
        const bullet = line.match(/^(\s*[-•]\s*)(.+?)\s*$/);
        if (bullet && shortTranslations[bullet[2].toLowerCase()]) {
            return `${bullet[1]}${shortTranslations[bullet[2].toLowerCase()]}`;
        }
        const normalizedLine = line.trim().toLowerCase();
        if (shortTranslations[normalizedLine]) {
            return `${line.slice(0, line.indexOf(line.trim()))}${shortTranslations[normalizedLine]}`;
        }
        if (normalizedLine === "maintenance" && language !== "en") return "Pemeliharaan";
        if (normalizedLine === "pemeliharaan" && language === "en") return "Maintenance";
        return line;
    }).join("\n");

    return text
        .replace(/\bcollaborated with vendors, engineers, and st\b/gi, language === "en"
            ? "Collaborated with vendors and engineers."
            : "Berkolaborasi dengan vendor dan engineer.")
        .replace(/\bTraining IT Network\b/gi, language === "en" ? "IT Networking Training" : "Pelatihan Jaringan IT")
        .replace(/\bShow Plan Konfigurasi\b/gi, language === "en" ? "Configuration Plan Presentation" : "Pemaparan Rencana Konfigurasi")
        .replace(/\bKegiatan Pemamaparan Materi pada saat training IT Networking\b/gi, language === "en"
            ? "IT Networking Training Presentation Session"
            : "Pemaparan materi pada pelatihan Jaringan IT")
        .replace(/\bMenjelaskan Rencana Konfigursi Kepada User\b/gi, language === "en"
            ? "Explaining the configuration plan to the user."
            : "Menjelaskan rencana konfigurasi kepada pengguna.")
        .replace(/\bMelakukan Setup Konfigurasi perangkat ALTAI\b/gi, language === "en"
            ? "Configuring ALTAI devices."
            : "Melakukan konfigurasi perangkat ALTAI.")
        .replace(/\bPemamaparan\b/gi, "Pemaparan")
        .replace(/\bKonfigursi\b/gi, "Konfigurasi")
        .replace(/(?:^|\r?\n)\s*-\s*M\s*$/i, "")
        .replace(/\breal-tim$/i, "real-time")
        .replace(/\bInsitut\b/gi, "Institut")
        .replace(/\bMikrotik\b/gi, "MikroTik")
        .replace(/\bCyberSecurity\b/gi, "Cybersecurity")
        .replace(/\bSecurity operations Center\b/gi, "Security Operations Center")
        .replace(/\bCo Lead\b/gi, "Co-Lead")
        .replace(/\bWirelles\b/gi, "Wireless")
        .trim();
}

export function normalizeExperienceCategory(value = "", language = getLanguage()) {
    const labels = language === "en"
        ? {
            jaringan: "Networking",
            network: "Networking",
            networking: "Networking",
            "keamanan siber": "Cybersecurity",
            cybersecurity: "Cybersecurity",
            "cyber security": "Cybersecurity",
            keamanan: "Security",
            security: "Security",
            pelatihan: "Training",
            training: "Training",
            "data center": "Data Center",
            website: "Website"
        }
        : {
            network: "Jaringan",
            networking: "Jaringan",
            jaringan: "Jaringan",
            cybersecurity: "Keamanan siber",
            "cyber security": "Keamanan siber",
            "keamanan siber": "Keamanan siber",
            security: "Keamanan",
            keamanan: "Keamanan",
            training: "Pelatihan",
            pelatihan: "Pelatihan",
            "data center": "Data center",
            website: "Website"
        };
    return String(value ?? "").split(",").map((label) => {
        const normalized = label.trim();
        return labels[normalized.toLowerCase()] || normalized;
    }).filter(Boolean).join(" · ");
}

const monthNames = {
    id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
};

function parsePeriodPart(value) {
    const text = String(value ?? "").trim();
    const numeric = text.match(/^(\d{4})(?:-(0?[1-9]|1[0-2]))?$/);
    if (numeric) return { year: Number(numeric[1]), month: numeric[2] ? Number(numeric[2]) : null };

    const namedMonth = text.match(/^([A-Za-zÀ-ÿ]+)\s+(\d{4})$/);
    if (namedMonth) {
        const monthIndex = [...monthNames.id, ...monthNames.en].findIndex((month) =>
            month.toLocaleLowerCase() === namedMonth[1].toLocaleLowerCase());
        if (monthIndex >= 0) return { year: Number(namedMonth[2]), month: monthIndex % 12 + 1 };
    }
    return null;
}

export function parsePortfolioPeriod(value = "") {
    const text = String(value ?? "").trim();
    if (!text) return null;
    const separator = text.match(/^(.+?)\s*[–—]\s*(.+)$/)
        || text.match(/^(\d{4}(?:-\d{1,2})?)\s*-\s*(\d{4}(?:-\d{1,2})?|.+)$/);
    const startText = separator ? separator[1].trim() : text;
    const endText = separator ? separator[2].trim() : "";
    const start = parsePeriodPart(startText);
    const current = /^(?:sekarang|present|current|ongoing)$/i.test(endText);
    const end = current ? null : parsePeriodPart(endText);
    if (!start) return null;
    return {
        startYear: start.year,
        startMonth: start.month,
        endYear: end?.year ?? null,
        endMonth: end?.month ?? null,
        current
    };
}

export function formatPortfolioPeriod(value = "", language = getLanguage()) {
    const parsed = parsePortfolioPeriod(value);
    if (!parsed) {
        return String(value ?? "").trim()
            .replace(/\s*[-–—]\s*/g, " – ")
            .replace(/sekarang/gi, language === "en" ? "Present" : "Sekarang")
            .replace(/present/gi, language === "en" ? "Present" : "Sekarang");
    }

    const formatPart = (year, month) => month
        ? `${monthNames[language][month - 1]} ${year}`
        : String(year);
    const start = formatPart(parsed.startYear, parsed.startMonth);
    const end = parsed.current
        ? (language === "en" ? "Present" : "Sekarang")
        : parsed.endYear
            ? formatPart(parsed.endYear, parsed.endMonth)
            : "";
    return end ? `${start} – ${end}` : start;
}

export const normalizePortfolioPeriod = formatPortfolioPeriod;

export function sortPortfolioExperiences(items) {
    const periodValues = (period = "") => {
        const parsed = parsePortfolioPeriod(period);
        return {
            startYear: parsed?.startYear || 0,
            startMonth: parsed?.startMonth || 0,
            endYear: parsed?.endYear || 0,
            endMonth: parsed?.endMonth || 0,
            current: parsed?.current || false
        };
    };

    return [...items].sort((left, right) => {
        const leftPeriod = periodValues(left.period);
        const rightPeriod = periodValues(right.period);
        if (leftPeriod.current !== rightPeriod.current) return Number(rightPeriod.current) - Number(leftPeriod.current);
        if (leftPeriod.startYear !== rightPeriod.startYear) return rightPeriod.startYear - leftPeriod.startYear;
        if (leftPeriod.startMonth !== rightPeriod.startMonth) return rightPeriod.startMonth - leftPeriod.startMonth;
        if (leftPeriod.endYear !== rightPeriod.endYear) return rightPeriod.endYear - leftPeriod.endYear;
        if (leftPeriod.endMonth !== rightPeriod.endMonth) return rightPeriod.endMonth - leftPeriod.endMonth;
        const orderDifference = (Number(left.sort_order) || 0) - (Number(right.sort_order) || 0);
        return orderDifference || String(left.title || "").localeCompare(String(right.title || ""), "id");
    });
}

export function normalizeSiteMetaDescription(value = "") {
    const text = String(value ?? "");
    if (/pengalaman infrastruktur jaringan, data center, dan cybersecurity|network engineer.*network infrastructure.*data center operations|rio januardi putra.*network engineer.*jaringan.*data center.*dukungan it/i.test(text)) {
        return DEFAULT_SITE_CONTENT.metaDescription;
    }
    return text;
}

export function localizeSiteContent(content = {}, contentEn = {}, language = getLanguage()) {
    const source = content && typeof content === "object" && !Array.isArray(content) ? content : {};
    const english = contentEn && typeof contentEn === "object" && !Array.isArray(contentEn) ? contentEn : {};
    const settings = { ...DEFAULT_SITE_CONTENT, ...source };
    if (language !== "en") return settings;

    const sharedKeys = new Set([
        "name", "aboutLinkUrl", "whatsappUrl", "socialLinks",
        "portraitUrl", "profileVideoUrl", "logoAnimationUrl", "resumeUrl"
    ]);
    Object.entries(english).forEach(([key, value]) => {
        if (sharedKeys.has(key) || !Object.prototype.hasOwnProperty.call(DEFAULT_SITE_CONTENT, key)) return;
        const defaultValue = DEFAULT_SITE_CONTENT[key];
        if (Array.isArray(defaultValue)) {
            if (Array.isArray(value) && value.every((entry) => typeof entry === "string")) settings[key] = value;
        } else if (typeof value === "string") {
            settings[key] = value;
        }
    });
    return settings;
}

export function localizePortfolioRecord(record = {}, fields = [], language = getLanguage()) {
    const localized = { ...record };
    if (language !== "en") return localized;
    const english = record?.translations?.en;
    if (!english || typeof english !== "object" || Array.isArray(english)) return localized;
    fields.forEach((field) => {
        if (typeof english[field] === "string" && english[field].trim()) {
            localized[field] = english[field];
        }
    });
    return localized;
}

export function normalizeExperienceTitle(title = "", organization = "", description = "") {
    const normalizedTitle = normalizePortfolioText(title);
    if (/^(it trainer|trainer it)$/i.test(normalizedTitle)) {
        return getLanguage() === "en" ? "IT Trainer" : "Trainer IT";
    }
    if (/^technical trainer\s*\/\s*lab support$/i.test(normalizedTitle)) {
        return getLanguage() === "en" ? "Technical Trainer / Lab Support" : "Trainer teknis / dukungan laboratorium";
    }
    if (
        /^bestpath[-\s]?network$/i.test(normalizedTitle)
        && normalizedTitle.toLowerCase() === normalizePortfolioText(organization).toLowerCase()
        && /^network engineer\s*\/\s*it specialist$/im.test(normalizePortfolioText(description))
    ) {
        return "Network Engineer / IT Specialist";
    }
    return normalizedTitle;
}

export function normalizeCredentialTitle(value = "") {
    return normalizePortfolioText(value)
        .replace(/\bintroduction to html\b/gi, "Introduction to HTML")
        .replace(/\s+\./g, ".")
        .replace(/[.]+\s*$/, "");
}

export function normalizeProviderName(value = "") {
    const name = String(value ?? "").trim();
    if (/^sololearn$/i.test(name)) return "SoloLearn";
    if (/^mikrotik$/i.test(name)) return "MikroTik";
    return normalizePortfolioText(name);
}

export function normalizeExperienceDescription(value = "", title = "") {
    const lines = normalizePortfolioText(value).split(/\r?\n/);
    const normalizedTitle = normalizePortfolioText(title).trim().toLowerCase();
    while (lines.length && !lines[0].trim()) lines.shift();
    if (normalizedTitle && lines[0]?.trim().toLowerCase() === normalizedTitle) lines.shift();
    while (lines.length && !lines[0].trim()) lines.shift();
    return lines.join("\n").trim();
}

export function getSocialIcon(label = "", link = "") {
    const identity = `${label} ${link}`.toLowerCase();
    if (/whatsapp|wa\.me|api\.whatsapp\.com/.test(identity)) return "img/Sosmed/whatsapps.jpg";
    if (/e-?mail|mailto:/.test(identity)) return "img/Sosmed/Email.png";
    if (/linkedin/.test(identity)) return "img/Sosmed/Linkedin.png";
    if (/instagram/.test(identity)) return "img/Sosmed/Instagram.png";
    if (/telegram|t\.me/.test(identity)) return "img/Sosmed/Telegram.png";
    return "img/Sosmed/Web.png";
}

const textTargets = {
    eyebrow: ".hero-copy > .eyebrow",
    role: ".hero-role",
    metaDescription: 'meta[name="description"]',
    heroDescription: ".hero-description",
    visualCaption: ".visual-caption",
    visualNoteTitle: ".visual-note strong",
    visualNoteText: ".visual-note small",
    heroContactLabel: ".hero-actions .button-primary",
    heroExperienceLabel: ".hero-actions .button-quiet",
    heroExperienceStatLabel: "#experience-count + span",
    heroCertificationStatLabel: "#certification-count + span",
    heroProviderStatLabel: "#provider-count + span",
    aboutEyebrow: "#about .eyebrow",
    aboutTitle: "#about .section-intro h2",
    aboutLinkLabel: "#about .text-link",
    skillsEyebrow: "#skills .eyebrow",
    skillsTitle: "#skills h2",
    skillsDescription: "#skills .section-lead",
    skillsNote: ".skills-note",
    skillsDisclaimer: ".skills-disclaimer",
    experienceEyebrow: "#experience .eyebrow",
    experienceTitle: "#experience h2",
    experienceDescription: "#experience .section-lead",
    certificationEyebrow: "#certifications .eyebrow",
    certificationTitle: "#certifications h2",
    certificationDescription: "#certifications .section-lead",
    certificationNote: ".certification-note",
    partnershipEyebrow: "#partnerships .eyebrow",
    partnershipTitle: "#partnerships .section-heading h2",
    partnershipDescription: "#partnerships .section-lead",
    contactEyebrow: ".contact-copy > .eyebrow",
    contactTitle: "#contact h2",
    contactDescription: "#contact .contact-copy > p:not(.eyebrow)",
    contactSocialTitle: ".contact-links h3",
    footerBackToTop: ".back-to-top",
    navAbout: '.nav-links a[href="#about"]',
    navSkills: '.nav-links a[href="#skills"]',
    navExperience: '.nav-links a[href="#experience"]',
    navCertifications: '.nav-links a[href="#certifications"]',
    navServices: '.nav-links a[href="#services"]',
    navPartnership: '.nav-links a[href="#partnerships"]',
    navContact: ".nav-links .nav-contact"
};

function setText(target, value, iconLink = "") {
    const element = document.querySelector(target);
    if (!element) return;
    const localizedValue = normalizePortfolioText(value);
    if (target === 'meta[name="description"]') {
        element.setAttribute("content", localizedValue);
    } else if (target === ".visual-caption") {
        element.replaceChildren(Object.assign(document.createElement("span"), { className: "caption-line" }), document.createTextNode(` ${localizedValue}`));
    } else if (target === ".hero-copy > .eyebrow") {
        element.replaceChildren(
            Object.assign(document.createElement("span"), { className: "status-dot" }),
            document.createTextNode(` ${localizedValue} `)
        );
    } else if (target === "#about .text-link") {
        const icon = document.createElement("img");
        icon.src = getSocialIcon(localizedValue, iconLink || element.href);
        icon.alt = "";
        icon.loading = "lazy";
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";
        element.replaceChildren(icon, document.createTextNode(localizedValue), document.createTextNode(" "), arrow);
    } else if (target === ".hero-actions .button-primary" || target === ".hero-actions .button-quiet") {
        const icon = target === ".hero-actions .button-primary"
            ? element.querySelector(".whatsapp-icon")
            : null;
        const arrow = element.querySelector("span");
        element.replaceChildren();
        if (icon) element.append(icon, document.createTextNode(" "));
        element.append(document.createTextNode(localizedValue), document.createTextNode(" "));
        if (arrow) element.append(arrow);
    } else if (target === ".back-to-top") {
        element.replaceChildren(document.createTextNode(localizedValue), document.createTextNode(" "));
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↑";
        element.append(arrow);
    } else {
        element.textContent = localizedValue;
    }
}

export function applySiteContent(content = {}) {
    const settings = { ...DEFAULT_SITE_CONTENT, ...content };
    const sectionOrder = {
        aboutEyebrow: "01",
        experienceEyebrow: "02",
        skillsEyebrow: "03",
        certificationEyebrow: "04",
        partnershipEyebrow: "06",
        contactEyebrow: "07"
    };
    Object.entries(sectionOrder).forEach(([key, number]) => {
        settings[key] = String(settings[key]).replace(/^\s*\d+\s*\/\s*/, `${number} / `);
    });
    if (/lingkungan kerja/i.test(settings.heroExperienceStatLabel)) {
        settings.heroExperienceStatLabel = DEFAULT_SITE_CONTENT.heroExperienceStatLabel;
    }
    if (/platform jaringan/i.test(settings.heroProviderStatLabel)) {
        settings.heroProviderStatLabel = DEFAULT_SITE_CONTENT.heroProviderStatLabel;
    }
    if (/^(chat\s*di whatsapp|chat rio di whatsapp)$/i.test(settings.contactButtonLabel)) {
        settings.contactButtonLabel = DEFAULT_SITE_CONTENT.contactButtonLabel;
    }
    if (/^belajar,\s*berlatih,\s*tersertifikasi$/i.test(settings.certificationTitle)) {
        settings.certificationTitle = DEFAULT_SITE_CONTENT.certificationTitle;
    }
    if (/^keahlian dengan bukti yang bisa ditelusuri\.?$/i.test(settings.skillsTitle)) {
        settings.skillsTitle = DEFAULT_SITE_CONTENT.skillsTitle;
    }
    if (/^partnership$/i.test(settings.navPartnership)) {
        settings.navPartnership = DEFAULT_SITE_CONTENT.navPartnership;
    }
    if (/persentase|skor otomatis|estimasi otomatis/i.test(`${settings.skillsNote} ${settings.skillsDisclaimer}`)) {
        settings.skillsNote = DEFAULT_SITE_CONTENT.skillsNote;
        settings.skillsDisclaimer = DEFAULT_SITE_CONTENT.skillsDisclaimer;
    }
    if (/^(hubungi via whatsapp|diskusikan peluang|diskusikan peluang kerja & kolaborasi)$/i.test(settings.heroContactLabel)) {
        settings.heroContactLabel = DEFAULT_SITE_CONTENT.heroContactLabel;
    }
    if (/^jelajahi pengalaman$/i.test(settings.heroExperienceLabel)) {
        settings.heroExperienceLabel = DEFAULT_SITE_CONTENT.heroExperienceLabel;
    }
    if (/p2-\.png$/i.test(settings.portraitUrl)) {
        settings.portraitUrl = DEFAULT_SITE_CONTENT.portraitUrl;
    }
    settings.metaDescription = normalizeSiteMetaDescription(settings.metaDescription);
    if (/^(fokus saya mencakup implementasi dan dukungan jaringan serta infrastruktur data center|saya menangani implementasi dan dukungan jaringan serta infrastruktur data center\. pengalaman saya juga mencakup network access control|i focus on implementing and supporting network and data center infrastructure|my focus includes.*network.*data center infrastructure|network engineer.*network infrastructure.*data center)/i.test(settings.heroDescription)) {
        settings.heroDescription = DEFAULT_SITE_CONTENT.heroDescription;
    }
    if (/^networks that keep you connected$/i.test(settings.visualCaption)) {
        settings.visualCaption = DEFAULT_SITE_CONTENT.visualCaption;
    }
    if (/^gulir untuk mengenal saya$/i.test(settings.scrollCue)) {
        settings.scrollCue = DEFAULT_SITE_CONTENT.scrollCue;
    }
    if (Array.isArray(settings.heroFocus)) {
        settings.heroFocus = settings.heroFocus.map((focus) =>
            /^cybersecurity$/i.test(focus) ? "Network Security & SecOps" : focus);
    }
    if (/^05\s*\/\s*partnership$/i.test(settings.partnershipEyebrow)) {
        settings.partnershipEyebrow = DEFAULT_SITE_CONTENT.partnershipEyebrow;
    }
    if (/menerapkan keahlian di lingkungan nyata|belajar lewat pengalaman nyata/i.test(settings.experienceTitle)) {
        settings.experienceTitle = DEFAULT_SITE_CONTENT.experienceTitle;
    }
    if (/enterprise, layanan publik, data center|beberapa organisasi dan lingkungan kerja/i.test(settings.experienceDescription)) {
        settings.experienceDescription = DEFAULT_SITE_CONTENT.experienceDescription;
    }
    if (/teknologi yang andal berawal dari fondasi yang kuat|teknologi yang bekerja baik dimulai dari fondasi yang tepat|menjaga infrastruktur tetap andal, aman, dan siap berkembang|keeping infrastructure reliable, secure, and ready to grow/i.test(settings.aboutTitle)) {
        settings.aboutTitle = DEFAULT_SITE_CONTENT.aboutTitle;
    }
    if (Array.isArray(settings.aboutParagraphs)
        && (/profesional it yang senang menangani kebutuhan jaringan|saya adalah network engineer dengan pengalaman dalam implementasi dan dukungan jaringan|saya bekerja di bidang jaringan dan infrastruktur data center|i work in networking and data center infrastructure/i.test(settings.aboutParagraphs[0] || ""))) {
        settings.aboutParagraphs = DEFAULT_SITE_CONTENT.aboutParagraphs;
    }
    if (/^telusuri pengalaman berdasarkan bidang untuk melihat peran dan lingkup pekerjaan yang relevan\.?$|^explore experience by area to review relevant roles and responsibilities\.?$/i.test(settings.experienceDescription)) {
        settings.experienceDescription = DEFAULT_SITE_CONTENT.experienceDescription;
    }
    if (/persentase|lihat pengalaman dan sertifikasi yang berkaitan dengan setiap area teknis/i.test(settings.skillsDescription)) {
        settings.skillsDescription = DEFAULT_SITE_CONTENT.skillsDescription;
    }
    if (/keahlian yang tumbuh dari praktik/i.test(settings.skillsTitle)) {
        settings.skillsTitle = DEFAULT_SITE_CONTENT.skillsTitle;
    }
    if (/analisis dari pengalaman dan sertifikasi/i.test(settings.skillsTitle)) {
        settings.skillsTitle = DEFAULT_SITE_CONTENT.skillsTitle;
    }
    if (/lintas sektor/i.test(settings.partnershipTitle)) {
        settings.partnershipTitle = DEFAULT_SITE_CONTENT.partnershipTitle;
    }
    if (/^kolaborasi untuk infrastruktur yang lebih baik\.$/i.test(settings.partnershipTitle)) {
        settings.partnershipTitle = DEFAULT_SITE_CONTENT.partnershipTitle;
    }
    if (/bidang lainnya|lintas sektor/i.test(settings.partnershipDescription)) {
        settings.partnershipDescription = DEFAULT_SITE_CONTENT.partnershipDescription;
    }
    if (/^(terbuka untuk kolaborasi di bidang jaringan, data center, keamanan it, dan pelatihan teknologi bersama organisasi, bisnis, lembaga pendidikan, maupun mitra teknologi\.|kenali mitra yang telah dipublikasikan, lihat ruang kolaborasinya, dan kunjungi situs resminya\. untuk peluang baru, kita mulai dengan kebutuhan yang jelas dan manfaat yang disepakati bersama\.)$/i.test(settings.partnershipDescription)) {
        settings.partnershipDescription = DEFAULT_SITE_CONTENT.partnershipDescription;
    }
    if (/^ada peluang atau kebutuhan it\?$/i.test(settings.contactTitle)) {
        settings.contactTitle = DEFAULT_SITE_CONTENT.contactTitle;
    }
    if (/rekrutmen, konsultasi, kolaborasi|kirim pesan dan ceritakan konteks|melalui whatsapp dan sertakan konteks|whatsapp.*include the context/i.test(settings.contactDescription)) {
        settings.contactDescription = DEFAULT_SITE_CONTENT.contactDescription;
    }
    if (/cyber security|network engineer\s*[·-]\s*data center\s*&\s*network security/i.test(settings.role)) {
        settings.role = DEFAULT_SITE_CONTENT.role;
    }
    if (/saya membantu membangun, mengoperasikan/i.test(settings.heroDescription)) {
        settings.heroDescription = DEFAULT_SITE_CONTENT.heroDescription;
    }
    if (/^siap berkolaborasi$/i.test(settings.visualNoteTitle)) {
        settings.visualNoteTitle = DEFAULT_SITE_CONTENT.visualNoteTitle;
    }
    if (/terbuka untuk peluang dan kebutuhan it/i.test(settings.visualNoteText)) {
        settings.visualNoteText = DEFAULT_SITE_CONTENT.visualNoteText;
    }
    if (/^dibuat dengan semangat teknologi\.$/i.test(settings.footerTagline)) {
        settings.footerTagline = DEFAULT_SITE_CONTENT.footerTagline;
    }
    const nameParts = String(settings.name).trim().split(/\s+/);
    const name = document.querySelector(".hero h1");
    if (name) {
        name.replaceChildren(document.createTextNode(`${nameParts.slice(0, -1).join(" ")} `));
        const lastName = document.createElement("span");
        lastName.textContent = nameParts.at(-1) || "";
        name.append(lastName);
    }

    Object.entries(textTargets).forEach(([key, target]) => {
        setText(target, settings[key], key === "aboutLinkLabel" ? settings.aboutLinkUrl : "");
    });
    const localizedRole = translateText(normalizePortfolioText(settings.role));
    document.title = `${settings.name} | ${localizedRole}`;
    const description = document.querySelector('meta[name="description"]');
    const socialTitle = document.querySelector('meta[property="og:title"]');
    const socialDescription = document.querySelector('meta[property="og:description"]');
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    const localizedDescription = translateText(normalizePortfolioText(settings.metaDescription));
    if (description) description.setAttribute("content", localizedDescription);
    if (socialTitle) socialTitle.setAttribute("content", document.title);
    if (socialDescription) socialDescription.setAttribute("content", localizedDescription);
    if (twitterTitle) twitterTitle.setAttribute("content", document.title);
    if (twitterDescription) twitterDescription.setAttribute("content", localizedDescription);
    const structuredData = document.getElementById("person-jsonld");
    if (structuredData) {
        const profile = JSON.parse(structuredData.textContent);
        profile.name = settings.name;
        profile.jobTitle = localizedRole;
        profile.description = localizedDescription;
        if (Array.isArray(settings.socialLinks)) {
            profile.sameAs = settings.socialLinks
                .map(({ url }) => url)
                .filter((url) => /^https?:\/\//i.test(url));
        }
        structuredData.textContent = JSON.stringify(profile);
    }
    document.querySelectorAll(".brand span:last-child").forEach((label) => {
        label.textContent = settings.name;
    });
    document.querySelectorAll(".brand").forEach((brand) => {
        brand.setAttribute("aria-label", `${settings.name}, beranda`);
    });
    const scrollCue = document.querySelector(".scroll-cue");
    if (scrollCue) {
        const cueIcon = scrollCue.querySelector("span");
        scrollCue.replaceChildren(cueIcon, document.createTextNode(` ${settings.scrollCue}`));
    }
    const contactButton = document.querySelector("#contact .contact-button");
    if (contactButton) {
        const icon = contactButton.querySelector(".whatsapp-icon");
        const arrow = contactButton.querySelector('span[aria-hidden="true"]:last-child');
        contactButton.replaceChildren(document.createTextNode(" "));
        if (icon) contactButton.append(icon, document.createTextNode(" "));
        contactButton.append(document.createTextNode(settings.contactButtonLabel));
        if (arrow) contactButton.append(document.createTextNode(" "), arrow);
    }
    const footer = document.querySelector(".site-footer .footer-inner > p");
    if (footer) {
        const year = document.createElement("span");
        year.id = "current-year";
        year.textContent = String(new Date().getFullYear());
        footer.replaceChildren(document.createTextNode("© "), year, document.createTextNode(` ${settings.name}. ${settings.footerTagline}`));
    }
    const paragraphs = document.querySelector("#about .about-copy");
    if (paragraphs) {
        paragraphs.querySelectorAll("p").forEach((paragraph) => paragraph.remove());
        const link = paragraphs.querySelector(".text-link");
        settings.aboutParagraphs.forEach((text) => {
            const paragraph = document.createElement("p");
            paragraph.textContent = normalizePortfolioText(text);
            paragraphs.insertBefore(paragraph, link);
        });
        link.href = settings.aboutLinkUrl;
    }

    const focus = document.querySelector(".hero-focus");
    if (focus) {
        focus.replaceChildren(...settings.heroFocus.map((text) => {
            const tag = document.createElement("span");
            tag.textContent = text;
            return tag;
        }));
    }

    const portrait = document.querySelector(".portrait-frame img");
    if (portrait) {
        portrait.src = settings.portraitUrl || DEFAULT_SITE_CONTENT.portraitUrl;
        portrait.alt = `Foto ${settings.name}`;
    }
    const profileVideoPanel = document.getElementById("profile-video-panel");
    const profileVideo = document.getElementById("profile-intro-video");
    if (profileVideoPanel && profileVideo) {
        if (settings.profileVideoUrl) {
            profileVideo.src = settings.profileVideoUrl;
            profileVideo.poster = settings.portraitUrl || DEFAULT_SITE_CONTENT.portraitUrl;
            profileVideoPanel.hidden = false;
        } else {
            profileVideo.pause();
            profileVideo.removeAttribute("src");
            profileVideoPanel.hidden = true;
        }
        profileVideo.load();
    }
    const logoMotion = document.querySelector(".logo-motion-video");
    const logoMotionSource = logoMotion?.querySelector("source");
    if (logoMotion && logoMotionSource) {
        logoMotionSource.src = settings.logoAnimationUrl || DEFAULT_SITE_CONTENT.logoAnimationUrl;
        logoMotion.poster = settings.portraitUrl || DEFAULT_SITE_CONTENT.portraitUrl;
        logoMotion.load();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            logoMotion.pause();
        }
    }

    const contactLink = document.querySelector("#contact .contact-button");
    const heroContact = document.querySelector(".hero-actions .button-primary");
    if (contactLink) contactLink.href = localizeWhatsAppUrl(settings.whatsappUrl);
    if (heroContact) heroContact.href = localizeWhatsAppUrl(settings.whatsappUrl);
    const serviceLinks = document.querySelectorAll(".service-link[data-whatsapp-message-id][data-whatsapp-message-en]");
    if (serviceLinks.length) {
        let serviceWhatsAppUrl;
        try {
            serviceWhatsAppUrl = new URL(settings.whatsappUrl);
        } catch {
            console.error("URL WhatsApp layanan tidak valid.");
        }
        if (serviceWhatsAppUrl
            && ["http:", "https:"].includes(serviceWhatsAppUrl.protocol)
            && ["wa.me", "api.whatsapp.com"].includes(serviceWhatsAppUrl.hostname)) {
            serviceLinks.forEach((link) => {
                const message = getLanguage() === "en"
                    ? link.dataset.whatsappMessageEn
                    : link.dataset.whatsappMessageId;
                link.href = localizeWhatsAppUrl(serviceWhatsAppUrl.href, getLanguage(), message);
            });
        } else {
            if (serviceWhatsAppUrl) console.error("Link layanan harus menggunakan wa.me atau api.whatsapp.com.");
            serviceLinks.forEach((link) => link.removeAttribute("href"));
        }
    }
    const resumeLink = document.getElementById("resume-link");
    if (resumeLink) {
        resumeLink.hidden = !settings.resumeUrl;
        if (settings.resumeUrl) resumeLink.href = settings.resumeUrl;
        else resumeLink.removeAttribute("href");
    }

    const partnershipLink = document.querySelector("#partnership-whatsapp");
    if (partnershipLink) {
        let partnershipUrl;
        try {
            partnershipUrl = new URL(settings.whatsappUrl);
        } catch {
            console.error("URL WhatsApp partnership tidak valid.");
            partnershipLink.removeAttribute("href");
        }
        if (partnershipUrl) {
            if (!["http:", "https:"].includes(partnershipUrl.protocol)
                || !["wa.me", "api.whatsapp.com"].includes(partnershipUrl.hostname)) {
                console.error("Link partnership harus menggunakan wa.me atau api.whatsapp.com.");
                partnershipLink.removeAttribute("href");
            } else {
                const message = getLanguage() === "en"
                    ? "Hi Rio, I would like to discuss a partnership opportunity.\n\n"
                        + "Organization/business name:\n"
                        + "Technical need or challenge:\n"
                        + "Expected form of collaboration:"
                    : "Halo Rio, saya ingin berdiskusi mengenai peluang partnership/kemitraan.\n\n"
                        + "Nama organisasi/usaha:\n"
                        + "Kebutuhan atau tantangan teknis:\n"
                        + "Bentuk kolaborasi yang diharapkan:";
                partnershipLink.href = localizeWhatsAppUrl(partnershipUrl.href, getLanguage(), message);
            }
        }
    }

    const socialContainer = document.querySelector(".contact-links");
    if (socialContainer) {
        socialContainer.querySelectorAll("a").forEach((link) => link.remove());
        ensurePortfolioEmailContact(settings.socialLinks).forEach(({ name: label, url }) => {
            const link = document.createElement("a");
            link.href = url;
            if (/^https?:\/\//i.test(url)) {
                link.target = "_blank";
                link.rel = "noopener noreferrer";
            }
            const icon = document.createElement("img");
            icon.src = getSocialIcon(label, url);
            icon.alt = "";
            icon.loading = "lazy";
            const text = document.createElement("span");
            text.textContent = label;
            const arrow = document.createElement("span");
            arrow.setAttribute("aria-hidden", "true");
            arrow.textContent = "↗";
            link.append(icon, text, arrow);
            socialContainer.append(link);
        });
    }
}
