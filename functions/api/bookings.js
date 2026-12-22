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
        || !service || !location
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

    const bookingId = "CS-" + crypto.randomUUID().toUpperCase();

    await env.DB.prepare(`
      INSERT INTO bookings
      (booking_id, customer_name, mobile, email,
       service, event_date, location, budget,
       requirements, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
    `).bind(
      bookingId, name, mobile, email,
      service, date, location, budget, requirements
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
