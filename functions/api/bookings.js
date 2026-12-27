export async function onRequestPost({ request, env }) {
  try {
    const origin = request.headers.get("Origin");
    if (origin !== new URL(request.url).origin) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!request.headers.get("Content-Type")?.includes("application/json")) {
      return Response.json({ error: "Invalid content type" }, { status: 415 });
    }

    const raw = await request.text();

    if (raw.length > 12000) {
      return Response.json({ error: "Request too large" }, { status: 413 });
    }

    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return Response.json({error:"Invalid request"},{status:400});
    const requestId = data.request_id;
    if (typeof requestId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) return Response.json({error:"Refresh the page and try again."},{status:400});

    const clean = (v, max) =>
      typeof v === "string" ? v.trim().slice(0, max) : "";

    const name = clean(data.customer_name, 100);
    const mobile = clean(data.mobile, 20);
    const email = clean(data.email, 150);
    const service = clean(data.service, 100);
    const date = clean(data.event_date, 10);
    const location = clean(data.location, 250);
    const budget = clean(data.budget, 100);
    const requirements = clean(data.requirements, 2000);

    if (!name || !/^(?:\+91)?[6-9]\d{9}$/.test(mobile)
        || !["Wedding Coverage","Photography","Films & Cinematography","Digital Content","Post-Production","Creative Designing"].includes(service) || !location
        || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return Response.json({
        error: "Please enter valid booking details."
      }, { status: 400 });
    }

    const parsed = new Date(date + "T00:00:00Z");

    const today = new Date(Date.now() + 19800000)
      .toISOString().slice(0, 10);

    if (isNaN(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== date ||
        date < today) {
      return Response.json({
        error: "Please select a valid event date."
      }, { status: 400 });
    }

    // Cloudflare Turnstile Security

    const token = clean(data.turnstile_token, 2048);

    if (!token) {
      return Response.json({
        error: "Please complete security verification."
      }, { status: 400 });
    }

    if (!env.TURNSTILE_SECRET_KEY) {
      return Response.json({
        error: "Security configuration unavailable."
      }, { status: 503 });
    }

    const verifyData = new URLSearchParams();

    verifyData.append("secret", env.TURNSTILE_SECRET_KEY);
    verifyData.append("response", token);

    const ip = request.headers.get("CF-Connecting-IP");

    if (ip) {
      verifyData.append("remoteip", ip);
    }

    const verifyResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: verifyData
      }
    );

    if (!verifyResponse.ok) {
      return Response.json({
        error: "Security service unavailable. Please try again."
      }, { status: 503 });
    }

    const verification = await verifyResponse.json();

    if (!verification.success) {
      const codes = verification["error-codes"] || [];
      const message = codes.includes("invalid-input-secret") || codes.includes("missing-input-secret")
        ? "Security configuration error. Please contact the studio."
        : codes.includes("timeout-or-duplicate")
        ? "Security token expired. Please retry after verification."
        : "Security verification failed. Please try again.";
      console.warn("Booking Turnstile rejected", codes);
      return Response.json({error: message}, {status:403});
    }
    if (verification.hostname !== new URL(request.url).hostname) {
      return Response.json({error:"Security hostname mismatch. Please contact the studio."},{status:403});
    }
    // Accept legacy widgets without an action; reject other named actions.
    if (verification.action && verification.action !== "booking") {
      return Response.json({error:"Security action mismatch. Please refresh the page."},{status:403});
    }

    // Generate Unique Booking ID

    const bookingId = "CS-" + requestId.toUpperCase();

    // Save Booking to D1 Database

    await env.DB.prepare(`
      INSERT INTO bookings
      (booking_id, customer_name, mobile, email,
       service, event_date, location, budget,
       requirements, status)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending'
      WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE booking_id = ?)
    `).bind(
      bookingId, name, mobile, email,
      service, date, location, budget, requirements, bookingId
    ).run();

    return Response.json({
      success: true,
      booking_id: bookingId,
      status: "Pending",
      message: "Booking request received successfully."
    }, { status: 201 });

  } catch (error) {
    return Response.json({
      success: false,
      error: "Unable to process booking request."
    }, { status: 400 });
  }
}
