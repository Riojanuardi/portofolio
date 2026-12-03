const skillRules = [
    {
        title: "Infrastruktur Jaringan",
        keywords: ["network", "jaringan", "networking", "switch", "routing", "router", "cabling"]
    },
    {
        title: "MikroTik Routing & Switching",
        keywords: ["mikrotik", "mtcna", "mtcre", "mtcine"]
    },
    {
        title: "Cisco Networking",
        keywords: ["cisco", "ccnav7", "ccna", "networking essentials"]
    },
    {
        title: "Wireless & Cabling",
        keywords: ["wireless", "wlan", "cabling", "access point", "ruijie", "ruckus"]
    },
    {
        title: "Data Center",
        keywords: ["data center", "datacenter", "bssn"]
    },
    {
        title: "Cybersecurity & SecOps",
        keywords: ["cybersecurity", "cyber security", "security operations", "secops", "fortinet"]
    },
    {
        title: "IT Training",
        keywords: ["trainer", "training", "pelatihan", "multimatics"]
    },
    {
        title: "Website Management",
        keywords: ["website", "web management"]
    }
];

const skillSymbols = ["⌘", "◉", "▤", "⌑", "▧", "⌨"];

function normalizeText(value) {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

export function analyzeSkills(items) {
    const evidence = items.filter((item) => item.kind === "experience" || item.kind === "certification");

    return skillRules.flatMap((rule, index) => {
        const matches = evidence.filter((item) => {
            const text = normalizeText([
                item.title,
                item.organization,
                item.description,
                item.category
            ].join(" "));
            return rule.keywords.some((keyword) => text.includes(normalizeText(keyword)));
        });
        const experienceCount = matches.filter((item) => item.kind === "experience").length;
        const certificationCount = matches.filter((item) => item.kind === "certification").length;

        if (!experienceCount && !certificationCount) return [];

        return [{
            title: rule.title,
            symbol: skillSymbols[index % skillSymbols.length],
            experienceCount,
            certificationCount,
            evidence: matches
        }];
    });
}
