export async function onRequestGet({ env }) {
    if (!env.APPS_SCRIPT_URL) {
        return Response.json({ error: "Portfolio API is not configured." }, { status: 503 });
    }

    let response;
    try {
        response = await fetch(env.APPS_SCRIPT_URL, {
            headers: { Accept: "application/json" },
            redirect: "follow"
        });
    } catch (error) {
        console.error("Apps Script request failed:", error);
        return Response.json({ error: "Portfolio data is temporarily unavailable." }, { status: 502 });
    }

    if (!response.ok) {
        console.error("Apps Script returned HTTP", response.status);
        return Response.json({ error: "Portfolio data is temporarily unavailable." }, { status: 502 });
    }

    let payload;
    try {
        payload = await response.json();
    } catch (error) {
        console.error("Apps Script returned invalid JSON:", error);
        return Response.json({ error: "Portfolio data service returned an invalid response." }, { status: 502 });
    }
    if (!payload || payload.error) {
        console.error("Apps Script data error:", payload?.error || "Empty response");
        return Response.json({ error: "Portfolio data is not initialized." }, { status: 502 });
    }

    return Response.json(payload, {
        headers: { "Cache-Control": "public, max-age=60" }
    });
}
