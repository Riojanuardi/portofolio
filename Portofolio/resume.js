import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";
import { initializeLanguageSwitcher, translateText } from "./language.js";
import {
    DEFAULT_SITE_CONTENT,
    getSocialIcon,
    localizeWhatsAppUrl,
    normalizeCredentialTitle,
    normalizeExperienceCategory,
    normalizeExperienceDescription,
    normalizeExperienceTitle,
    normalizePortfolioPeriod,
    normalizePortfolioText,
    normalizeProviderName,
    normalizeSiteMetaDescription,
    sortPortfolioExperiences,
    localizePortfolioRecord,
    localizeSiteContent
} from "./site-content.js";
import { analyzeSkills } from "./skill-analysis.js";

const elements = {
    status: document.getElementById("resume-status"),
    name: document.getElementById("profile-name"),
    title: document.getElementById("profile-title"),
    owner: document.getElementById("resume-owner"),
    contacts: document.getElementById("contact-links"),
    about: document.getElementById("about-summary"),
    experience: document.getElementById("experience-list"),
    skills: document.getElementById("skills-list"),
    certifications: document.getElementById("certification-list")
};

initializeLanguageSwitcher();

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function externalUrl(value, allowContactSchemes = false) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
        const url = new URL(value.trim());
        const allowed = allowContactSchemes ? ["https:", "mailto:", "tel:"] : ["https:"];
        if (!allowed.includes(url.protocol) || url.username || url.password) return null;
        return url.href;
    } catch {
        return null;
    }
}

function externalLinkAttributes(value) {
    return ["http:", "https:"].includes(new URL(value).protocol)
        ? ' target="_blank" rel="noopener noreferrer"'
        : "";
}

function setStatus(message, kind = "info", hidden = false) {
    elements.status.textContent = translateText(message);
    elements.status.dataset.kind = kind;
    elements.status.hidden = hidden;
}

function updateProfile(content, contentEn = {}) {
    const settings = localizeSiteContent(content, contentEn);
    elements.name.textContent = settings.name || DEFAULT_SITE_CONTENT.name;
    elements.title.textContent = translateText(normalizePortfolioText(settings.role || DEFAULT_SITE_CONTENT.role));
    elements.owner.textContent = settings.name || DEFAULT_SITE_CONTENT.name;
    document.title = `${translateText("Profil Profesional")} | ${settings.name || DEFAULT_SITE_CONTENT.name}`;
    const description = document.querySelector('meta[name="description"]');
    if (description) {
        const metaDescription = normalizeSiteMetaDescription(settings.metaDescription || DEFAULT_SITE_CONTENT.metaDescription);
        description.content = translateText(normalizePortfolioText(metaDescription));
    }
    const paragraphs = Array.isArray(settings.aboutParagraphs)
        ? settings.aboutParagraphs.filter((paragraph) => typeof paragraph === "string" && paragraph.trim())
        : [];
    elements.about.innerHTML = paragraphs.length
        ? paragraphs.map((paragraph) => `<p>${escapeHTML(normalizePortfolioText(paragraph))}</p>`).join("")
        : `<p>${escapeHTML(normalizePortfolioText(settings.heroDescription || DEFAULT_SITE_CONTENT.heroDescription))}</p>`;

    const contactItems = [];
    const whatsappUrl = externalUrl(localizeWhatsAppUrl(settings.whatsappUrl));
    if (whatsappUrl) contactItems.push({ label: "WhatsApp", url: whatsappUrl, icon: getSocialIcon("WhatsApp", whatsappUrl) });
    (Array.isArray(settings.socialLinks) ? settings.socialLinks : []).forEach((item) => {
        const url = externalUrl(item?.url, true);
        const label = typeof item?.name === "string" && item.name.trim() ? item.name.trim() : "";
        if (url && label && !contactItems.some((contact) => contact.url === url)) {
            contactItems.push({ label, url, icon: getSocialIcon(label, url) });
        }
    });
    const profileUrl = externalUrl(settings.aboutLinkUrl, true);
    if (profileUrl && !contactItems.some((contact) => contact.url === profileUrl)) {
        const label = settings.aboutLinkLabel || "Profil profesional";
        contactItems.push({ label, url: profileUrl, icon: getSocialIcon(label, profileUrl) });
    }
    elements.contacts.innerHTML = contactItems.length
        ? contactItems.map(({ label, url, icon }) => `<a href="${escapeHTML(url)}"${externalLinkAttributes(url)}><img src="${escapeHTML(icon)}" alt="">${escapeHTML(label)}</a>`).join("")
        : '<span class="empty-state">Tautan kontak belum tersedia.</span>';
}

function itemId(item, kind, index) {
    return item.id === null || item.id === undefined || item.id === ""
        ? `${kind}-${index}`
        : `${kind}-${String(item.id).replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

function buildItemIds(items) {
    const counts = { experience: 0, certification: 0 };
    const ids = new Map();
    items.forEach((item) => {
        const kind = item.kind;
        const idKind = kind === "certification" ? "certificate" : "experience";
        const index = counts[kind]++;
        ids.set(item, itemId(item, idKind, index));
    });
    return ids;
}

function evidenceLabel(item) {
    const title = normalizeExperienceTitle(item.title, item.organization, item.description);
    const parts = [title, item.organization]
        .filter((part) => typeof part === "string" && part.trim())
        .map(normalizePortfolioText);
    return parts.join(" · ") || "Bukti tanpa judul";
}

function renderExperiences(items, ids) {
    const experiences = sortPortfolioExperiences(items.filter((item) => item.kind === "experience"));
    elements.experience.innerHTML = experiences.length
        ? experiences.map((item) => {
            const title = normalizeExperienceTitle(item.title || "Pengalaman", item.organization, item.description);
            const period = normalizePortfolioPeriod(item.period);
            const organization = normalizePortfolioText(item.organization);
            const category = normalizeExperienceCategory(item.category);
            const description = normalizeExperienceDescription(item.description, title);
            return `<article class="timeline-item" id="${escapeHTML(ids.get(item))}">
                <div class="item-heading"><h3>${escapeHTML(title)}</h3>${period ? `<span class="item-period">${escapeHTML(period)}</span>` : ""}</div>
                ${organization ? `<p class="item-organization">${escapeHTML(organization)}</p>` : ""}
                ${category ? `<span class="item-category">${escapeHTML(category)}</span>` : ""}
                ${description ? `<p class="item-description">${escapeHTML(description)}</p>` : ""}
            </article>`;
        }).join("")
        : '<p class="empty-state">Belum ada pengalaman atau proyek publik yang tercantum.</p>';
}

function renderSkills(items, ids) {
    const skills = analyzeSkills(items);
    elements.skills.innerHTML = skills.length
        ? skills.map((skill) => {
            const evidence = skill.evidence.map((item) => {
                const id = ids.get(item);
                const label = evidenceLabel(item);
                return id ? `<li><a href="#${escapeHTML(id)}">${escapeHTML(label)}</a></li>` : "";
            }).filter(Boolean).join("");
            return `<article class="skill-item">
                <h3>${escapeHTML(skill.title)}</h3>
                <ul class="skill-evidence">${evidence || "<li><span>Bukti terkait belum tersedia.</span></li>"}</ul>
            </article>`;
        }).join("")
        : '<p class="empty-state">Belum ada bukti pengalaman atau sertifikasi untuk dirangkum sebagai keahlian.</p>';
}

function renderCertifications(items, ids) {
    const certifications = items.filter((item) => item.kind === "certification");
    elements.certifications.innerHTML = certifications.length
        ? certifications.map((item) => {
            const id = ids.get(item);
            const proofUrl = externalUrl(item.certificate_url);
            const title = normalizeCredentialTitle(item.title || "Sertifikasi");
            const provider = normalizeProviderName(item.organization);
            const period = normalizePortfolioPeriod(item.period);
            const meta = [provider, period].filter(Boolean).join(" · ");
            return `<article class="certificate-item" id="${escapeHTML(id)}">
                <p class="certificate-title">${escapeHTML(title)}</p>
                ${meta ? `<p class="certificate-meta">${escapeHTML(meta)}</p>` : ""}
                ${proofUrl ? `<a class="certificate-link" href="${escapeHTML(proofUrl)}" target="_blank" rel="noopener noreferrer">Lihat bukti sertifikat ↗</a>` : '<span class="certificate-meta">Bukti sertifikat belum diunggah.</span>'}
            </article>`;
        }).join("")
        : '<p class="empty-state">Belum ada sertifikasi atau pelatihan publik yang tercantum.</p>';
}

async function fetchPublicData(table, params) {
    const endpoint = new URL(`/rest/v1/${table}`, SUPABASE_URL);
    Object.entries(params).forEach(([key, value]) => endpoint.searchParams.set(key, value));
    const response = await fetch(endpoint, {
        headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            Accept: "application/json"
        }
    });
    if (!response.ok) throw new Error(`Supabase ${table}: HTTP ${response.status}`);
    return response.json();
}

document.getElementById("print-button").addEventListener("click", () => window.print());

async function loadResume() {
    updateProfile(DEFAULT_SITE_CONTENT);
    let siteSettings = { content: DEFAULT_SITE_CONTENT, contentEn: {} };
    let settingsUnavailable = false;
    let bilingualSettingsUnavailable = false;
    try {
        const [itemsResult, settingsResult] = await Promise.allSettled([
            fetchPublicData("portfolio_items", { select: "*", order: "sort_order.asc,created_at.asc" }),
            fetchPublicData("portfolio_site_settings", { select: "content,content_en", id: "eq.main", limit: "1" })
        ]);
        if (settingsResult.status === "fulfilled") {
            const row = settingsResult.value?.[0];
            siteSettings = {
                content: row?.content || DEFAULT_SITE_CONTENT,
                contentEn: row?.content_en || {}
            };
        } else {
            bilingualSettingsUnavailable = true;
            try {
                const legacySettings = await fetchPublicData("portfolio_site_settings", {
                    select: "content",
                    id: "eq.main",
                    limit: "1"
                });
                siteSettings.content = legacySettings?.[0]?.content || DEFAULT_SITE_CONTENT;
            } catch (error) {
                settingsUnavailable = true;
                console.warn("Pengaturan situs tidak dapat dimuat:", error);
            }
        }
        updateProfile(siteSettings.content, siteSettings.contentEn);
        if (itemsResult.status === "rejected") throw itemsResult.reason;
        const items = itemsResult.value;
        if (!Array.isArray(items)) throw new Error("Format data portofolio tidak dikenali.");
        const publicItems = items
            .filter((item) => item && (item.kind === "experience" || item.kind === "certification"))
            .map((item) => localizePortfolioRecord(item, ["title", "organization", "category", "description"]));
        const ids = buildItemIds(publicItems);
        renderExperiences(publicItems, ids);
        renderSkills(publicItems, ids);
        renderCertifications(publicItems, ids);
        if (settingsUnavailable) {
            setStatus("Riwayat dimuat; pengaturan situs tidak tersedia, sehingga ringkasan memakai pengaturan bawaan.", "error");
        } else if (bilingualSettingsUnavailable) {
            setStatus("Riwayat dimuat. Pengaturan English belum tersedia; jalankan SUPABASE_BILINGUAL_MIGRATION.sql.", "info");
        } else {
            setStatus("Profil profesional diperbarui dari data publik portofolio.", "success");
            window.setTimeout(() => setStatus("", "success", true), 3500);
        }
    } catch (error) {
        console.error("Gagal memuat data resume:", error);
        updateProfile(siteSettings.content, siteSettings.contentEn);
        elements.experience.innerHTML = '<p class="empty-state">Riwayat pengalaman dan proyek tidak dapat dimuat saat ini.</p>';
        elements.skills.innerHTML = '<p class="empty-state">Bukti keahlian tidak dapat dimuat saat ini.</p>';
        elements.certifications.innerHTML = '<p class="empty-state">Sertifikasi tidak dapat dimuat saat ini.</p>';
        setStatus("Data terbaru belum dapat dimuat. Ringkasan memakai pengaturan bawaan; riwayat, bukti keahlian, dan sertifikasi belum ditampilkan.", "error");
    }
}

loadResume();
