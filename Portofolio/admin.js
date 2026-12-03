import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js";
import { analyzeSkills } from "./skill-analysis.js";
import { initializeLanguageSwitcher, translateText } from "./language.js";
import { DEFAULT_SITE_CONTENT, parsePortfolioPeriod } from "./site-content.js";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_FILE_SIZE = 50 * 1024 * 1024;
const allowedFileTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf", "video/mp4", "video/webm"]);
const certificationLogos = {
    cisco: "img/Cisco.png",
    ruijie: "img/Ruijie.jpeg",
    fortinet: "img/Fortinet.png",
    ruckus: "img/Ruckus.png",
    mikrotik: "img/Mikrotik.png"
};
const settingsGroups = [
    { title: "Beranda dan menu", keys: ["name", "eyebrow", "role", "metaDescription", "heroDescription", "heroFocus", "visualCaption", "visualNoteTitle", "visualNoteText", "heroContactLabel", "heroExperienceLabel", "heroExperienceStatLabel", "heroCertificationStatLabel", "heroProviderStatLabel", "scrollCue", "navAbout", "navSkills", "navExperience", "navCertifications", "navPartnership", "navContact"] },
    { title: "Tentang saya", keys: ["aboutEyebrow", "aboutTitle", "aboutParagraphs", "aboutLinkLabel", "aboutLinkUrl"] },
    { title: "Keahlian, pengalaman, dan sertifikasi", keys: ["skillsEyebrow", "skillsTitle", "skillsDescription", "skillsNote", "skillsDisclaimer", "experienceEyebrow", "experienceTitle", "experienceDescription", "certificationEyebrow", "certificationTitle", "certificationDescription", "certificationNote"] },
    { title: "Kemitraan", keys: ["partnershipEyebrow", "partnershipTitle", "partnershipDescription"] },
    { title: "Kontak dan sosial", keys: ["contactEyebrow", "contactTitle", "contactDescription", "contactButtonLabel", "contactSocialTitle", "whatsappUrl", "socialLinks", "footerTagline", "footerBackToTop"] }
];
const settingLabels = {
    name: "Nama", eyebrow: "Status / eyebrow", role: "Profesi", metaDescription: "Deskripsi untuk mesin pencari", heroDescription: "Deskripsi beranda", heroFocus: "Fokus (satu per baris)",
    visualCaption: "Caption foto", visualNoteTitle: "Judul catatan", visualNoteText: "Isi catatan", heroContactLabel: "Teks tombol WhatsApp",
    heroExperienceLabel: "Teks tombol pengalaman", heroExperienceStatLabel: "Label statistik pengalaman",
    heroCertificationStatLabel: "Label statistik sertifikasi", heroProviderStatLabel: "Label statistik penyedia",
    scrollCue: "Teks petunjuk gulir", portraitUrl: "URL foto profil", navAbout: "Menu Tentang", navSkills: "Menu Keahlian",
    navExperience: "Menu Pengalaman", navCertifications: "Menu Sertifikasi", navPartnership: "Menu Kemitraan",
    navContact: "Menu Kontak", aboutEyebrow: "Penanda bagian",
    aboutTitle: "Judul tentang", aboutParagraphs: "Paragraf tentang (satu per baris)", aboutLinkLabel: "Teks tautan profil",
    aboutLinkUrl: "URL profil", skillsEyebrow: "Penanda bagian", skillsTitle: "Judul keahlian", skillsDescription: "Deskripsi keahlian",
    skillsNote: "Catatan bukti keahlian", skillsDisclaimer: "Keterangan bukti keahlian", experienceEyebrow: "Penanda bagian",
    experienceTitle: "Judul pengalaman", experienceDescription: "Deskripsi pengalaman", certificationEyebrow: "Penanda bagian",
    certificationTitle: "Judul sertifikasi", certificationDescription: "Deskripsi sertifikasi", certificationNote: "Catatan sertifikasi",
    partnershipEyebrow: "Penanda bagian kemitraan", partnershipTitle: "Judul kemitraan",
    partnershipDescription: "Deskripsi kemitraan",
    contactEyebrow: "Penanda bagian", contactTitle: "Judul kontak", contactDescription: "Deskripsi kontak",
    contactButtonLabel: "Teks tombol WhatsApp", contactSocialTitle: "Judul tautan sosial", footerTagline: "Teks footer",
    footerBackToTop: "Teks tombol kembali ke atas", whatsappUrl: "Link WhatsApp",
    socialLinks: "Tautan sosial (Nama | URL; email: Email | mailto:alamat@domain.com)"
};
const state = {
    client: null,
    items: [],
    workMedia: [],
    workMediaAvailable: false,
    providers: [],
    partners: [],
    submissions: [],
    settings: { ...DEFAULT_SITE_CONTENT },
    persistedSettings: { ...DEFAULT_SITE_CONTENT },
    settingsEn: {},
    bilingualAvailable: false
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

function mergeEnglishTranslations(existing, values) {
    const translations = { ...(existing?.translations || {}) };
    const english = { ...(translations.en || {}) };
    Object.entries(values).forEach(([field, value]) => {
        const text = String(value || "").trim();
        if (text) english[field] = text;
        else delete english[field];
    });
    if (Object.keys(english).length) translations.en = english;
    else delete translations.en;
    return translations;
}

function suggestedEnglish(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    const translated = translateText(value, "en");
    return translated === value ? "" : translated;
}

function isMissingBilingualColumn(error, column = "") {
    return ["42703", "PGRST204"].includes(error?.code)
        && (!column || new RegExp(`\\b${column}\\b`, "i").test(error?.message || ""));
}

function setBilingualFieldsEnabled(enabled) {
    document.querySelectorAll(
        '#item-form [id$="-en"], #work-media-form [id$="-en"], #partner-form [id$="-en"], #site-settings-fields [name^="en_"]'
    ).forEach((control) => {
        control.disabled = !enabled;
    });
    const hint = document.getElementById("bilingual-migration-hint");
    if (hint) hint.hidden = enabled;
}

function setStatus(message, kind = "info") {
    const status = document.getElementById("admin-status");
    status.textContent = translateText(message);
    status.dataset.kind = kind;
    status.hidden = !message;
}

function toggleDashboard(isSignedIn) {
    document.getElementById("login-panel").hidden = isSignedIn;
    document.getElementById("dashboard").hidden = !isSignedIn;
}

function imageObjectPath(publicUrl) {
    const marker = "/storage/v1/object/public/portfolio-assets/";
    const index = publicUrl?.indexOf(marker) ?? -1;
    return index === -1 ? null : decodeURIComponent(publicUrl.slice(index + marker.length));
}

function storageObjectReference(publicUrl) {
    const match = publicUrl?.match(/\/storage\/v1\/object\/public\/(portfolio-assets|portfolio-videos)\/(.+)$/);
    if (!match) return null;
    return { bucket: match[1], path: decodeURIComponent(match[2]) };
}

async function removeStoredUrls(urls) {
    const grouped = new Map();
    urls.map(storageObjectReference).filter(Boolean).forEach(({ bucket, path }) => {
        grouped.set(bucket, [...(grouped.get(bucket) || []), path]);
    });
    for (const [bucket, paths] of grouped) {
        const { error } = await state.client.storage.from(bucket).remove(paths);
        if (error) throw error;
    }
}

function certificateUrl(item) {
    return item.certificate_url;
}

function certificateType(item) {
    return item.certificate_type || item.image_type || "image";
}

function displayImage(item) {
    if (item.kind !== "certification") return item.image_url;
    return item.logo_url
        || state.providers.find((provider) => provider.id === item.provider_id)?.logo_url
        || certificationLogos[(item.organization || "").toLowerCase().replace(/[^a-z]/g, "")]
        || null;
}

function assetPaths(item) {
    return [item?.image_url, item?.logo_url, item?.certificate_url]
        .map(imageObjectPath)
        .filter(Boolean);
}

function renderItems() {
    const list = document.getElementById("item-list");
    const filter = document.getElementById("kind-filter").value;
    const query = document.getElementById("item-search").value.trim().toLowerCase();
    const visibleItems = state.items.filter((item) => {
        const matchesKind = filter === "all" || item.kind === filter;
        const searchable = [item.title, item.organization, item.description, item.period, item.category].filter(Boolean).join(" ").toLowerCase();
        return matchesKind && (!query || searchable.includes(query));
    });
    document.getElementById("provider-list").addEventListener("click", (event) => {
        const editButton = event.target.closest("[data-provider-edit]");
        const deleteButton = event.target.closest("[data-provider-delete]");
        if (editButton) beginProviderEdit(editButton.dataset.providerEdit);
        if (deleteButton) deleteProvider(deleteButton.dataset.providerDelete);
    });

    document.getElementById("provider-logo").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX_FILE_SIZE) {
            event.target.value = "";
            setStatus("Logo brand harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "error");
            return;
        }
        document.getElementById("remove-provider-logo").checked = false;
        setAssetPreview(URL.createObjectURL(file), "image", "provider-logo-preview", "provider-logo-preview-image");
    });
    document.getElementById("remove-provider-logo").addEventListener("change", (event) => {
        document.getElementById("provider-logo").disabled = event.target.checked;
        document.getElementById("provider-logo-preview").hidden = event.target.checked;
    });
    document.getElementById("item-total").textContent = `${visibleItems.length} dari ${state.items.length} item`;
    document.getElementById("experience-total").textContent = String(state.items.filter((item) => item.kind === "experience").length);
    document.getElementById("certification-total").textContent = String(state.items.filter((item) => item.kind === "certification").length);
    document.getElementById("skill-total").textContent = String(analyzeSkills(state.items).length);

    if (!visibleItems.length) {
        list.innerHTML = '<p class="empty-state">Belum ada konten pada kategori ini. Tambahkan melalui editor.</p>';
        return;
    }

    list.innerHTML = visibleItems.map((item, index) => {
        const thumbnail = displayImage(item);
        const previewUrl = item.kind === "certification" ? certificateUrl(item) : item.image_url;
        const previewType = item.kind === "certification" ? certificateType(item) : item.image_type;
        const previewIsPDF = previewType === "pdf" || /\.pdf(?:[?#].*)?$/i.test(previewUrl || "");
        return `
            <article class="admin-item admin-animate-in" style="--item-delay:${Math.min(index, 8) * 40}ms">
                ${thumbnail
                    ? `<img src="${escapeHTML(thumbnail)}" alt="" loading="lazy">`
                    : previewIsPDF
                        ? '<span class="admin-item-mark file-mark">PDF</span>'
                        : '<span class="admin-item-mark">RJ</span>'}
                <div class="admin-item-copy">
                    <span class="admin-item-type">${escapeHTML(item.kind === "experience" ? "Pengalaman" : "Sertifikasi")}</span>
                    <h3>${escapeHTML(item.title)}</h3>
                    <p>${escapeHTML([item.organization, item.period].filter(Boolean).join(" · "))}</p>
                </div>
                <div class="admin-item-actions">
                    ${previewUrl ? `<button class="item-preview" type="button" data-preview="${escapeHTML(previewUrl)}" data-preview-type="${previewIsPDF ? "pdf" : "image"}" data-preview-title="${escapeHTML(item.title)}">${item.kind === "certification" ? "Bukti" : "Preview"}</button>` : ""}
                    <button class="item-edit" type="button" data-edit="${item.id}">Edit</button>
                    <button class="item-delete" type="button" data-delete="${item.id}">Hapus</button>
                </div>
            </article>`;
    }).join("");
}

function renderProviders() {
    const list = document.getElementById("provider-list");
    const items = state.providers;
    document.getElementById("provider-total").textContent = `${items.length} brand`;
    const select = document.getElementById("provider-picker");
    select.replaceChildren(new Option("Pilih brand atau ketik nama", ""));
    items.forEach((provider) => select.add(new Option(provider.name, provider.name)));
    if (!items.length) {
        list.innerHTML = '<p class="empty-state">Belum ada brand penyedia. Tambahkan brand sebelum membuat sertifikasi baru.</p>';
        return;
    }
    list.innerHTML = items.map((provider, index) => `
        <article class="admin-item admin-animate-in" style="--item-delay:${Math.min(index, 8) * 40}ms">
            ${provider.logo_url ? `<img src="${escapeHTML(provider.logo_url)}" alt="" loading="lazy">` : '<span class="admin-item-mark">RJ</span>'}
            <div class="admin-item-copy"><span class="admin-item-type">Penyedia sertifikasi</span><h3>${escapeHTML(provider.name)}</h3></div>
            <div class="admin-item-actions">
                <button class="item-edit" type="button" data-provider-edit="${escapeHTML(provider.id)}">Edit</button>
                <button class="item-delete" type="button" data-provider-delete="${escapeHTML(provider.id)}">Hapus</button>
            </div>
        </article>`).join("");
}

function renderPartnersAdmin() {
    const list = document.getElementById("partner-list");
    const partners = state.partners;
    document.getElementById("partner-total").textContent = `${partners.length} mitra`;
    if (!partners.length) {
        list.innerHTML = '<p class="empty-state">Belum ada mitra. Tambahkan mitra yang telah menyetujui publikasi.</p>';
        return;
    }

    list.innerHTML = partners.map((partner, index) => `
        <article class="admin-item admin-animate-in">
            ${partner.logo_url
                ? `<img src="${escapeHTML(partner.logo_url)}" alt="" loading="lazy">`
                : '<span class="admin-item-mark">↗</span>'}
            <div class="admin-item-copy">
                <span class="admin-item-type">${partner.is_active ? "Tampil di situs" : "Disembunyikan"}</span>
                <h3>${escapeHTML(partner.name)}</h3>
                <p>${escapeHTML([partner.category, partner.website_url].filter(Boolean).join(" · ") || "Belum ada kategori atau website")}</p>
            </div>
            <div class="admin-item-actions">
                <button class="item-edit" type="button" data-partner-edit="${escapeHTML(partner.id)}">Edit</button>
                <button class="item-delete" type="button" data-partner-delete="${escapeHTML(partner.id)}">Hapus</button>
            </div>
        </article>`).join("");
}

function renderWorkMediaAdmin() {
    const form = document.getElementById("work-media-form");
    const list = document.getElementById("work-media-list");
    const experienceSelect = document.getElementById("work-media-experience");
    const selectedExperience = experienceSelect.value;
    const experiences = state.items.filter((item) => item.kind === "experience");
    experienceSelect.replaceChildren(new Option("Pilih pengalaman / proyek", ""));
    experiences.forEach((item) => {
        experienceSelect.add(new Option(`${item.organization || item.title} — ${item.title}`, item.id));
    });
    if (experiences.some((item) => item.id === selectedExperience)) {
        experienceSelect.value = selectedExperience;
    }

    document.getElementById("work-media-total").textContent = `${state.workMedia.length} dokumentasi`;
    document.getElementById("work-media-migration-hint").hidden = state.workMediaAvailable;
    form.querySelectorAll("input, select, textarea, button").forEach((control) => {
        control.disabled = !state.workMediaAvailable;
    });
    document.getElementById("work-media-experience").disabled = !state.workMediaAvailable || !experiences.length;
    form.querySelector('[type="submit"]').disabled = !state.workMediaAvailable || !experiences.length;

    if (!state.workMedia.length) {
        list.innerHTML = '<p class="empty-state">Belum ada dokumentasi kerja. Tambahkan foto atau video yang aman untuk dipublikasikan.</p>';
        return;
    }

    list.innerHTML = state.workMedia.map((media, index) => {
        const experience = state.items.find((item) => item.id === media.experience_id);
        const preview = media.media_type === "image"
            ? `<img src="${escapeHTML(media.media_url)}" alt="" loading="lazy">`
            : '<span class="admin-item-mark video-mark">VIDEO</span>';
        const status = media.is_published ? "Tampil di situs" : "Disimpan sebagai draft";
        return `
            <article class="admin-item admin-animate-in" style="--item-delay:${Math.min(index, 8) * 40}ms">
                ${preview}
                <div class="admin-item-copy">
                    <span class="admin-item-type">${status}</span>
                    <h3>${escapeHTML(media.title)}</h3>
                    <p>${escapeHTML(experience?.organization || experience?.title || "Pengalaman dihapus")}</p>
                </div>
                <div class="admin-item-actions">
                    <button class="item-preview" type="button" data-work-media-preview="${escapeHTML(media.id)}">Preview</button>
                    <button class="item-edit" type="button" data-work-media-edit="${escapeHTML(media.id)}">Edit</button>
                    <button class="item-delete" type="button" data-work-media-delete="${escapeHTML(media.id)}">Hapus</button>
                </div>
            </article>`;
    }).join("");
}

function renderSubmissions() {
    const list = document.getElementById("submission-list");
    const submissions = state.submissions;
    document.getElementById("submission-total").textContent = `${submissions.length} pengajuan`;
    const filter = document.getElementById("submission-filter")?.value || "all";
    const visibleSubmissions = submissions.filter((submission) => filter === "all" || submission.status === filter);
    if (!visibleSubmissions.length) {
        list.innerHTML = submissions.length
            ? '<p class="empty-state">Tidak ada pengajuan dengan status ini.</p>'
            : '<p class="empty-state">Belum ada riwayat pengajuan dari formulir lama.</p>';
        return;
    }

    const statuses = [
        ["pending", "Menunggu ditinjau"],
        ["reviewing", "Sedang ditinjau"],
        ["approved", "Disetujui"],
        ["rejected", "Tidak dilanjutkan"]
    ];
    list.innerHTML = visibleSubmissions.map((submission) => {
        const phone = String(submission.whatsapp || "").replace(/\D/g, "");
        const date = submission.created_at ? new Date(submission.created_at).toLocaleString("id-ID") : "";
        return `
            <article class="submission-card" data-submission-id="${escapeHTML(submission.id)}">
                <div class="submission-card-heading">
                    <div>
                        <span class="admin-item-type">${escapeHTML(submission.partnership_type)}</span>
                        <h3>${escapeHTML(submission.organization)}</h3>
                        <p>${escapeHTML(date)}</p>
                    </div>
                    <span class="submission-status-badge" data-status="${escapeHTML(submission.status)}">${escapeHTML(statuses.find(([value]) => value === submission.status)?.[1] || submission.status)}</span>
                </div>
                <div class="submission-contact">
                    <span><strong>Kontak:</strong> ${escapeHTML(submission.contact_name)}</span>
                    <a href="mailto:${escapeHTML(submission.email)}">${escapeHTML(submission.email)}</a>
                    ${phone ? `<a href="https://wa.me/${phone}" target="_blank" rel="noopener noreferrer">${escapeHTML(submission.whatsapp)}</a>` : ""}
                    ${submission.website_url ? `<a href="${escapeHTML(submission.website_url)}" target="_blank" rel="noopener noreferrer">Website ↗</a>` : ""}
                </div>
                <p class="submission-proposal">${escapeHTML(submission.proposal)}</p>
                <div class="submission-admin-fields">
                    <label>Status
                        <select data-submission-status>
                            ${statuses.map(([value, label]) => `<option value="${value}" ${submission.status === value ? "selected" : ""}>${label}</option>`).join("")}
                        </select>
                    </label>
                    <label>Catatan internal admin
                        <textarea data-submission-note rows="2" maxlength="2000" placeholder="Catatan tindak lanjut (hanya terlihat oleh admin)">${escapeHTML(submission.admin_note || "")}</textarea>
                    </label>
                </div>
                <div class="admin-form-actions">
                    <button class="button button-primary" type="button" data-submission-save>Simpan tindak lanjut</button>
                    <button class="button button-quiet" type="button" data-submission-delete>Hapus pengajuan</button>
                </div>
            </article>`;
    }).join("");
}

async function loadPartnersAdmin() {
    const { data, error } = await state.client
        .from("portfolio_partners")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
    if (error) throw error;
    state.partners = data;
    renderPartnersAdmin();
}

async function loadSubmissions() {
    const { data, error } = await state.client
        .from("portfolio_partnership_submissions")
        .select("*")
        .order("created_at", { ascending: false });
    if (error) throw error;
    state.submissions = data;
    renderSubmissions();
}

async function loadLegacySubmissionsIfAvailable() {
    try {
        await loadSubmissions();
        return true;
    } catch (error) {
        if (error?.code === "PGRST205" || /could not find the table/i.test(error?.message || "")) {
            state.submissions = [];
            renderSubmissions();
            console.warn("Riwayat formulir lama tidak tersedia; fitur direktori mitra tetap dapat digunakan.", error);
            return false;
        }
        throw error;
    }
}

function resetPartnerForm() {
    document.getElementById("partner-form").reset();
    document.getElementById("partner-id").value = "";
    document.getElementById("partner-sort-order").value = "0";
    document.getElementById("partner-is-active").checked = true;
    document.getElementById("partner-editor-title").textContent = "Tambah mitra";
    document.getElementById("cancel-partner-edit").hidden = true;
    document.getElementById("remove-partner-logo-label").hidden = true;
    document.getElementById("partner-logo").disabled = false;
    clearAssetPreview("partner-logo-preview", "partner-logo-preview-image");
}

function beginPartnerEdit(id) {
    const partner = state.partners.find((entry) => entry.id === id);
    if (!partner) return;
    document.getElementById("partner-id").value = partner.id;
    document.getElementById("partner-name").value = partner.name;
    document.getElementById("partner-category").value = partner.category || "";
    document.getElementById("partner-category-en").value = partner.translations?.en?.category
        || suggestedEnglish(partner.category);
    document.getElementById("partner-website").value = partner.website_url || "";
    document.getElementById("partner-description").value = partner.description || "";
    document.getElementById("partner-description-en").value = partner.translations?.en?.description
        || suggestedEnglish(partner.description);
    document.getElementById("partner-sort-order").value = String(partner.sort_order || 0);
    document.getElementById("partner-is-active").checked = Boolean(partner.is_active);
    document.getElementById("partner-logo").value = "";
    document.getElementById("remove-partner-logo").checked = false;
    document.getElementById("partner-editor-title").textContent = "Edit mitra";
    document.getElementById("cancel-partner-edit").hidden = false;
    document.getElementById("remove-partner-logo-label").hidden = !partner.logo_url;
    clearAssetPreview("partner-logo-preview", "partner-logo-preview-image");
    if (partner.logo_url) {
        setAssetPreview(partner.logo_url, "image", "partner-logo-preview", "partner-logo-preview-image");
    }
    document.getElementById("partner-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

function validatePartnerWebsite(value) {
    if (!value) return null;
    let url;
    try {
        url = new URL(value);
    } catch {
        throw new Error("URL website mitra tidak valid.");
    }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
        throw new Error("Website mitra harus menggunakan alamat HTTP atau HTTPS yang valid.");
    }
    if (url.hostname.toLowerCase() === "supabase.com" && url.pathname.toLowerCase().startsWith("/dashboard/")) {
        throw new Error("Tautan mitra harus mengarah ke situs publik, bukan dashboard Supabase.");
    }
    return url.href;
}

async function savePartner(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const id = document.getElementById("partner-id").value;
    const existing = state.partners.find((partner) => partner.id === id);
    const file = document.getElementById("partner-logo").files[0];
    const removeLogo = document.getElementById("remove-partner-logo").checked;
    const name = document.getElementById("partner-name").value.trim();
    const category = document.getElementById("partner-category").value.trim();
    const description = document.getElementById("partner-description").value.trim();
    const sortOrder = Number(document.getElementById("partner-sort-order").value);
    if (name.length < 2 || name.length > 120 || category.length > 80 || description.length > 500
        || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
        setStatus("Periksa nama, kategori, deskripsi, dan urutan mitra sebelum menyimpan.", "error");
        return;
    }
    let websiteUrl;
    try {
        websiteUrl = validatePartnerWebsite(document.getElementById("partner-website").value.trim());
    } catch (error) {
        setStatus(error.message, "error");
        return;
    }

    const submit = form.querySelector('[type="submit"]');
    const uploadedPaths = [];
    let saved = false;
    submit.disabled = true;
    setStatus("Menyimpan data mitra…");
    try {
        let logoUrl = removeLogo ? null : existing?.logo_url || null;
        if (file) {
            const uploaded = await uploadAsset(file, "logo");
            logoUrl = uploaded.url;
            uploadedPaths.push(uploaded.path);
        }
        const row = {
            name,
            category: category || null,
            website_url: websiteUrl,
            description,
            logo_url: logoUrl,
            sort_order: sortOrder,
            is_active: document.getElementById("partner-is-active").checked,
            updated_at: new Date().toISOString()
        };
        if (state.bilingualAvailable) {
            row.translations = mergeEnglishTranslations(existing, {
                category: document.getElementById("partner-category-en").value,
                description: document.getElementById("partner-description-en").value
            });
        }
        const request = id
            ? state.client.from("portfolio_partners").update(row).eq("id", id)
            : state.client.from("portfolio_partners").insert(row);
        const { error } = await request;
        if (error) throw error;
        saved = true;
        const oldPath = imageObjectPath(existing?.logo_url);
        if (oldPath && existing.logo_url !== logoUrl) {
            const { error: removeError } = await state.client.storage.from("portfolio-assets").remove([oldPath]);
            if (removeError) console.error("Logo mitra tersimpan, tetapi logo lama gagal dibersihkan:", removeError);
        }
        resetPartnerForm();
        await loadPartnersAdmin();
        setStatus("Data mitra berhasil disimpan.", "success");
    } catch (error) {
        if (!saved && uploadedPaths.length) {
            const { error: cleanupError } = await state.client.storage.from("portfolio-assets").remove(uploadedPaths);
            if (cleanupError) console.error("Logo mitra yang gagal disimpan tidak dapat dibersihkan:", cleanupError);
        }
        console.error("Gagal menyimpan mitra:", error);
        setStatus(
            saved
                ? `Mitra tersimpan, tetapi daftar gagal dimuat ulang: ${error.message}`
                : `Gagal menyimpan mitra: ${error.message}`,
            "error"
        );
    } finally {
        submit.disabled = false;
    }
}

async function deletePartner(id) {
    const partner = state.partners.find((entry) => entry.id === id);
    if (!partner || !window.confirm(`Hapus mitra "${partner.name}" dari direktori?`)) return;
    let deleted = false;
    try {
        const { error } = await state.client.from("portfolio_partners").delete().eq("id", id);
        if (error) throw error;
        deleted = true;
        const path = imageObjectPath(partner.logo_url);
        if (path) {
            const { error: removeError } = await state.client.storage.from("portfolio-assets").remove([path]);
            if (removeError) console.error("Mitra dihapus, tetapi file logo gagal dibersihkan:", removeError);
        }
        await loadPartnersAdmin();
        setStatus("Mitra berhasil dihapus.", "success");
    } catch (error) {
        console.error("Gagal menghapus mitra:", error);
        setStatus(
            deleted
                ? `Mitra sudah dihapus, tetapi daftar gagal dimuat ulang: ${error.message}`
                : `Gagal menghapus mitra: ${error.message}`,
            "error"
        );
    }
}

async function saveSubmission(card) {
    const id = card.dataset.submissionId;
    const submit = card.querySelector("[data-submission-save]");
    submit.disabled = true;
    setStatus("Menyimpan tindak lanjut pengajuan…");
    let updated = false;
    try {
        const { error } = await state.client
            .from("portfolio_partnership_submissions")
            .update({
                status: card.querySelector("[data-submission-status]").value,
                admin_note: card.querySelector("[data-submission-note]").value.trim() || null,
                updated_at: new Date().toISOString()
            })
            .eq("id", id);
        if (error) throw error;
        updated = true;
        await loadSubmissions();
        setStatus("Status dan catatan pengajuan berhasil disimpan.", "success");
    } catch (error) {
        console.error("Gagal memperbarui pengajuan partnership:", error);
        setStatus(
            updated
                ? `Tindak lanjut tersimpan, tetapi inbox gagal dimuat ulang: ${error.message}`
                : `Gagal memperbarui pengajuan: ${error.message}`,
            "error"
        );
    } finally {
        submit.disabled = false;
    }
}

async function deleteSubmission(id) {
    const submission = state.submissions.find((entry) => entry.id === id);
    if (!submission || !window.confirm(`Hapus pengajuan dari "${submission.organization}"?`)) return;
    let deleted = false;
    try {
        const { error } = await state.client.from("portfolio_partnership_submissions").delete().eq("id", id);
        if (error) throw error;
        deleted = true;
        await loadSubmissions();
        setStatus("Pengajuan berhasil dihapus.", "success");
    } catch (error) {
        console.error("Gagal menghapus pengajuan partnership:", error);
        setStatus(
            deleted
                ? `Pengajuan sudah dihapus, tetapi inbox gagal dimuat ulang: ${error.message}`
                : `Gagal menghapus pengajuan: ${error.message}`,
            "error"
        );
    }
}

function renderSiteSettings() {
    const container = document.getElementById("site-settings-fields");
    const sharedKeys = new Set(["name", "aboutLinkUrl", "whatsappUrl", "socialLinks"]);
    container.innerHTML = settingsGroups.map((group, index) => `
        <details class="settings-group" ${index === 0 ? "open" : ""}>
            <summary>${escapeHTML(group.title)}</summary>
            <div class="settings-grid">
                ${group.keys.map((key) => {
                    const label = translateText(settingLabels[key] || key);
                    const multiline = Array.isArray(state.settings[key]) || key === "heroDescription"
                        || key.endsWith("Description") || key.endsWith("Disclaimer") || key.endsWith("Note") || key === "whatsappUrl";
                    const value = Array.isArray(state.settings[key])
                        ? key === "socialLinks"
                            ? state.settings[key].map((link) => `${link.name} | ${link.url}`).join("\n")
                            : state.settings[key].join("\n")
                        : state.settings[key] ?? "";
                    const type = key === "aboutLinkUrl" ? "url" : "text";
                    const required = ["name", "role", "whatsappUrl"].includes(key) ? "required" : "";
                    const input = multiline
                        ? `<textarea name="${key}" rows="${key === "socialLinks" ? 5 : 3}" ${required}>${escapeHTML(value)}</textarea>`
                        : `<input name="${key}" type="${type}" value="${escapeHTML(value)}" ${required}>`;
                    if (sharedKeys.has(key)) {
                        return `<label>${escapeHTML(label)} (${escapeHTML(translateText("Bahasa Indonesia"))})${input}</label>`;
                    }
                    const storedEnglishValue = state.settingsEn[key];
                    const englishValue = storedEnglishValue !== undefined
                        ? Array.isArray(storedEnglishValue) ? storedEnglishValue.join("\n") : String(storedEnglishValue)
                        : Array.isArray(state.settings[key])
                            ? state.settings[key].map((entry) => suggestedEnglish(entry)).join("\n")
                            : suggestedEnglish(String(state.settings[key] ?? ""));
                    const englishInput = Array.isArray(state.settings[key]) || multiline
                        ? `<textarea name="en_${key}" rows="${key === "heroFocus" ? 3 : 4}">${escapeHTML(englishValue)}</textarea>`
                        : `<input name="en_${key}" type="text" value="${escapeHTML(englishValue)}">`;
                    return `<label>${escapeHTML(label)} (${escapeHTML(translateText("Bahasa Indonesia"))})${input}</label>
                        <label>${escapeHTML(label)} (${escapeHTML(translateText("Bahasa Inggris"))})${englishInput}</label>`;
                }).join("")}
            </div>
        </details>`).join("");
    renderProfileMedia();
    setBilingualFieldsEnabled(state.bilingualAvailable);
}

function resetProviderForm() {
    document.getElementById("provider-form").reset();
    document.getElementById("provider-id").value = "";
    document.getElementById("provider-editor-title").textContent = "Tambah brand";
    document.getElementById("cancel-provider-edit").hidden = true;
    document.getElementById("remove-provider-logo-label").hidden = true;
    document.getElementById("provider-logo").disabled = false;
    clearAssetPreview("provider-logo-preview", "provider-logo-preview-image");
}

async function loadProviders() {
    const { data, error } = await state.client
        .from("portfolio_providers")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
    if (error) throw error;
    state.providers = data;
    renderProviders();
}

async function loadSiteSettings() {
    let { data, error } = await state.client
        .from("portfolio_site_settings")
        .select("content,content_en")
        .eq("id", "main")
        .maybeSingle();
    if (isMissingBilingualColumn(error, "content_en")) {
        console.warn("Skema bilingual belum tersedia; pengaturan lama tetap dimuat.");
        state.bilingualAvailable = false;
        const legacyResult = await state.client
            .from("portfolio_site_settings")
            .select("content")
            .eq("id", "main")
            .maybeSingle();
        data = legacyResult.data;
        error = legacyResult.error;
    } else {
        state.bilingualAvailable = !error;
    }
    if (error) throw error;
    state.settings = { ...DEFAULT_SITE_CONTENT, ...(data?.content || {}) };
    state.persistedSettings = { ...state.settings };
    state.settingsEn = data?.content_en || {};
    renderSiteSettings();
}

function beginProviderEdit(id) {
    const provider = state.providers.find((entry) => entry.id === id);
    if (!provider) return;
    document.getElementById("provider-id").value = provider.id;
    document.getElementById("provider-name").value = provider.name;
    document.getElementById("provider-logo").value = "";
    document.getElementById("remove-provider-logo").checked = false;
    document.getElementById("provider-editor-title").textContent = "Edit brand";
    document.getElementById("cancel-provider-edit").hidden = false;
    const removeLabel = document.getElementById("remove-provider-logo-label");
    removeLabel.hidden = !provider.logo_url;
    clearAssetPreview("provider-logo-preview", "provider-logo-preview-image");
    if (provider.logo_url) setAssetPreview(provider.logo_url, "image", "provider-logo-preview", "provider-logo-preview-image");
    document.getElementById("provider-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function saveProvider(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const id = document.getElementById("provider-id").value;
    const existing = state.providers.find((entry) => entry.id === id);
    const file = document.getElementById("provider-logo").files[0];
    const removeLogo = document.getElementById("remove-provider-logo").checked;
    const name = document.getElementById("provider-name").value.trim();
    if (!name) return;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    const uploadedPaths = [];
    let saved = false;
    let warning = "";
    setStatus("Menyimpan brand…");
    try {
        let logoUrl = removeLogo ? null : existing?.logo_url || null;
        if (file) {
            const uploaded = await uploadAsset(file, "logo");
            logoUrl = uploaded.url;
            uploadedPaths.push(uploaded.path);
        }
        const row = { name, logo_url: logoUrl, sort_order: existing?.sort_order ?? state.providers.length };
        const request = id
            ? state.client.from("portfolio_providers").update(row).eq("id", id)
            : state.client.from("portfolio_providers").insert(row);
        const { error } = await request;
        if (error) throw error;
        saved = true;

        if (existing && existing.name !== name) {
            const { error: renameError } = await state.client.from("portfolio_items")
                .update({ organization: name }).eq("kind", "certification").eq("organization", existing.name);
            if (renameError) {
                warning = `Brand tersimpan, tetapi sertifikasi terkait gagal diperbarui: ${renameError.message}`;
            }
        }
        if (existing?.logo_url && existing.logo_url !== logoUrl && imageObjectPath(existing.logo_url)) {
            const { error: removeError } = await state.client.storage.from("portfolio-assets").remove([imageObjectPath(existing.logo_url)]);
            if (removeError) console.error("Logo brand lama gagal dibersihkan:", removeError);
        }
        resetProviderForm();
        await Promise.all([loadProviders(), loadItems()]);
        setStatus(warning || "Brand berhasil disimpan.", warning ? "error" : "success");
    } catch (error) {
        if (!saved && uploadedPaths.length) {
            const { error: cleanupError } = await state.client.storage.from("portfolio-assets").remove(uploadedPaths);
            if (cleanupError) console.error("File brand baru gagal dibersihkan:", cleanupError);
        }
        console.error("Gagal menyimpan brand penyedia:", error);
        setStatus(`Gagal menyimpan brand: ${error.message}`, "error");
    } finally {
        submit.disabled = false;
    }
}

async function deleteProvider(id) {
    const provider = state.providers.find((entry) => entry.id === id);
    if (!provider) return;
    if (state.items.some((item) => item.kind === "certification"
        && (item.provider_id === provider.id || item.organization?.toLowerCase() === provider.name.toLowerCase()))) {
        setStatus("Brand ini masih digunakan oleh sertifikasi. Ubah atau hapus sertifikasi terkait terlebih dahulu.", "error");
        return;
    }
    if (!window.confirm(`Hapus brand “${provider.name}”?`)) return;
    try {
        const { error } = await state.client.from("portfolio_providers").delete().eq("id", id);
        if (error) throw error;
        const path = imageObjectPath(provider.logo_url);
        if (path) {
            const { error: removeError } = await state.client.storage.from("portfolio-assets").remove([path]);
            if (removeError) console.error("Brand dihapus, tetapi file logo gagal dibersihkan:", removeError);
        }
        await loadProviders();
        setStatus("Brand berhasil dihapus.", "success");
    } catch (error) {
        console.error("Gagal menghapus brand:", error);
        setStatus(`Gagal menghapus brand: ${error.message}`, "error");
    }
}

function readSiteSettings(form) {
    const content = { ...state.settings };
    const contentEn = { ...state.settingsEn };
    const formData = new FormData(form);
    settingsGroups.flatMap((group) => group.keys).forEach((key) => {
        const value = String(formData.get(key) || "").trim();
        if (key === "heroFocus" || key === "aboutParagraphs") {
            content[key] = value.split(/\r?\n/).map((entry) => entry.trim()).filter(Boolean);
        } else if (key === "socialLinks") {
            content[key] = value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
                const separator = line.indexOf("|");
                if (separator <= 0 || !line.slice(separator + 1).trim()) {
                    throw new Error(`Format tautan sosial tidak valid: "${line}". Gunakan Nama | URL.`);
                }
                return { name: line.slice(0, separator).trim(), url: line.slice(separator + 1).trim() };
            });
        } else {
            content[key] = value;
        }
        if (!["name", "aboutLinkUrl", "whatsappUrl", "socialLinks"].includes(key)) {
            const englishValue = String(formData.get(`en_${key}`) || "").trim();
            if (key === "heroFocus" || key === "aboutParagraphs") {
                const entries = englishValue.split(/\r?\n/).map((entry) => entry.trim()).filter(Boolean);
                if (entries.length) contentEn[key] = entries;
                else delete contentEn[key];
            } else if (englishValue) {
                contentEn[key] = englishValue;
            } else {
                delete contentEn[key];
            }
        }
    });
    for (const key of ["whatsappUrl", "aboutLinkUrl", "portraitUrl"]) {
        if (!content[key]) continue;
        if (key === "portraitUrl" && !/^[a-z][a-z\d+.-]*:/i.test(content[key])) {
            if (content[key].startsWith("//") || content[key].includes("\\") || content[key].split("/").includes("..")) {
                throw new Error("URL foto profil harus URL HTTPS/HTTP atau path lokal yang valid.");
            }
            continue;
        }
        let url;
        try {
            url = new URL(content[key]);
        } catch {
            throw new Error(`URL pada ${settingLabels[key]} tidak valid.`);
        }
        if (!["http:", "https:"].includes(url.protocol)) throw new Error(`URL pada ${settingLabels[key]} harus menggunakan HTTPS atau HTTP.`);
    }
    for (const link of content.socialLinks) {
        let url;
        try {
            url = new URL(link.url);
        } catch {
            throw new Error(`URL sosial untuk ${link.name} tidak valid.`);
        }
        if (url.protocol === "mailto:") {
            if (!/^email$/i.test(link.name) || !/^mailto:[^@\s]+@[^@\s]+$/i.test(link.url)) {
                throw new Error("Tautan mailto hanya boleh digunakan untuk Email dengan alamat yang valid.");
            }
            continue;
        }
        if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
            throw new Error(`URL sosial untuk ${link.name} harus menggunakan HTTPS atau HTTP yang valid.`);
        }
    }
    return { content, contentEn };
}

async function saveSiteSettings(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('[type="submit"]');
    let content;
    let contentEn;
    try {
        ({ content, contentEn } = readSiteSettings(form));
    } catch (error) {
        setStatus(error.message, "error");
        return;
    }
    submit.disabled = true;
    setStatus("Menyimpan pengaturan situs…");
    const uploadedUrls = [];
    const oldMediaUrls = [
        state.persistedSettings.portraitUrl,
        state.persistedSettings.profileVideoUrl,
        state.persistedSettings.logoAnimationUrl,
        state.persistedSettings.resumeUrl
    ];
    let saved = false;
    try {
        const portraitFile = document.getElementById("profile-image-file").files[0];
        const profileVideoFile = document.getElementById("profile-video-file").files[0];
        const logoAnimationFile = document.getElementById("logo-animation-file").files[0];
        const resumeFile = document.getElementById("profile-resume-file").files[0];
        if (portraitFile) {
            const uploaded = await uploadAsset(portraitFile, "profile-image");
            content.portraitUrl = uploaded.url;
            uploadedUrls.push(uploaded.url);
        } else if (document.getElementById("profile-image-reset").checked) {
            content.portraitUrl = DEFAULT_SITE_CONTENT.portraitUrl;
        }
        if (profileVideoFile) {
            const uploaded = await uploadAsset(profileVideoFile, "profile-video");
            content.profileVideoUrl = uploaded.url;
            uploadedUrls.push(uploaded.url);
        } else if (document.getElementById("profile-video-remove").checked) {
            content.profileVideoUrl = "";
        }
        if (logoAnimationFile) {
            const uploaded = await uploadAsset(logoAnimationFile, "logo-animation");
            content.logoAnimationUrl = uploaded.url;
            uploadedUrls.push(uploaded.url);
        } else if (document.getElementById("logo-animation-reset").checked) {
            content.logoAnimationUrl = DEFAULT_SITE_CONTENT.logoAnimationUrl;
        }
        if (resumeFile) {
            const uploaded = await uploadAsset(resumeFile, "resume");
            content.resumeUrl = uploaded.url;
            uploadedUrls.push(uploaded.url);
        } else if (document.getElementById("profile-resume-remove").checked) {
            content.resumeUrl = "";
        }

        const settingsRow = { id: "main", content, updated_at: new Date().toISOString() };
        if (state.bilingualAvailable) settingsRow.content_en = contentEn;
        const { error } = await state.client.from("portfolio_site_settings")
            .upsert(settingsRow, { onConflict: "id" });
        if (error) throw error;
        saved = true;
        state.settings = content;
        state.persistedSettings = { ...content };
        state.settingsEn = contentEn;
        resetProfileMediaInputs();
        renderSiteSettings();
        const obsoleteUrls = oldMediaUrls.filter((url) => url && ![
            content.portraitUrl,
            content.profileVideoUrl,
            content.logoAnimationUrl,
            content.resumeUrl
        ].includes(url));
        let cleanupWarning = "";
        try {
            await removeStoredUrls(obsoleteUrls);
        } catch (cleanupError) {
            console.error("Profil tersimpan, tetapi sebagian file media lama gagal dibersihkan:", cleanupError);
            cleanupWarning = `Profil tersimpan, tetapi file media lama gagal dibersihkan: ${cleanupError.message}`;
        }
        setStatus(cleanupWarning || "Pengaturan dan media profil berhasil disimpan.", cleanupWarning ? "error" : "success");
    } catch (error) {
        console.error("Gagal menyimpan pengaturan situs:", error);
        if (!saved && uploadedUrls.length) {
            try {
                await removeStoredUrls(uploadedUrls);
            } catch (cleanupError) {
                console.error("File media profil yang gagal disimpan tidak dapat dibersihkan:", cleanupError);
            }
        }
        setStatus(
            saved
                ? `Pengaturan tersimpan, tetapi panel gagal diperbarui: ${error.message}`
                : `Gagal menyimpan pengaturan: ${error.message}`,
            "error"
        );
    } finally {
        submit.disabled = false;
    }
}

async function loadItems() {
    const { data, error } = await state.client
        .from("portfolio_items")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });

    if (error) throw error;
    state.items = data.filter((item) => item.kind === "experience" || item.kind === "certification");
    renderItems();
    if (state.workMediaAvailable) renderWorkMediaAdmin();
}

async function loadWorkMedia() {
    const { data, error } = await state.client
        .from("portfolio_work_media")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
    if (error) {
        if (error.code === "42P01" || isMissingPartnershipTable(error)) {
            state.workMedia = [];
            state.workMediaAvailable = false;
            renderWorkMediaAdmin();
            return false;
        }
        throw error;
    }
    state.workMedia = data;
    state.workMediaAvailable = true;
    renderWorkMediaAdmin();
    return true;
}

function setEditorKind() {
    const kind = document.getElementById("item-kind").value;
    const isCertification = kind === "certification";
    const existing = state.items.find((item) => item.id === document.getElementById("item-id").value);
    const current = document.getElementById("item-current").checked;
    document.getElementById("item-description").placeholder = isCertification
        ? "Tambahkan konteks sertifikat atau pelatihan yang tercantum di bukti."
        : "Ringkas peran, tanggung jawab, teknologi, skala, dan hasil yang dapat dipublikasikan.";
    document.getElementById("item-kind").disabled = Boolean(existing);
    document.querySelectorAll('[data-field="experience"]').forEach((field) => {
        field.hidden = isCertification;
    });
    document.getElementById("image-upload-label").hidden = isCertification;
    document.getElementById("remove-attachment-label").hidden = isCertification
        || !existing?.image_url;
    document.getElementById("certification-upload-fields").hidden = !isCertification;
    document.getElementById("item-organization").required = !isCertification;
    document.getElementById("item-organization").disabled = isCertification;
    document.querySelectorAll('[data-field="organization"]').forEach((field) => {
        field.hidden = isCertification;
    });
    document.getElementById("provider-picker-label").hidden = !isCertification;
    document.getElementById("provider-picker").required = isCertification;
    document.getElementById("add-provider-shortcut").hidden = !isCertification;
    document.getElementById("item-image").disabled = document.getElementById("remove-attachment").checked;
    document.querySelector('[data-field="period"]').hidden = !isCertification;
    document.getElementById("item-period").disabled = !isCertification;
    document.getElementById("item-period").required = false;
    document.getElementById("item-start-year").disabled = isCertification;
    document.getElementById("item-start-year").required = !isCertification;
    document.getElementById("item-start-month").disabled = isCertification;
    document.getElementById("item-current").disabled = isCertification;
    document.getElementById("item-end-year").disabled = isCertification || current;
    document.getElementById("item-end-year").required = !isCertification && !current;
    document.getElementById("item-end-month").disabled = isCertification || current;

    const certificateInput = document.getElementById("item-certificate");
    const hasCertificate = existing && Boolean(certificateUrl(existing));
    certificateInput.required = isCertification && !hasCertificate
        && !document.getElementById("remove-certificate").checked;
    certificateInput.disabled = document.getElementById("remove-certificate").checked;
    document.getElementById("item-logo").disabled = document.getElementById("remove-logo").checked;
}

function experiencePeriodFromForm() {
    const startYear = Number(document.getElementById("item-start-year").value);
    const startMonth = Number(document.getElementById("item-start-month").value) || null;
    const endYearInput = document.getElementById("item-end-year").value;
    const endYear = Number(endYearInput);
    const endMonth = Number(document.getElementById("item-end-month").value) || null;
    const current = document.getElementById("item-current").checked;

    if (!Number.isInteger(startYear) || startYear < 1900 || startYear > 2100) {
        setStatus("Masukkan tahun mulai yang valid.", "error");
        return null;
    }
    if (!current && (!Number.isInteger(endYear) || endYear < startYear || endYear > 2100)) {
        setStatus("Masukkan tahun berakhir yang valid atau tandai pengalaman masih berlangsung.", "error");
        return null;
    }
    if (!current && endYear === startYear && startMonth && endMonth && endMonth < startMonth) {
        setStatus("Bulan berakhir tidak boleh lebih awal daripada bulan mulai pada tahun yang sama.", "error");
        return null;
    }

    const datePart = (year, month) => month ? `${year}-${String(month).padStart(2, "0")}` : String(year);
    const start = datePart(startYear, startMonth);
    const end = current ? "Present" : datePart(endYear, endMonth);
    return `${start} – ${end}`;
}

function clearAssetPreview(containerId, imageId, pdfId) {
    document.getElementById(containerId).hidden = true;
    const image = document.getElementById(imageId);
    image.hidden = true;
    image.removeAttribute("src");
    if (pdfId) {
        const pdf = document.getElementById(pdfId);
        pdf.hidden = true;
        pdf.removeAttribute("src");
    }
}

function resetEditor() {
    document.getElementById("item-form").reset();
    document.getElementById("item-id").value = "";
    document.getElementById("item-sort-order").value = String(state.items.length);
    document.getElementById("provider-picker").value = "";
    document.getElementById("editor-title").textContent = "Tambah konten";
    document.getElementById("cancel-edit").hidden = true;
    clearAssetPreview("image-preview", "image-preview-image");
    clearAssetPreview("logo-preview", "logo-preview-image");
    clearAssetPreview("certificate-preview", "certificate-preview-image", "certificate-preview-pdf");
    setEditorKind();
}

function beginEdit(id) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item) return;

    document.getElementById("item-id").value = item.id;
    document.getElementById("item-kind").value = item.kind;
    document.getElementById("item-title").value = item.title;
    document.getElementById("item-title-en").value = item.translations?.en?.title || suggestedEnglish(item.title);
    document.getElementById("item-organization").value = item.organization || "";
    document.getElementById("item-organization-en").value = item.translations?.en?.organization
        || suggestedEnglish(item.organization);
    document.getElementById("provider-picker").value = item.kind === "certification" ? item.organization || "" : "";
    const period = parsePortfolioPeriod(item.period);
    document.getElementById("item-period").value = item.kind === "certification" ? item.period || "" : "";
    document.getElementById("item-start-year").value = period?.startYear ?? "";
    document.getElementById("item-start-month").value = period?.startMonth ?? "";
    document.getElementById("item-end-year").value = period?.endYear ?? "";
    document.getElementById("item-end-month").value = period?.endMonth ?? "";
    document.getElementById("item-current").checked = Boolean(period?.current);
    document.getElementById("item-category").value = item.category || "";
    document.getElementById("item-category-en").value = item.translations?.en?.category
        || suggestedEnglish(item.category);
    document.getElementById("item-sort-order").value = String(item.sort_order ?? 0);
    document.getElementById("item-description").value = item.description || "";
    document.getElementById("item-description-en").value = item.translations?.en?.description
        || suggestedEnglish(item.description);
    document.getElementById("item-image").value = "";
    document.getElementById("item-logo").value = "";
    document.getElementById("item-certificate").value = "";
    document.getElementById("remove-attachment").checked = false;
    document.getElementById("remove-logo").checked = false;
    document.getElementById("remove-certificate").checked = false;
    document.getElementById("editor-title").textContent = "Edit konten";
    document.getElementById("cancel-edit").hidden = false;
    setEditorKind();

    clearAssetPreview("image-preview", "image-preview-image");
    clearAssetPreview("logo-preview", "logo-preview-image");
    clearAssetPreview("certificate-preview", "certificate-preview-image", "certificate-preview-pdf");
    document.getElementById("remove-attachment-label").hidden = !item.image_url;
    document.getElementById("remove-logo-label").hidden = !item.logo_url;
    document.getElementById("remove-certificate-label").hidden = !certificateUrl(item);
    if (item.kind === "certification") {
        const logoUrl = item.logo_url
            || state.providers.find((provider) => provider.id === item.provider_id
                || provider.name.toLowerCase() === item.organization?.toLowerCase())?.logo_url
            || certificationLogos[(item.organization || "").toLowerCase().replace(/[^a-z]/g, "")];
        if (logoUrl) setAssetPreview(logoUrl, "image", "logo-preview", "logo-preview-image");
        const proofUrl = certificateUrl(item);
        if (proofUrl) {
            setAssetPreview(proofUrl, certificateType(item), "certificate-preview", "certificate-preview-image", "certificate-preview-pdf");
        }
    } else if (item.image_url) {
        setAssetPreview(item.image_url, "image", "image-preview", "image-preview-image");
    }
    setEditorKind();
    document.getElementById("item-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

function setAssetPreview(url, type, containerId, imageId, pdfId = null) {
    const isPDF = type === "pdf" || /\.pdf(?:[?#].*)?$/i.test(url);
    const image = document.getElementById(imageId);
    const pdf = pdfId ? document.getElementById(pdfId) : null;
    const container = document.getElementById(containerId);
    container.hidden = false;
    image.hidden = isPDF;
    if (pdf) pdf.hidden = !isPDF;
    if (isPDF) {
        if (!pdf) throw new Error("PDF hanya dapat digunakan sebagai bukti sertifikasi.");
        pdf.src = url;
        image.removeAttribute("src");
    } else {
        image.src = url;
        if (pdf) pdf.removeAttribute("src");
    }
}

function setMediaPreview(url, type, containerId, imageId, videoId) {
    const container = document.getElementById(containerId);
    const image = imageId ? document.getElementById(imageId) : null;
    const video = videoId ? document.getElementById(videoId) : null;
    container.hidden = !url;
    if (image) {
        image.hidden = type !== "image";
        if (type === "image" && url) image.src = url;
        else image.removeAttribute("src");
    }
    if (video) {
        video.hidden = type !== "video";
        if (type === "video" && url) video.src = url;
        else {
            video.pause();
            video.removeAttribute("src");
        }
        video.load();
    }
}

function renderProfileMedia() {
    const defaultPortrait = DEFAULT_SITE_CONTENT.portraitUrl;
    const portraitUrl = document.getElementById("profile-image-reset").checked
        ? defaultPortrait
        : state.settings.portraitUrl || defaultPortrait;
    const profileVideoUrl = document.getElementById("profile-video-remove").checked
        ? ""
        : state.settings.profileVideoUrl || "";
    const logoAnimationUrl = document.getElementById("logo-animation-reset").checked
        ? DEFAULT_SITE_CONTENT.logoAnimationUrl
        : state.settings.logoAnimationUrl || DEFAULT_SITE_CONTENT.logoAnimationUrl;
    const resumeUrl = document.getElementById("profile-resume-remove").checked
        ? ""
        : state.settings.resumeUrl || "";

    setMediaPreview(portraitUrl, "image", "profile-image-preview", "profile-image-preview-img");
    setMediaPreview(profileVideoUrl, "video", "profile-video-preview", null, "profile-video-preview-video");
    setMediaPreview(logoAnimationUrl, "video", "logo-animation-preview", null, "logo-animation-preview-video");
    const resumePreview = document.getElementById("profile-resume-preview");
    const resumeFrame = document.getElementById("profile-resume-preview-pdf");
    resumePreview.hidden = !resumeUrl;
    resumeFrame.hidden = !resumeUrl;
    if (resumeUrl) resumeFrame.src = resumeUrl;
    else resumeFrame.removeAttribute("src");

    document.getElementById("profile-image-reset-label").hidden =
        !state.settings.portraitUrl || state.settings.portraitUrl === defaultPortrait;
    document.getElementById("profile-video-remove-label").hidden = !state.settings.profileVideoUrl;
    document.getElementById("logo-animation-reset-label").hidden =
        !state.settings.logoAnimationUrl || state.settings.logoAnimationUrl === DEFAULT_SITE_CONTENT.logoAnimationUrl;
    document.getElementById("profile-resume-remove-label").hidden = !state.settings.resumeUrl;
    document.getElementById("profile-image-file").disabled = document.getElementById("profile-image-reset").checked;
    document.getElementById("profile-video-file").disabled = document.getElementById("profile-video-remove").checked;
    document.getElementById("logo-animation-file").disabled = document.getElementById("logo-animation-reset").checked;
    document.getElementById("profile-resume-file").disabled = document.getElementById("profile-resume-remove").checked;
}

function resetProfileMediaInputs() {
    ["profile-image-file", "profile-video-file", "logo-animation-file", "profile-resume-file"].forEach((id) => {
        document.getElementById(id).value = "";
    });
    ["profile-image-reset", "profile-video-remove", "logo-animation-reset", "profile-resume-remove"].forEach((id) => {
        document.getElementById(id).checked = false;
    });
}

async function uploadAsset(file, kind) {
    if (!allowedFileTypes.has(file.type)) {
        throw new Error("Format file tidak didukung. Pilih gambar, PDF sertifikat, atau video MP4/WebM sesuai jenis konten.");
    }
    const isVideo = file.type.startsWith("video/");
    const bucket = isVideo ? "portfolio-videos" : "portfolio-assets";
    if (file.size > (isVideo ? MAX_VIDEO_FILE_SIZE : MAX_FILE_SIZE)) {
        throw new Error(isVideo ? "Ukuran video melebihi batas 50 MB." : "Ukuran file melebihi batas 10 MB.");
    }
    if (file.type === "application/pdf" && !["certification", "resume"].includes(kind)) {
        throw new Error("File PDF hanya didukung sebagai bukti sertifikasi atau CV.");
    }
    if (isVideo && !["profile-video", "logo-animation", "work-media"].includes(kind)) {
        throw new Error("Video hanya didukung untuk media profil, animasi logo, atau dokumentasi kerja.");
    }
    if (["profile-video", "logo-animation"].includes(kind) && !isVideo) {
        throw new Error("Pilih video MP4 atau WebM.");
    }
    if (kind === "profile-image" && !file.type.startsWith("image/")) {
        throw new Error("Foto profil harus berupa gambar PNG, JPG, atau WebP.");
    }
    if (kind === "logo" && !file.type.startsWith("image/")) {
        throw new Error("Logo penyedia harus berupa gambar PNG, JPG, atau WebP.");
    }

    const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
        "application/pdf": "pdf",
        "video/mp4": "mp4",
        "video/webm": "webm"
    }[file.type];
    const path = `${kind}/${crypto.randomUUID()}.${extension}`;
    const { error } = await state.client.storage.from(bucket).upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type
    });

    if (error) throw error;
    const { data } = state.client.storage.from(bucket).getPublicUrl(path);
    return { bucket, path, url: data.publicUrl };
}

function resetWorkMediaForm() {
    const form = document.getElementById("work-media-form");
    form.reset();
    document.getElementById("work-media-id").value = "";
    document.getElementById("work-media-sort-order").value = "0";
    document.getElementById("work-media-editor-title").textContent = "Tambah bukti kegiatan";
    document.getElementById("cancel-work-media-edit").hidden = true;
    document.getElementById("work-media-file").required = true;
    document.getElementById("work-media-file").value = "";
    setMediaPreview("", "image", "work-media-preview", "work-media-preview-img", "work-media-preview-video");
    renderWorkMediaAdmin();
}

function beginWorkMediaEdit(id) {
    const media = state.workMedia.find((entry) => entry.id === id);
    if (!media) return;
    document.getElementById("work-media-id").value = media.id;
    document.getElementById("work-media-experience").value = media.experience_id;
    document.getElementById("work-media-title").value = media.title;
    document.getElementById("work-media-title-en").value = media.translations?.en?.title || suggestedEnglish(media.title);
    document.getElementById("work-media-caption").value = media.caption || "";
    document.getElementById("work-media-caption-en").value = media.translations?.en?.caption
        || suggestedEnglish(media.caption);
    document.getElementById("work-media-alt").value = media.alt_text;
    document.getElementById("work-media-alt-en").value = media.translations?.en?.alt_text
        || suggestedEnglish(media.alt_text);
    document.getElementById("work-media-sort-order").value = String(media.sort_order || 0);
    document.getElementById("work-media-published").checked = Boolean(media.is_published);
    document.getElementById("work-media-file").value = "";
    document.getElementById("work-media-file").required = false;
    document.getElementById("work-media-editor-title").textContent = "Edit dokumentasi kerja";
    document.getElementById("cancel-work-media-edit").hidden = false;
    setMediaPreview(media.media_url, media.media_type, "work-media-preview", "work-media-preview-img", "work-media-preview-video");
    document.getElementById("work-media-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function saveWorkMedia(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const id = document.getElementById("work-media-id").value;
    const existing = state.workMedia.find((entry) => entry.id === id);
    const file = document.getElementById("work-media-file").files[0];
    const experienceId = document.getElementById("work-media-experience").value;
    const title = document.getElementById("work-media-title").value.trim();
    const caption = document.getElementById("work-media-caption").value.trim();
    const altText = document.getElementById("work-media-alt").value.trim();
    const sortOrder = Number(document.getElementById("work-media-sort-order").value);
    const experience = state.items.find((item) => item.id === experienceId && item.kind === "experience");
    if (!experience || title.length < 2 || title.length > 120 || caption.length > 1000
        || altText.length < 2 || altText.length > 180
        || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999
        || (!file && !existing)) {
        setStatus("Lengkapi pengalaman, judul, keterangan aksesibilitas, media, dan urutan yang valid.", "error");
        return;
    }

    const submit = form.querySelector('[type="submit"]');
    const uploadedUrls = [];
    let saved = false;
    submit.disabled = true;
    setStatus("Menyimpan dokumentasi kerja…");
    try {
        let mediaUrl = existing?.media_url || "";
        let mediaType = existing?.media_type || "";
        if (file) {
            const uploaded = await uploadAsset(file, "work-media");
            mediaUrl = uploaded.url;
            mediaType = file.type.startsWith("video/") ? "video" : "image";
            uploadedUrls.push(uploaded.url);
        }
        const row = {
            experience_id: experienceId,
            title,
            caption,
            alt_text: altText,
            media_url: mediaUrl,
            media_type: mediaType,
            sort_order: sortOrder,
            is_published: document.getElementById("work-media-published").checked,
            updated_at: new Date().toISOString()
        };
        if (state.bilingualAvailable) {
            row.translations = mergeEnglishTranslations(existing, {
                title: document.getElementById("work-media-title-en").value,
                caption: document.getElementById("work-media-caption-en").value,
                alt_text: document.getElementById("work-media-alt-en").value
            });
        }
        const request = id
            ? state.client.from("portfolio_work_media").update(row).eq("id", id)
            : state.client.from("portfolio_work_media").insert(row);
        const { error } = await request;
        if (error) throw error;
        saved = true;

        let cleanupWarning = "";
        if (existing && existing.media_url !== mediaUrl) {
            try {
                await removeStoredUrls([existing.media_url]);
            } catch (cleanupError) {
                console.error("Dokumentasi tersimpan, tetapi media lama gagal dibersihkan:", cleanupError);
                cleanupWarning = `Dokumentasi tersimpan, tetapi media lama gagal dibersihkan: ${cleanupError.message}`;
            }
        }
        resetWorkMediaForm();
        await Promise.all([loadWorkMedia(), loadItems()]);
        setStatus(cleanupWarning || "Dokumentasi kerja berhasil disimpan.", cleanupWarning ? "error" : "success");
    } catch (error) {
        if (!saved && uploadedUrls.length) {
            try {
                await removeStoredUrls(uploadedUrls);
            } catch (cleanupError) {
                console.error("Media baru yang gagal disimpan tidak dapat dibersihkan:", cleanupError);
            }
        }
        console.error("Gagal menyimpan dokumentasi kerja:", error);
        setStatus(
            saved
                ? `Dokumentasi tersimpan, tetapi daftar gagal dimuat ulang: ${error.message}`
                : `Gagal menyimpan dokumentasi: ${error.message}`,
            "error"
        );
    } finally {
        submit.disabled = false;
    }
}

async function deleteWorkMedia(id) {
    const media = state.workMedia.find((entry) => entry.id === id);
    if (!media || !window.confirm(`Hapus dokumentasi "${media.title}"?`)) return;
    let deleted = false;
    try {
        const { error } = await state.client.from("portfolio_work_media").delete().eq("id", id);
        if (error) throw error;
        deleted = true;
        let cleanupWarning = "";
        try {
            await removeStoredUrls([media.media_url]);
        } catch (cleanupError) {
            console.error("Dokumentasi dihapus, tetapi file media gagal dibersihkan:", cleanupError);
            cleanupWarning = `Dokumentasi dihapus, tetapi file media gagal dibersihkan: ${cleanupError.message}`;
        }
        if (document.getElementById("work-media-id").value === id) resetWorkMediaForm();
        await loadWorkMedia();
        setStatus(cleanupWarning || "Dokumentasi kerja berhasil dihapus.", cleanupWarning ? "error" : "success");
    } catch (error) {
        console.error("Gagal menghapus dokumentasi kerja:", error);
        setStatus(
            deleted
                ? `Dokumentasi terhapus, tetapi daftar gagal dimuat ulang: ${error.message}`
                : `Gagal menghapus dokumentasi: ${error.message}`,
            "error"
        );
    }
}

async function saveItem(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const id = document.getElementById("item-id").value;
    const kind = document.getElementById("item-kind").value;
    const existing = state.items.find((item) => item.id === id);
    const imageFile = document.getElementById("item-image").files[0];
    const logoFile = document.getElementById("item-logo").files[0];
    const certificateFile = document.getElementById("item-certificate").files[0];
    const removeAttachment = document.getElementById("remove-attachment").checked;
    const removeLogo = document.getElementById("remove-logo").checked;
    const removeCertificate = document.getElementById("remove-certificate").checked;
    const previousCertificate = existing ? certificateUrl(existing) : null;
    const sortOrder = Number(document.getElementById("item-sort-order").value);
    const period = kind === "experience"
        ? experiencePeriodFromForm()
        : document.getElementById("item-period").value.trim() || null;
    if (kind === "experience" && !period) return;
    const item = {
        kind,
        title: document.getElementById("item-title").value.trim(),
        organization: (kind === "certification"
            ? document.getElementById("provider-picker").value
            : document.getElementById("item-organization").value).trim() || null,
        period,
        category: kind === "experience" ? document.getElementById("item-category").value.trim() || null : null,
        skill_level: null,
        description: document.getElementById("item-description").value.trim(),
        image_url: kind === "experience" && removeAttachment ? null : existing?.image_url || null,
        image_type: existing?.image_type || "image",
        logo_url: kind === "certification" && !removeLogo ? existing?.logo_url || null : null,
        certificate_url: kind === "certification" && !removeCertificate ? previousCertificate : null,
        certificate_type: kind === "certification" && !removeCertificate
            ? existing ? certificateType(existing) : "image"
            : "image",
        provider_id: kind === "certification"
            ? state.providers.find((provider) => provider.name === document.getElementById("provider-picker").value)?.id || null
            : null,
        sort_order: sortOrder
    };
    if (state.bilingualAvailable) {
        item.translations = mergeEnglishTranslations(existing, {
            title: document.getElementById("item-title-en").value,
            organization: kind === "experience" ? document.getElementById("item-organization-en").value : "",
            category: kind === "experience" ? document.getElementById("item-category-en").value : "",
            description: document.getElementById("item-description-en").value
        });
    }

    if (!Number.isSafeInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
        setStatus("Urutan tampil harus berupa bilangan bulat antara 0 dan 9999.", "error");
        return;
    }
    if (!item.title || !item.description || !item.organization) {
        setStatus("Lengkapi nama, deskripsi, dan pilih perusahaan/brand penyedia sebelum menyimpan.", "error");
        return;
    }
    if (kind === "certification" && !certificateFile && !item.certificate_url && !removeCertificate) {
        setStatus("Unggah bukti sertifikat berupa gambar atau PDF sebelum menyimpan.", "error");
        return;
    }

    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    setStatus("Menyimpan konten…");
    const uploadedPaths = [];
    let saved = false;

    try {
        if (kind === "experience" && imageFile) {
            const uploaded = await uploadAsset(imageFile, "experience");
            item.image_url = uploaded.url;
            item.image_type = "image";
            uploadedPaths.push(uploaded.path);
        }
        if (kind === "certification" && logoFile) {
            const uploaded = await uploadAsset(logoFile, "logo");
            item.logo_url = uploaded.url;
            uploadedPaths.push(uploaded.path);
        }
        if (kind === "certification" && certificateFile) {
            const uploaded = await uploadAsset(certificateFile, "certification");
            item.certificate_url = uploaded.url;
            item.certificate_type = certificateFile.type === "application/pdf" ? "pdf" : "image";
            uploadedPaths.push(uploaded.path);
        }

        const request = id
            ? state.client.from("portfolio_items").update(item).eq("id", id)
            : state.client.from("portfolio_items").insert(item);
        const { error } = await request;
        if (error) throw error;
        saved = true;

        const retainedPaths = new Set(assetPaths(item));
        const oldPaths = existing ? [...new Set(assetPaths(existing))] : [];
        const obsoletePaths = oldPaths.filter((path) => !retainedPaths.has(path));
        if (obsoletePaths.length) {
            const { error: removeError } = await state.client.storage.from("portfolio-assets").remove(obsoletePaths);
            if (removeError) console.error("File lama tidak dapat dibersihkan:", removeError);
        }

        resetEditor();
        await loadItems();
        setStatus("Konten berhasil dipublikasikan.", "success");
    } catch (error) {
        if (!saved && uploadedPaths.length) {
            const { error: cleanupError } = await state.client.storage.from("portfolio-assets").remove(uploadedPaths);
            if (cleanupError) console.error("File unggahan yang gagal disimpan tidak dapat dibersihkan:", cleanupError);
        }
        console.error("Gagal menyimpan konten portofolio:", error);
        setStatus(
            saved
                ? `Konten tersimpan, tetapi daftar gagal dimuat ulang: ${error.message || "muat ulang halaman untuk melihat perubahan."}`
                : `Gagal menyimpan: ${error.message || "periksa koneksi dan kebijakan Supabase."}`,
            "error"
        );
    } finally {
        submit.disabled = false;
    }
}

async function deleteItem(id) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item || !window.confirm(`Hapus "${item.title}" dari portofolio publik?`)) return;

    const relatedMedia = state.workMedia.filter((media) => media.experience_id === id);
    setStatus("Menghapus konten…");
    const { error } = await state.client.from("portfolio_items").delete().eq("id", id);
    if (error) {
        console.error("Gagal menghapus konten portofolio:", error);
        setStatus(`Gagal menghapus: ${error.message}`, "error");
        return;
    }

    let cleanupWarning = "";
    try {
        await removeStoredUrls([
            item.image_url,
            item.logo_url,
            item.certificate_url,
            ...relatedMedia.map((media) => media.media_url)
        ].filter(Boolean));
    } catch (cleanupError) {
        console.error("Item terhapus, tetapi sebagian file storage gagal dibersihkan:", cleanupError);
        cleanupWarning = `Item terhapus, tetapi sebagian file storage gagal dibersihkan: ${cleanupError.message}`;
    }

    if (document.getElementById("item-id").value === id) resetEditor();
    await loadItems();
    await loadWorkMedia();
    setStatus(cleanupWarning || "Konten berhasil dihapus.", cleanupWarning ? "error" : "success");
}

async function initialize() {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        setStatus("Panel belum terhubung. Isi URL project dan anon key di supabase-config.js, lalu jalankan SQL pada SUPABASE_SETUP.sql.", "error");
        return;
    }

    try {
        const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
        state.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        const { error: tableError } = await state.client
            .from("portfolio_items")
            .select("id,logo_url,certificate_url,certificate_type")
            .limit(1);
        if (tableError) {
            if (/logo_url|certificate_url|certificate_type/i.test(tableError.message || "")) {
                throw new Error("Skema database belum diperbarui. Jalankan SUPABASE_PREVIEW_MIGRATION.sql di Supabase SQL Editor.");
            }
            throw tableError;
        }
        const [providersCheck, settingsCheck, partnersCheck] = await Promise.all([
            state.client.from("portfolio_providers").select("id").limit(1),
            state.client.from("portfolio_site_settings").select("id").limit(1),
            state.client.from("portfolio_partners").select("id").limit(1)
        ]);
        if (partnersCheck.error) {
            throw new Error("Fitur kemitraan belum tersedia. Jalankan SUPABASE_PARTNERSHIP_MIGRATION.sql di Supabase SQL Editor.");
        }
        if (providersCheck.error || settingsCheck.error) {
            throw new Error("Fitur brand dan pengaturan situs belum tersedia di database. Jalankan SUPABASE_PREVIEW_MIGRATION.sql di Supabase SQL Editor.");
        }

        const { data: sessionData, error: sessionError } = await state.client.auth.getSession();
        if (sessionError) throw sessionError;
        if (sessionData.session) {
            await confirmAdmin(sessionData.session.user);
        } else {
            setStatus("Supabase terhubung. Masuk dengan akun admin untuk mengelola konten.");
        }
    } catch (error) {
        console.error("Gagal menginisialisasi panel portofolio:", error);
        setStatus(`Panel gagal diinisialisasi: ${error.message || "periksa konfigurasi dan koneksi Supabase."}`, "error");
    }
}

async function confirmAdmin(user) {
    const { data, error } = await state.client
        .from("portfolio_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (error) throw error;
    if (!data) {
        await state.client.auth.signOut();
        toggleDashboard(false);
        setStatus("Akun ini belum diberi akses admin. Tambahkan user ID di tabel portfolio_admins melalui Supabase SQL Editor.", "error");
        return;
    }

    setBilingualFieldsEnabled(false);
    toggleDashboard(true);
    setStatus(`Masuk sebagai ${user.email}. Konten yang disimpan akan langsung tampil di situs.`, "success");
    const [, , , , historyAvailable] = await Promise.all([
        loadItems(),
        loadProviders(),
        loadSiteSettings(),
        loadPartnersAdmin(),
        loadLegacySubmissionsIfAvailable()
    ]);
    const workMediaAvailable = await loadWorkMedia();
    if (!state.bilingualAvailable) {
        setStatus("Panel aktif. Jalankan SUPABASE_BILINGUAL_MIGRATION.sql untuk mengaktifkan field English.", "info");
    } else if (!workMediaAvailable) {
        setStatus("Panel aktif. Jalankan SUPABASE_MEDIA_MIGRATION.sql untuk mengaktifkan galeri dokumentasi dan unggahan video.", "info");
    } else if (!historyAvailable) {
        setStatus("Panel aktif. Riwayat formulir lama tidak tersedia; pengajuan partnership baru diarahkan langsung ke WhatsApp.", "info");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("login-form").addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!state.client) {
            await initialize();
            if (!state.client) return;
        }

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;
        const { data, error } = await state.client.auth.signInWithPassword({ email, password });
        if (error) {
            console.error("Login admin gagal:", error);
            setStatus(`Login gagal: ${error.message}`, "error");
            return;
        }

        try {
            await confirmAdmin(data.user);
        } catch (adminError) {
            console.error("Pemeriksaan akses admin gagal:", adminError);
            setStatus(`Pemeriksaan akses gagal: ${adminError.message}`, "error");
        }
    });

    document.getElementById("item-kind").addEventListener("change", setEditorKind);
    document.getElementById("item-current").addEventListener("change", setEditorKind);
    document.getElementById("provider-picker").addEventListener("change", (event) => {
        document.getElementById("item-organization").value = event.target.value;
    });
    document.getElementById("item-form").addEventListener("submit", saveItem);
    document.getElementById("cancel-edit").addEventListener("click", resetEditor);
    document.getElementById("kind-filter").addEventListener("change", renderItems);
    document.getElementById("item-search").addEventListener("input", renderItems);
    document.getElementById("provider-form").addEventListener("submit", saveProvider);
    document.getElementById("cancel-provider-edit").addEventListener("click", resetProviderForm);
    document.getElementById("site-settings-form").addEventListener("submit", saveSiteSettings);
    document.getElementById("reset-site-settings").addEventListener("click", () => {
        state.settings = { ...DEFAULT_SITE_CONTENT };
        resetProfileMediaInputs();
        renderSiteSettings();
        setStatus("Teks awal dimuat ke formulir. Simpan perubahan untuk menerapkannya.", "info");
    });
    document.getElementById("profile-image-file").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX_FILE_SIZE) {
            event.target.value = "";
            setStatus("Foto profil harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "error");
            return;
        }
        document.getElementById("profile-image-reset").checked = false;
        event.target.disabled = false;
        setMediaPreview(URL.createObjectURL(file), "image", "profile-image-preview", "profile-image-preview-img");
    });
    document.getElementById("profile-image-reset").addEventListener("change", (event) => {
        if (event.target.checked) document.getElementById("profile-image-file").value = "";
        renderProfileMedia();
    });
    document.getElementById("profile-video-file").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["video/mp4", "video/webm"].includes(file.type) || file.size > MAX_VIDEO_FILE_SIZE) {
            event.target.value = "";
            setStatus("Video profil harus MP4/WebM dengan ukuran maksimum 50 MB.", "error");
            return;
        }
        document.getElementById("profile-video-remove").checked = false;
        event.target.disabled = false;
        setMediaPreview(URL.createObjectURL(file), "video", "profile-video-preview", null, "profile-video-preview-video");
    });
    document.getElementById("profile-video-remove").addEventListener("change", (event) => {
        if (event.target.checked) document.getElementById("profile-video-file").value = "";
        renderProfileMedia();
    });
    document.getElementById("logo-animation-file").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["video/mp4", "video/webm"].includes(file.type) || file.size > MAX_VIDEO_FILE_SIZE) {
            event.target.value = "";
            setStatus("Animasi logo harus MP4/WebM dengan ukuran maksimum 50 MB.", "error");
            return;
        }
        document.getElementById("logo-animation-reset").checked = false;
        event.target.disabled = false;
        setMediaPreview(URL.createObjectURL(file), "video", "logo-animation-preview", null, "logo-animation-preview-video");
    });
    document.getElementById("logo-animation-reset").addEventListener("change", (event) => {
        if (event.target.checked) document.getElementById("logo-animation-file").value = "";
        renderProfileMedia();
    });
    document.getElementById("profile-resume-file").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (file.type !== "application/pdf" || file.size > MAX_FILE_SIZE) {
            event.target.value = "";
            setStatus("CV harus berupa PDF dengan ukuran maksimum 10 MB.", "error");
            return;
        }
        document.getElementById("profile-resume-remove").checked = false;
        event.target.disabled = false;
        const preview = document.getElementById("profile-resume-preview");
        const frame = document.getElementById("profile-resume-preview-pdf");
        preview.hidden = false;
        frame.hidden = false;
        frame.src = URL.createObjectURL(file);
    });
    document.getElementById("profile-resume-remove").addEventListener("change", (event) => {
        if (event.target.checked) document.getElementById("profile-resume-file").value = "";
        renderProfileMedia();
    });
    document.getElementById("work-media-form").addEventListener("submit", saveWorkMedia);
    document.getElementById("cancel-work-media-edit").addEventListener("click", resetWorkMediaForm);
    document.getElementById("work-media-file").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        const isImage = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
        const isVideo = ["video/mp4", "video/webm"].includes(file.type);
        const maxSize = isVideo ? MAX_VIDEO_FILE_SIZE : MAX_FILE_SIZE;
        if ((!isImage && !isVideo) || file.size > maxSize) {
            event.target.value = "";
            setStatus("Media harus berupa PNG/JPG/WebP (maks. 10 MB) atau MP4/WebM (maks. 50 MB).", "error");
            return;
        }
        setMediaPreview(
            URL.createObjectURL(file),
            isVideo ? "video" : "image",
            "work-media-preview",
            "work-media-preview-img",
            "work-media-preview-video"
        );
    });
    document.getElementById("work-media-list").addEventListener("click", (event) => {
        const editButton = event.target.closest("[data-work-media-edit]");
        const deleteButton = event.target.closest("[data-work-media-delete]");
        const previewButton = event.target.closest("[data-work-media-preview]");
        if (editButton) beginWorkMediaEdit(editButton.dataset.workMediaEdit);
        if (deleteButton) deleteWorkMedia(deleteButton.dataset.workMediaDelete);
        if (previewButton) {
            const media = state.workMedia.find((entry) => entry.id === previewButton.dataset.workMediaPreview);
            if (media) openAdminPreview(media.media_url, media.media_type, media.title);
        }
    });
    document.querySelectorAll("[data-admin-tab]").forEach((button) => {
        button.addEventListener("click", () => {
            const tab = button.dataset.adminTab;
            document.querySelectorAll("[data-admin-tab]").forEach((entry) => {
                entry.classList.toggle("is-active", entry === button);
                entry.setAttribute("aria-selected", String(entry === button));
            });
            document.getElementById("admin-view-content").hidden = tab !== "content";
            document.getElementById("admin-item-layout").hidden = tab !== "content";
            document.getElementById("admin-view-providers").hidden = tab !== "providers";
            document.getElementById("admin-view-media").hidden = tab !== "media";
            document.getElementById("admin-view-site").hidden = tab !== "site";
            document.getElementById("admin-view-partnerships").hidden = tab !== "partnerships";
        });
    });
    document.getElementById("add-provider-shortcut").addEventListener("click", () => {
        document.querySelector('[data-admin-tab="providers"]').click();
        document.getElementById("provider-name").focus();
    });
    document.querySelectorAll("[data-filter-kind]").forEach((button) => {
        button.addEventListener("click", () => {
            document.getElementById("kind-filter").value = button.dataset.filterKind;
            document.getElementById("item-search").value = "";
            renderItems();
            document.querySelector(".content-manager").scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
    document.getElementById("logout-button").addEventListener("click", async () => {
        const { error } = await state.client.auth.signOut();
        if (error) {
            console.error("Gagal keluar dari panel admin:", error);
            setStatus(`Gagal keluar: ${error.message}`, "error");
            return;
        }
        state.items = [];
        state.workMedia = [];
        state.workMediaAvailable = false;
        state.providers = [];
        state.partners = [];
        state.submissions = [];
        toggleDashboard(false);
        setStatus("Anda telah keluar dari panel admin.", "success");
    });

    document.getElementById("partner-form").addEventListener("submit", savePartner);
    document.getElementById("cancel-partner-edit").addEventListener("click", resetPartnerForm);
    document.getElementById("partner-logo").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX_FILE_SIZE) {
            event.target.value = "";
            setStatus("Logo mitra harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "error");
            return;
        }
        document.getElementById("remove-partner-logo").checked = false;
        setAssetPreview(URL.createObjectURL(file), "image", "partner-logo-preview", "partner-logo-preview-image");
    });
    document.getElementById("remove-partner-logo").addEventListener("change", (event) => {
        document.getElementById("partner-logo").disabled = event.target.checked;
        document.getElementById("partner-logo-preview").hidden = event.target.checked;
    });
    document.getElementById("partner-list").addEventListener("click", (event) => {
        const editButton = event.target.closest("[data-partner-edit]");
        const deleteButton = event.target.closest("[data-partner-delete]");
        if (editButton) beginPartnerEdit(editButton.dataset.partnerEdit);
        if (deleteButton) deletePartner(deleteButton.dataset.partnerDelete);
    });
    document.getElementById("submission-filter").addEventListener("change", renderSubmissions);
    document.getElementById("refresh-submissions").addEventListener("click", async () => {
        const button = document.getElementById("refresh-submissions");
        button.disabled = true;
        try {
            await loadSubmissions();
            setStatus("Daftar pengajuan berhasil dimuat ulang.", "success");
        } catch (error) {
            console.error("Gagal memuat ulang pengajuan:", error);
            setStatus(`Gagal memuat pengajuan: ${error.message}`, "error");
        } finally {
            button.disabled = false;
        }
    });
    document.getElementById("submission-list").addEventListener("click", (event) => {
        const card = event.target.closest(".submission-card");
        if (!card) return;
        if (event.target.closest("[data-submission-save]")) saveSubmission(card);
        if (event.target.closest("[data-submission-delete]")) deleteSubmission(card.dataset.submissionId);
    });

    document.getElementById("item-list").addEventListener("click", (event) => {
        const editButton = event.target.closest("[data-edit]");
        const deleteButton = event.target.closest("[data-delete]");
        const previewButton = event.target.closest("[data-preview]");
        if (editButton) beginEdit(editButton.dataset.edit);
        if (deleteButton) deleteItem(deleteButton.dataset.delete);
        if (previewButton) openAdminPreview(previewButton.dataset.preview, previewButton.dataset.previewType, previewButton.dataset.previewTitle);
    });

    document.getElementById("item-image").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX_FILE_SIZE) {
            event.target.value = "";
            setStatus("Gambar pengalaman harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "error");
            return;
        }

        document.getElementById("remove-attachment").checked = false;
        document.getElementById("item-image").disabled = false;
        setAssetPreview(URL.createObjectURL(file), "image", "image-preview", "image-preview-image");
    });

    document.getElementById("item-logo").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX_FILE_SIZE) {
            event.target.value = "";
            setStatus("Logo penyedia harus PNG/JPG/WebP dengan ukuran maksimum 10 MB.", "error");
            return;
        }
        document.getElementById("remove-logo").checked = false;
        document.getElementById("item-logo").disabled = false;
        setAssetPreview(URL.createObjectURL(file), "image", "logo-preview", "logo-preview-image");
    });

    document.getElementById("item-certificate").addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;
        if (!allowedFileTypes.has(file.type) || file.size > MAX_FILE_SIZE) {
            event.target.value = "";
            setStatus("Bukti sertifikat harus PNG/JPG/WebP/PDF dengan ukuran maksimum 10 MB.", "error");
            return;
        }
        document.getElementById("remove-certificate").checked = false;
        document.getElementById("item-certificate").disabled = false;
        document.getElementById("item-certificate").required = false;
        setAssetPreview(
            URL.createObjectURL(file),
            file.type === "application/pdf" ? "pdf" : "image",
            "certificate-preview",
            "certificate-preview-image",
            "certificate-preview-pdf"
        );
    });

    document.getElementById("remove-attachment").addEventListener("change", (event) => {
        document.getElementById("item-image").disabled = event.target.checked;
        document.getElementById("image-preview").hidden = event.target.checked;
    });
    document.getElementById("remove-logo").addEventListener("change", (event) => {
        document.getElementById("item-logo").disabled = event.target.checked;
        document.getElementById("logo-preview").hidden = event.target.checked;
    });
    document.getElementById("remove-certificate").addEventListener("change", (event) => {
        document.getElementById("item-certificate").disabled = event.target.checked;
        document.getElementById("certificate-preview").hidden = event.target.checked;
        document.getElementById("item-certificate").required = !event.target.checked
            && !state.items.some((item) => item.id === document.getElementById("item-id").value && certificateUrl(item));
    });

    document.getElementById("admin-asset-viewer").querySelector(".viewer-close").addEventListener("click", () => {
        const video = document.getElementById("admin-viewer-video");
        video.pause();
        video.removeAttribute("src");
        document.getElementById("admin-asset-viewer").close();
    });
    document.getElementById("admin-asset-viewer").addEventListener("click", (event) => {
        if (event.target === event.currentTarget) {
            document.getElementById("admin-viewer-video").pause();
            event.currentTarget.close();
        }
    });
    document.getElementById("admin-asset-viewer").addEventListener("close", () => {
        const video = document.getElementById("admin-viewer-video");
        video.pause();
        video.removeAttribute("src");
    });

    setEditorKind();
    initialize();
});

function openAdminPreview(url, type, title) {
    const dialog = document.getElementById("admin-asset-viewer");
    const isPDF = type === "pdf";
    const isVideo = type === "video";
    document.getElementById("admin-viewer-title").textContent = title || "Preview file";
    document.getElementById("admin-viewer-open").href = url;
    document.getElementById("admin-viewer-image").hidden = isPDF || isVideo;
    document.getElementById("admin-viewer-pdf").hidden = !isPDF;
    document.getElementById("admin-viewer-video").hidden = !isVideo;
    if (isPDF) {
        document.getElementById("admin-viewer-pdf").src = url;
        document.getElementById("admin-viewer-image").removeAttribute("src");
        document.getElementById("admin-viewer-video").removeAttribute("src");
    } else if (isVideo) {
        document.getElementById("admin-viewer-video").src = url;
        document.getElementById("admin-viewer-video").load();
        document.getElementById("admin-viewer-image").removeAttribute("src");
        document.getElementById("admin-viewer-pdf").removeAttribute("src");
    } else {
        document.getElementById("admin-viewer-image").src = url;
        document.getElementById("admin-viewer-pdf").removeAttribute("src");
        document.getElementById("admin-viewer-video").removeAttribute("src");
    }
    dialog.showModal();
}
