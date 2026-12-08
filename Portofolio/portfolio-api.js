export async function fetchPortfolioData() {
    const response = await fetch("/api/content", {
        headers: { Accept: "application/json" }
    });
    if (!response.ok) {
        throw new Error(`Portfolio API returned HTTP ${response.status}`);
    }

    const data = await response.json();
    const requiredArrays = ["items", "providers", "partners", "workMedia"];
    if (!data || requiredArrays.some((key) => !Array.isArray(data[key]))) {
        throw new Error("Portfolio API returned an invalid data format.");
    }
    if (!data.settings || typeof data.settings !== "object") {
        throw new Error("Portfolio API returned invalid site settings.");
    }
    return data;
}
