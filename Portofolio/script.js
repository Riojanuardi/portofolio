import { analyzeSkills } from "./skill-analysis.js";
import { initializeLanguageSwitcher, translateText } from "./language.js";
import { fetchPortfolioData } from "./portfolio-api.js";
import {
    applySiteContent,
    DEFAULT_SITE_CONTENT,
    normalizeCredentialTitle,
    normalizeExperienceCategory,
    normalizeExperienceTitle,
    normalizePortfolioPeriod,
    normalizePortfolioText,
    localizePortfolioRecord,
    localizeSiteContent,
    normalizeProviderName,
    sortPortfolioExperiences
} from "./site-content.js";

const certificationLogos = {
    cisco: "img/Cisco.png",
    ruijie: "img/Ruijie.jpeg",
    fortinet: "img/Fortinet.png",
    ruckus: "img/Ruckus.png",
    mikrotik: "img/Mikrotik.png",
};
const experienceFilters = [
    { id: "networking", label: "Networking", keywords: ["network", "jaringan", "wireless", "routing", "switching"] },
    { id: "data-center", label: "Data Center", keywords: ["data center", "datacenter"] },
    { id: "security", label: "Security & SecOps", keywords: ["security", "cybersecurity", "cyber security", "secops", "firewall", "access control", "ise"] },
    { id: "training", label: "Pelatihan", keywords: ["training", "trainer", "pelatihan"] },
    { id: "website", label: "Website", keywords: ["website", "web management"] }
];
let experienceSearchQuery = "";
let selectedExperienceCategory = "all";
let workPreviewItems = [];
let currentWorkPreviewIndex = -1;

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

function isPDF(url, type) {
    return type === "pdf" || /\.pdf(?:[?#].*)?$/i.test(url || "");
}

function renderCertificate(item) {
    const url = item.certificate_url;
    const type = item.certificate_type;
    const pdf = isPDF(url, type);
    const title = normalizeCredentialTitle(item.title || "Sertifikasi");
    const label = `${title}${item.period ? ` · ${normalizePortfolioPeriod(item.period)}` : ""}`;
    if (!url) {
        return `<article class="certificate-item"><span class="certificate-item-copy">${escapeHTML(label)}<small>Bukti sertifikat belum diunggah</small></span></article>`;
    }

    return `
        <button class="certificate-item certificate-preview-trigger" type="button"
            data-preview-url="${escapeHTML(url)}" data-preview-type="${pdf ? "pdf" : "image"}"
            data-preview-title="${escapeHTML(title)}" aria-label="Lihat sertifikat ${escapeHTML(title)}">
            ${pdf
                ? '<span class="certificate-file-icon" aria-hidden="true">PDF</span>'
                : `<img src="${escapeHTML(url)}" alt="" loading="lazy">`}
            <span class="certificate-item-copy">${escapeHTML(label)}<small>Ketuk untuk melihat preview ↗</small></span>
        </button>`;
}

function renderSkills(items) {
    const container = document.querySelector(".skills-grid");
    if (!container) return;

    const skills = analyzeSkills(items);
    if (!skills.length) {
        container.innerHTML = '<p class="skills-empty">Tambahkan pengalaman atau sertifikasi agar area skill dapat dianalisis.</p>';
        return;
    }

    container.innerHTML = skills.map((skill, index) => {
        return `
            <article class="skill-card reveal-on-scroll">
                <span class="skill-index">${String(index + 1).padStart(2, "0")}</span>
                <span class="skill-symbol" aria-hidden="true">${skill.symbol}</span>
                <h3>${escapeHTML(skill.title)}</h3>
                <p>Bukti relevan yang tercantum di portofolio:</p>
                <ul class="skill-evidence" aria-label="Bukti terkait ${escapeHTML(skill.title)}">
                    <li><strong>${skill.experienceCount}</strong><span>pengalaman</span></li>
                    <li><strong>${skill.certificationCount}</strong><span>sertifikasi</span></li>
                </ul>
            </article>`;
    }).join("");
}

function normalizeSearchValue(value = "") {
    return String(value).normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function applyExperienceFilters() {
    const cards = Array.from(document.querySelectorAll(".experience-card"));
    let visibleCount = 0;
    cards.forEach((card) => {
        const searchText = normalizeSearchValue(card.dataset.search || card.textContent);
        const categories = card.dataset.categories || getExperienceFilterIds({ title: card.textContent }).join(" ");
        const categoryMatch = selectedExperienceCategory === "all"
            || categories.split(/\s+/).includes(selectedExperienceCategory);
        const visible = categoryMatch && searchText.includes(experienceSearchQuery);
        card.hidden = !visible;
        if (visible) visibleCount += 1;
    });

    const resultCount = document.getElementById("experience-results-count");
    if (resultCount) {
        resultCount.textContent = translateText(experienceSearchQuery || selectedExperienceCategory !== "all"
            ? `${visibleCount} dari ${cards.length} pengalaman ditampilkan.`
            : `${cards.length} pengalaman tersedia.`);
    }
}

function setupExperienceSearch() {
    const input = document.getElementById("experience-search-input");
    const clearButton = document.getElementById("clear-experience-search");
    if (!input || !clearButton) return;

    input.addEventListener("input", () => {
        experienceSearchQuery = normalizeSearchValue(input.value);
        clearButton.hidden = !input.value;
        applyExperienceFilters();
    });
    clearButton.addEventListener("click", () => {
        input.value = "";
        experienceSearchQuery = "";
        clearButton.hidden = true;
        applyExperienceFilters();
        input.focus();
    });
    applyExperienceFilters();
}

function getExperienceFilterIds(item) {
    const text = [
        item.title,
        item.organization,
        item.description,
        item.category
    ].join(" ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

    return experienceFilters
        .filter((filter) => filter.keywords.some((keyword) => text.includes(keyword)))
        .map((filter) => filter.id);
}

function renderExperienceFilters(items) {
    const filters = document.getElementById("experience-filters");
    if (!filters) return;

    const availableFilters = experienceFilters
        .map((filter) => ({
            ...filter,
            count: items.filter((item) => getExperienceFilterIds(item).includes(filter.id)).length
        }))
        .filter((filter) => filter.count);
    if (items.length < 2 || !availableFilters.length) {
        filters.hidden = true;
        return;
    }

    filters.innerHTML = [
        `<button class="experience-filter is-active" type="button" data-filter="all" aria-pressed="true">Semua <span>${items.length}</span></button>`,
        ...availableFilters.map((filter) => `
            <button class="experience-filter" type="button" data-filter="${filter.id}" aria-pressed="false">
                ${escapeHTML(filter.label)} <span>${filter.count}</span>
            </button>`)
    ].join("");
    filters.hidden = false;
    filters.onclick = (event) => {
        const button = event.target.closest("button[data-filter]");
        if (!button) return;

        const selectedFilter = button.dataset.filter;
        filters.querySelectorAll(".experience-filter").forEach((filterButton) => {
            const isSelected = filterButton === button;
            filterButton.classList.toggle("is-active", isSelected);
            filterButton.setAttribute("aria-pressed", String(isSelected));
        });
        selectedExperienceCategory = selectedFilter;
        applyExperienceFilters();
    };
}

function renderExperiences(items) {
    const container = document.querySelector(".experience-grid");
    if (!container) return;

    const experiences = sortPortfolioExperiences(items
        .filter((item) => item.kind === "experience")
        .map((item) => localizePortfolioRecord(item, ["title", "organization", "category", "description"])));
    container.innerHTML = experiences.map((item) => {
        const categories = getExperienceFilterIds(item);
        const description = normalizePortfolioText(item.description);
        const normalizedDescription = description.normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/\s+/g, " ")
            .toLowerCase();
        const title = normalizeExperienceTitle(item.title, item.organization, description);
        const organization = normalizePortfolioText(item.organization);
        const category = normalizeExperienceCategory(item.category);
        const period = normalizePortfolioPeriod(item.period);
        const normalizedTitle = title.normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/\s+/g, " ")
            .toLowerCase();
        const responsibilities = description
            .split(/\s+-\s+|\r?\n+|\s+(?=\d+\.\s)/)
            .map((part) => part.trim().replace(/^[-•]\s*/, ""))
            .filter((part) => part.replace(/^\d+\.\s*/, "").trim());
        const hasDetails = responsibilities.length > 1;
        const summary = hasDetails && !/^\d+\.\s/.test(responsibilities[0])
            ? responsibilities.shift()
            : "";
        const normalizedSummary = summary.normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/\s+/g, " ")
            .toLowerCase();
        const descriptionHTML = hasDetails
            ? `${summary && normalizedSummary !== normalizedTitle ? `<p class="experience-summary">${escapeHTML(summary)}</p>` : ""}
                <details class="experience-more">
                    <summary>Lihat ruang lingkup pekerjaan <span aria-hidden="true">＋</span></summary>
                    <ul>${responsibilities.map((responsibility) => `<li>${escapeHTML(responsibility.replace(/^\d+\.\s*/, ""))}</li>`).join("")}</ul>
                </details>`
            : description && normalizedDescription !== normalizedTitle
                ? `<p class="experience-summary">${escapeHTML(description)}</p>`
                : "";

        return `
            <article class="experience-card reveal-on-scroll" data-categories="${categories.join(" ")}"
                data-search="${escapeHTML([organization, title, period, category, description].filter(Boolean).join(" "))}">
                <div class="experience-card-heading">
                    <div class="company-logo">
                        ${item.image_url ? `<img src="${escapeHTML(item.image_url)}" alt="Logo ${escapeHTML(organization || title)}" loading="lazy">` : ""}
                    </div>
                    <div class="experience-title">
                        ${organization ? `<p class="experience-organization">${escapeHTML(organization)}</p>` : ""}
                        <h3>${escapeHTML(title)}</h3>
                    </div>
                </div>
                <div class="experience-meta"><span>${escapeHTML(period)}</span><span>${escapeHTML(category)}</span></div>
                ${descriptionHTML ? `<div class="experience-description">${descriptionHTML}</div>` : ""}
            </article>`;
    }).join("");
    renderExperienceFilters(items);
    const count = document.getElementById("experience-count");
    if (count) count.textContent = String(experiences.length);
}

function applyWorkMediaFilters() {
    const cards = Array.from(document.querySelectorAll(".work-media-card"));
    const query = normalizeSearchValue(document.getElementById("work-media-search")?.value);
    const mediaType = document.getElementById("work-media-type")?.value || "all";
    const category = document.getElementById("work-media-category")?.value || "all";
    let visibleCount = 0;

    cards.forEach((card) => {
        const categories = card.dataset.categories.split(/\s+/).filter(Boolean);
        const visible = normalizeSearchValue(card.dataset.search).includes(query)
            && (mediaType === "all" || card.dataset.mediaType === mediaType)
            && (category === "all" || categories.includes(category));
        card.hidden = !visible;
        if (visible) visibleCount += 1;
    });

    const resultCount = document.getElementById("work-media-results-count");
    const emptyState = document.getElementById("work-media-empty");
    if (resultCount) resultCount.textContent = translateText(`${visibleCount} dari ${cards.length} dokumentasi ditampilkan.`);
    if (emptyState) emptyState.hidden = visibleCount > 0;
}

function setupWorkMediaExplorer() {
    ["work-media-search", "work-media-type", "work-media-category"].forEach((id) => {
        const control = document.getElementById(id);
        if (control) {
            control.addEventListener(control.tagName === "INPUT" ? "input" : "change", applyWorkMediaFilters);
        }
    });
}

function renderWorkMedia(items, experiences) {
    const section = document.getElementById("work-showcase");
    const container = document.getElementById("work-media-grid");
    if (!section || !container) return;
    if (!items.length) {
        container.replaceChildren();
        section.hidden = true;
        return;
    }

    section.hidden = false;
    workPreviewItems = items.map((entry) => {
        const item = localizePortfolioRecord(entry, ["title", "caption", "alt_text"]);
        const media = {
            ...item,
            title: normalizePortfolioText(item.title),
            caption: normalizePortfolioText(item.caption),
            alt_text: normalizePortfolioText(item.alt_text)
        };
        const experience = experiences.find((item) => String(item.id) === String(media.experience_id));
        return {
            media,
            experienceLabel: experience
                ? [experience.organization, experience.title].filter(Boolean).join(" · ")
                : "",
            categories: experience ? getExperienceFilterIds(experience) : []
        };
    });

    const categorySelect = document.getElementById("work-media-category");
    if (categorySelect) {
        const availableCategories = experienceFilters.filter((filter) =>
            workPreviewItems.some((item) => item.categories.includes(filter.id)));
        categorySelect.innerHTML = [
            '<option value="all">Semua bidang</option>',
            ...availableCategories.map((filter) => `<option value="${filter.id}">${escapeHTML(filter.label)}</option>`)
        ].join("");
    }

    container.innerHTML = workPreviewItems.map(({ media, experienceLabel, categories }, index) => {
        const { title, caption } = media;
        const asset = media.media_type === "video"
            ? `<video controls playsinline preload="metadata" aria-label="${escapeHTML(media.alt_text)}"><source src="${escapeHTML(media.media_url)}"></video>`
            : `<img src="${escapeHTML(media.media_url)}" alt="${escapeHTML(media.alt_text)}" loading="lazy">`;
        return `
            <article class="work-media-card" data-media-type="${media.media_type === "video" ? "video" : "image"}"
                data-categories="${categories.join(" ")}"
                data-search="${escapeHTML([experienceLabel, title, caption, media.alt_text].filter(Boolean).join(" "))}">
                <div class="work-media-asset">${asset}</div>
                <div class="work-media-copy">
                    ${experienceLabel ? `<p class="work-media-project">${escapeHTML(experienceLabel)}</p>` : ""}
                    <h4>${escapeHTML(title)}</h4>
                    ${caption ? `<p>${escapeHTML(caption)}</p>` : ""}
                    <button class="work-media-open" type="button" data-work-preview="${index}"
                        aria-label="Buka dokumentasi ${escapeHTML(title)} ukuran penuh">Lihat ukuran penuh ↗</button>
                </div>
            </article>`;
    }).join("");
    applyWorkMediaFilters();
}

function renderCertifications(items, providers = []) {
    const container = document.querySelector(".certification-brands");
    const details = document.querySelector(".certification-details");
    if (!container || !details) return;
    items = items.map((item) => localizePortfolioRecord(item, ["title", "description"]));
    if (!items.length && !providers.length) {
        container.innerHTML = "";
        details.innerHTML = "";
        const count = document.getElementById("certification-count");
        if (count) count.textContent = "0";
        const providerCount = document.getElementById("provider-count");
        if (providerCount) providerCount.textContent = "0";
        return;
    }

    const entries = providers.map((provider, index) => {
        const certificates = items.filter((item) => item.provider_id === provider.id
            || (!item.provider_id && item.organization?.toLowerCase() === provider.name.toLowerCase()));
        return { ...provider, certificates, panelId: `cert-dynamic-${index}` };
    });
    const providerNames = new Set(entries.map((provider) => provider.name.toLowerCase()));
    const unlistedGroups = new Map();
    items.filter((item) => !providerNames.has((item.organization || "").toLowerCase())
        && !providers.some((provider) => provider.id === item.provider_id))
        .forEach((item) => {
            const name = item.organization || "Lainnya";
            if (!unlistedGroups.has(name)) unlistedGroups.set(name, []);
            unlistedGroups.get(name).push(item);
        });
    [...unlistedGroups].forEach(([name, certificates], index) => {
        entries.push({ id: `legacy-${index}`, name, logo_url: "", certificates, panelId: `cert-dynamic-${entries.length}` });
    });

    container.innerHTML = entries.map((provider) => {
        const providerName = normalizeProviderName(provider.name);
        const image = provider.logo_url
            || provider.certificates.find((item) => item.logo_url)?.logo_url
            || certificationLogos[provider.name.toLowerCase().replace(/[^a-z]/g, "")]
            || "";
        return `
            <button class="certification-brand reveal-on-scroll" type="button" data-cert="${provider.panelId}"
                aria-expanded="false" aria-controls="${provider.panelId}">
                ${image ? `<img src="${escapeHTML(image)}" alt="" loading="lazy">` : ""}
                <span>${escapeHTML(providerName)}</span><span class="brand-arrow" aria-hidden="true">↗</span>
            </button>`;
    }).join("");

    details.innerHTML = entries.map((provider) => `
        <div class="certification-list" id="${provider.panelId}" hidden>
            <h3>${escapeHTML(normalizeProviderName(provider.name))}</h3>
            <div class="certificate-grid">
                ${provider.certificates.length
                    ? provider.certificates.map(renderCertificate).join("")
                    : '<p class="empty-state">Sertifikasi dari penyedia ini akan ditampilkan di sini.</p>'}
            </div>
        </div>`).join("");

    const count = document.getElementById("certification-count");
    if (count) count.textContent = String(items.length);
    const providerCount = document.getElementById("provider-count");
    if (providerCount) providerCount.textContent = String(entries.length);
}

function httpUrl(value) {
    if (!value) return "";
    try {
        const url = new URL(value);
        const isSupabaseDashboard = url.hostname.toLowerCase() === "supabase.com"
            && url.pathname.toLowerCase().startsWith("/dashboard/");
        return ["http:", "https:"].includes(url.protocol)
            && !url.username
            && !url.password
            && !isSupabaseDashboard
            ? url.href
            : "";
    } catch {
        return "";
    }
}

function applyPartnerFilters() {
    const cards = Array.from(document.querySelectorAll(".partner-card"));
    const query = normalizeSearchValue(document.getElementById("partner-search-input")?.value);
    const category = normalizeSearchValue(document.getElementById("partner-category-filter")?.value || "all");
    let visibleCount = 0;

    cards.forEach((card) => {
        const categoryMatch = category === "all" || normalizeSearchValue(card.dataset.category) === category;
        const visible = categoryMatch && normalizeSearchValue(card.dataset.search).includes(query);
        card.hidden = !visible;
        if (visible) visibleCount += 1;
    });

    const count = document.getElementById("partner-count");
    const empty = document.getElementById("partner-empty");
    if (count) count.textContent = translateText(`${visibleCount} dari ${cards.length} mitra ditampilkan`);
    if (empty && cards.length) {
        empty.textContent = translateText("Tidak ada mitra yang cocok. Coba ubah kata kunci atau bidang.");
        empty.hidden = visibleCount > 0;
    }
}

function renderPartners(items) {
    const container = document.getElementById("partner-grid");
    if (!container) return;
    const directory = container.closest(".partner-directory");
    const tools = document.getElementById("partner-tools");
    const empty = document.getElementById("partner-empty");
    if (directory) directory.hidden = false;
    items = items.map((item) => localizePortfolioRecord(item, ["category", "description"]));
    if (!items.length) {
        if (tools) tools.hidden = true;
        container.replaceChildren();
        const count = document.getElementById("partner-count");
        if (count) count.textContent = translateText("Belum ada mitra aktif");
        if (empty) {
            empty.textContent = translateText("Belum ada mitra yang dipublikasikan. Profil dan situs mitra akan tampil di sini setelah diaktifkan di spreadsheet.");
            empty.hidden = false;
        }
        return;
    }
    if (tools) tools.hidden = false;
    if (empty) empty.hidden = true;

    const categoryFilter = document.getElementById("partner-category-filter");
    if (categoryFilter) {
        const categories = [...new Set(items.map((partner) => partner.category?.trim()).filter(Boolean))];
        categoryFilter.replaceChildren(
            new Option("Semua bidang", "all"),
            ...categories.map((category) => new Option(category, category))
        );
    }

    container.innerHTML = items.map((partner, index) => {
        const logo = partner.logo_url
            ? `<img src="${escapeHTML(partner.logo_url)}" alt="" loading="lazy">`
            : `<span class="partner-logo-fallback" aria-hidden="true">${escapeHTML(partner.name.slice(0, 1).toUpperCase())}</span>`;
        const website = httpUrl(partner.website_url);
        const delay = Math.min(index, 6) * 65;
        const searchText = [partner.name, partner.category, partner.description].filter(Boolean).join(" ");
        return `
            <article class="partner-card" style="--partner-delay:${delay}ms"
                data-search="${escapeHTML(searchText)}" data-category="${escapeHTML(partner.category || "")}">
                <div class="partner-card-top">
                    ${logo}
                    <div class="partner-card-copy">
                        ${partner.category ? `<small>${escapeHTML(partner.category)}</small>` : '<small>Kolaborator</small>'}
                        <strong>${escapeHTML(partner.name)}</strong>
                    </div>
                </div>
                ${partner.description ? `<p class="partner-card-description">${escapeHTML(partner.description)}</p>` : ""}
                ${website
                    ? `<a class="partner-website-link" href="${escapeHTML(website)}" target="_blank" rel="noopener noreferrer" aria-label="Kunjungi situs resmi ${escapeHTML(partner.name)}">Kunjungi situs mitra <span aria-hidden="true">↗</span></a>`
                    : partner.website_url ? "" : '<span class="partner-website-missing">Situs resmi belum dicantumkan</span>'}
            </article>`;
    }).join("");
    applyPartnerFilters();
}

function enableRevealAnimations() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.body.classList.add("motion-ready");
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

    document.querySelectorAll(
    ".section-heading, .about-grid, .about-focus-card, .experience-filters, .skill-card, .experience-card, .work-media-card, .certification-brand, .network-clarity, .service-card, .service-process, .partnership-purpose, .partnership-sector, .partnership-step, .partnership-value-card, .partner-directory, .partnership-invite, .contact-panel"
    ).forEach((target, index) => {
        target.classList.add("reveal-on-scroll");
        target.style.transitionDelay = `${Math.min(index % 6, 4) * 70}ms`;
        revealObserver.observe(target);
    });
}

function enableScrollEffects() {
    const progressBar = document.getElementById("scroll-progress-bar");
    const backToTop = document.getElementById("back-to-top-floating");
    if (!progressBar && !backToTop) return;

    let updateScheduled = false;
    const update = () => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0
            ? Math.min(100, Math.max(0, window.scrollY / scrollableHeight * 100))
            : 0;
        if (progressBar) progressBar.style.transform = `scaleX(${progress / 100})`;
        if (backToTop) backToTop.hidden = window.scrollY < 520;
        updateScheduled = false;
    };
    const scheduleUpdate = () => {
        if (updateScheduled) return;
        updateScheduled = true;
        window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    update();
}

function enableCardPointerEffects() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches
        || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const cardSelector = ".about-focus-card, .experience-card, .work-media-card, .skill-card";
    let activeCard = null;
    let pointerFrame = 0;
    let pointerEvent = null;
    const resetCard = () => {
        if (!activeCard) return;
        activeCard.style.removeProperty("--card-pointer-x");
        activeCard.style.removeProperty("--card-pointer-y");
        activeCard.classList.remove("card-pointer-active");
        activeCard = null;
        pointerEvent = null;
    };

    document.addEventListener("pointermove", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const card = target?.closest(cardSelector);
        if (!card || event.pointerType !== "mouse") {
            resetCard();
            return;
        }
        if (activeCard && activeCard !== card) resetCard();
        activeCard = card;
        pointerEvent = event;
        if (pointerFrame) return;

        pointerFrame = window.requestAnimationFrame(() => {
            pointerFrame = 0;
            if (!activeCard || !pointerEvent) return;
            const bounds = activeCard.getBoundingClientRect();
            const x = Math.min(1, Math.max(0, (pointerEvent.clientX - bounds.left) / bounds.width));
            const y = Math.min(1, Math.max(0, (pointerEvent.clientY - bounds.top) / bounds.height));
            activeCard.style.setProperty("--card-pointer-x", `${x * 100}%`);
            activeCard.style.setProperty("--card-pointer-y", `${y * 100}%`);
            activeCard.classList.add("card-pointer-active");
        });
    }, { passive: true });
    document.addEventListener("pointerleave", resetCard);
}

document.addEventListener("DOMContentLoaded", async () => {
    const menuToggle = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".nav-links");
    const year = document.getElementById("current-year");
    const logoMotion = document.querySelector(".logo-motion-video");

    if (year) year.textContent = String(new Date().getFullYear());
    enableScrollEffects();
    enableCardPointerEffects();
    if (logoMotion && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        logoMotion.pause();
    }
    applySiteContent(DEFAULT_SITE_CONTENT);
    setupExperienceSearch();
    setupWorkMediaExplorer();
    document.getElementById("partner-search-input")?.addEventListener("input", applyPartnerFilters);
    document.getElementById("partner-category-filter")?.addEventListener("change", applyPartnerFilters);

    if (menuToggle && navigation) {
        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!isOpen));
            menuToggle.setAttribute("aria-label", isOpen ? "Buka navigasi" : "Tutup navigasi");
            navigation.classList.toggle("is-open", !isOpen);
        });

        navigation.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.setAttribute("aria-label", "Buka navigasi");
                navigation.classList.remove("is-open");
            });
        });
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Buka navigasi");
            navigation.classList.remove("is-open");
            menuToggle.focus();
        });
    }

    try {
        const { items, providers, settings, partners, workMedia } = await fetchPortfolioData();
        applySiteContent(localizeSiteContent(settings.content || DEFAULT_SITE_CONTENT, settings.content_en));
        const localizedItems = items.map((item) =>
            localizePortfolioRecord(item, ["title", "organization", "category", "description"]));
        renderSkills(localizedItems);
        const experiences = localizedItems.filter((item) => item.kind === "experience");
        renderExperiences(experiences);
        renderWorkMedia(workMedia, experiences);
        renderCertifications(localizedItems.filter((item) => item.kind === "certification"), providers);
        renderPartners(partners);
    } catch (error) {
        console.error("Gagal memuat data portofolio dari Google Sheets:", error);
        const status = document.getElementById("portfolio-data-status");
        if (status) {
            status.hidden = false;
            status.textContent = translateText("Data terbaru belum dapat dimuat. Konten bawaan ditampilkan; periksa koneksi Google Sheets dan konfigurasi Cloudflare.");
        }
    }

    const certificationButtons = document.querySelectorAll(".certification-brand");
    const certificationPanels = document.querySelectorAll(".certification-list");

    certificationButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const panel = document.getElementById(button.getAttribute("aria-controls"));
            const shouldOpen = button.getAttribute("aria-expanded") !== "true";

            certificationButtons.forEach((item) => item.setAttribute("aria-expanded", "false"));
            certificationPanels.forEach((item) => {
                item.hidden = true;
            });

            if (panel && shouldOpen) {
                button.setAttribute("aria-expanded", "true");
                panel.hidden = false;
            }
        });
    });

    const viewer = document.getElementById("certificate-viewer");
    const viewerImage = document.getElementById("certificate-viewer-image");
    const viewerPDF = document.getElementById("certificate-viewer-pdf");
    const viewerVideo = document.getElementById("certificate-viewer-video");
    const viewerOpen = document.getElementById("certificate-viewer-open");
    const viewerTitle = document.getElementById("certificate-viewer-title");
    const viewerCaption = document.getElementById("certificate-viewer-caption");
    const workViewerNavigation = document.querySelector(".work-viewer-navigation");
    const workViewerPosition = document.getElementById("work-viewer-position");

    const resetViewerMedia = () => {
        viewerVideo.pause();
        viewerVideo.removeAttribute("src");
        viewerVideo.load();
    };
    const resetViewerOpenLink = () => {
        viewerOpen.removeAttribute("href");
        viewerOpen.hidden = true;
    };
    const closeViewer = () => {
        if (viewer.open) viewer.close();
        resetViewerMedia();
        resetViewerOpenLink();
    };

    const showWorkPreview = (index) => {
        const entry = workPreviewItems[index];
        if (!entry || !viewer) return;

        currentWorkPreviewIndex = index;
        const { media, experienceLabel } = entry;
        const isVideo = media.media_type === "video";
        const mediaUrl = media.media_url;
        viewerTitle.textContent = media.title || "Dokumentasi pekerjaan";
        viewerImage.hidden = isVideo;
        viewerPDF.hidden = true;
        viewerVideo.hidden = !isVideo;
        resetViewerMedia();
        viewerPDF.removeAttribute("src");
        if (isVideo) {
            viewerImage.removeAttribute("src");
            viewerVideo.src = mediaUrl;
            viewerVideo.load();
        } else {
            viewerVideo.removeAttribute("src");
            viewerImage.src = mediaUrl;
            viewerImage.alt = media.alt_text || media.title || "Dokumentasi pekerjaan";
        }

        const caption = [experienceLabel, media.caption].filter(Boolean).join(" — ");
        viewerCaption.textContent = caption;
        viewerCaption.hidden = !caption;
        viewerOpen.href = mediaUrl;
        viewerOpen.hidden = false;
        viewerOpen.textContent = "Buka file asli ↗";
        workViewerNavigation.hidden = false;

        const visibleIndices = Array.from(document.querySelectorAll(".work-media-card:not([hidden]) [data-work-preview]"))
            .map((button) => Number(button.dataset.workPreview));
        const position = visibleIndices.indexOf(index);
        workViewerPosition.textContent = `${position >= 0 ? position + 1 : 1} / ${visibleIndices.length || 1}`;
        if (!viewer.open) viewer.showModal();
    };

    document.querySelector(".certification-details")?.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-preview-url]");
        if (!trigger || !viewer) return;

        const url = trigger.dataset.previewUrl;
        const isPDF = trigger.dataset.previewType === "pdf";
        viewerTitle.textContent = trigger.dataset.previewTitle || "Preview sertifikat";
        viewerOpen.href = url;
        viewerOpen.hidden = false;
        viewerOpen.textContent = "Buka file di tab baru ↗";
        viewerCaption.hidden = true;
        workViewerNavigation.hidden = true;
        resetViewerMedia();
        viewerVideo.hidden = true;
        viewerImage.hidden = isPDF;
        viewerPDF.hidden = !isPDF;
        if (isPDF) {
            viewerPDF.src = url;
            viewerImage.removeAttribute("src");
        } else {
            viewerImage.src = url;
            viewerPDF.removeAttribute("src");
        }
        viewer.showModal();
    });

    document.getElementById("work-media-grid")?.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-work-preview]");
        if (trigger) showWorkPreview(Number(trigger.dataset.workPreview));
    });

    const navigateWorkPreview = (direction) => {
        const visibleIndices = Array.from(document.querySelectorAll(".work-media-card:not([hidden]) [data-work-preview]"))
            .map((button) => Number(button.dataset.workPreview));
        if (!visibleIndices.length) return;
        const currentPosition = visibleIndices.indexOf(currentWorkPreviewIndex);
        const nextPosition = currentPosition < 0
            ? 0
            : (currentPosition + direction + visibleIndices.length) % visibleIndices.length;
        showWorkPreview(visibleIndices[nextPosition]);
    };
    document.getElementById("work-viewer-previous")?.addEventListener("click", () => navigateWorkPreview(-1));
    document.getElementById("work-viewer-next")?.addEventListener("click", () => navigateWorkPreview(1));

    viewer?.addEventListener("keydown", (event) => {
        if (workViewerNavigation.hidden) return;
        if (event.key === "Escape") {
            event.preventDefault();
            closeViewer();
            return;
        }
        if (event.key === "ArrowLeft") navigateWorkPreview(-1);
        if (event.key === "ArrowRight") navigateWorkPreview(1);
    });
    viewer?.addEventListener("cancel", (event) => {
        event.preventDefault();
        closeViewer();
    });
    viewer?.querySelector(".viewer-close").addEventListener("click", closeViewer);
    viewer?.addEventListener("click", (event) => {
        if (event.target === viewer) closeViewer();
    });

    enableRevealAnimations();
});
