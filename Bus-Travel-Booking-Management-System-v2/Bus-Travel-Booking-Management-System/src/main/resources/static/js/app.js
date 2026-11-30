const API_URL = "/api/v1/bus-bookings";
const byId = id => document.getElementById(id);
const today = new Date().toLocaleDateString("en-CA");

function message(el, text, type = "success") {
    if (!el) return;
    el.textContent = text;
    if (el.classList.contains("alert")) {
        el.hidden = !text;
        el.className = `alert ${type}`;
        el.hidden = !text;
        return;
    }
    el.style.color = type === "error" ? "#be123c" : type === "warning" ? "#b45309" : "#047857";
}

function cell(row, value) {
    const td = document.createElement("td");
    td.textContent = value ?? "";
    row.appendChild(td);
}

function renderRows(bookings, tbody, withActions = false, colspan = 9) {
    if (!tbody) return;
    tbody.replaceChildren();
    if (!Array.isArray(bookings) || bookings.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = colspan;
        td.className = "empty-cell";
        td.textContent = "No bookings found for this selection.";
        tr.appendChild(td); tbody.appendChild(tr); return;
    }
    bookings.forEach(b => {
        const tr = document.createElement("tr");
        [b.bookingID,b.passengerName,b.busNumber,b.source,b.destination,b.travelDate,b.seatNumber,`₹ ${Number(b.ticketFare).toFixed(2)}`].forEach((v,i) => {
            cell(tr,v);
            const td = tr.lastChild;
            if (i === 0) td.className = "id-cell";
            if (i === 6) { td.textContent = ""; const sb = document.createElement("span"); sb.className = "seat-badge"; sb.textContent = v; td.appendChild(sb); }
            if (i === 7) td.className = "fare-cell";
        });
        if (withActions) {
            const td = document.createElement("td");
            const edit = document.createElement("button"); edit.className = "action-btn edit-btn"; edit.textContent = "Edit";
            edit.addEventListener("click", () => location.href = `/add.html?id=${encodeURIComponent(b.bookingID)}`);
            const del = document.createElement("button"); del.className = "action-btn delete-btn"; del.textContent = "Delete";
            del.addEventListener("click", () => deleteBooking(b.bookingID));
            td.append(edit,del); tr.appendChild(td);
        }
        tbody.appendChild(tr);
    });
}

async function fetchBookings(url = API_URL) {
    const response = await fetch(url);
    if (!response.ok) {
        let detail = "Unable to retrieve bookings.";
        try { const body = await response.json(); detail = body.error || body.message || detail; } catch (_) {}
        throw new Error(detail);
    }
    return response.json();
}

async function deleteBooking(id) {
    if (!confirm("Are you sure you want to delete this booking?")) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Unable to delete this booking.");
        await initBookingsPage();
    } catch (e) { message(byId("tableMessage"), e.message, "error"); }
}

async function initBookingsPage() {
    const tbody = byId("bookingTableBody");
    if (!tbody) return;
    try {
        const bookings = await fetchBookings();
        renderRows(bookings, tbody, true, 9);
        if (byId("bookingCount")) byId("bookingCount").textContent = `${bookings.length} RECORD(S)`;
    } catch (e) { message(byId("tableMessage"), e.message, "error"); }
}

function updatePreview() {
    const v = id => (byId(id)?.value || "").trim();
    const set = (id, text) => { if (byId(id)) byId(id).textContent = text; };
    set("pvFrom", v("source") || "Source");
    set("pvTo", v("destination") || "Destination");
    set("pvName", v("passengerName") || "—");
    set("pvBus", v("busNumber") || "—");
    set("pvSeat", v("seatNumber") || "—");
    set("pvFare", v("ticketFare") ? `₹ ${Number(v("ticketFare")).toFixed(2)}` : "—");
    set("pvDate", v("travelDate") || "—");
}

async function initAddPage() {
    const form = byId("bookingForm");
    if (!form) return;
    const params = new URLSearchParams(location.search);
    const editId = params.get("id");
    // Only restrict to future dates when creating; existing bookings may have past dates
    if (!editId) byId("travelDate").min = today;

    form.querySelectorAll("input").forEach(i => {
        i.addEventListener("input", updatePreview);
        i.addEventListener("blur", () => i.classList.add("touched"));
    });

    if (editId) {
        byId("formEyebrow").textContent = "BOOKING MANAGEMENT / EDIT";
        byId("formTitle").textContent = "Edit booking details";
        byId("formSubtitle").textContent = "Update the details below and save your changes.";
        byId("saveButton").innerHTML = 'Update booking <span>→</span>';
        try {
            const b = await fetchBookings(`${API_URL}/${encodeURIComponent(editId)}`);
            ["bookingID","passengerName","busNumber","source","destination","travelDate","seatNumber","ticketFare"].forEach(k => byId(k).value = b[k] ?? "");
            updatePreview();
        } catch (e) { message(byId("formMessage"), e.message, "error"); }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        form.querySelectorAll("input").forEach(i => i.classList.add("touched"));
        if (!form.reportValidity()) return;
        const id = byId("bookingID").value;
        const data = {
            passengerName: byId("passengerName").value.trim(), busNumber: byId("busNumber").value.trim(),
            source: byId("source").value.trim(), destination: byId("destination").value.trim(),
            travelDate: byId("travelDate").value, seatNumber: Number(byId("seatNumber").value), ticketFare: Number(byId("ticketFare").value)
        };
        const btn = byId("saveButton");
        btn.disabled = true;
        try {
            const response = await fetch(id ? `${API_URL}/${id}` : API_URL, { method: id ? "PUT" : "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(data) });
            if (!response.ok) { let body={}; try{body=await response.json();}catch(_){} throw new Error(body.error || body.message || "Booking could not be saved."); }
            const saved = await response.json();
            if (id) {
                // After an update, go straight to the bookings list
                message(byId("formMessage"), "Booking updated successfully. Redirecting to bookings…");
                setTimeout(() => location.href = "/bookings.html", 900);
            } else {
                message(byId("formMessage"), `Booking added successfully. Booking ID: ${saved.bookingID}`);
                form.reset(); form.querySelectorAll("input").forEach(i => i.classList.remove("touched"));
                byId("bookingID").value = ""; updatePreview();
                btn.disabled = false;
            }
        } catch (e) { message(byId("formMessage"), e.message, "error"); btn.disabled = false; }
    });
}

function initReportForms() {
    document.querySelectorAll(".report-form").forEach(form => {
        const date = form.querySelector('input[type="date"]'); if (date) date.min = today;
        form.addEventListener("submit", event => {
            event.preventDefault();
            const type = form.dataset.report;
            const params = new URLSearchParams(new FormData(form));
            location.href = `/report-result.html?type=${encodeURIComponent(type)}&${params.toString()}`;
        });
    });
}

async function initReportResult() {
    const tbody = byId("resultTableBody");
    if (!tbody) return;
    const params = new URLSearchParams(location.search);
    const type = params.get("type");
    const labels = {route:"Route report",date:"Travel date report",passenger:"Passenger report"};
    const descriptions = {route:`Route: ${params.get("source") || ""} → ${params.get("dest") || ""}`,date:`Travel date: ${params.get("travelDate") || ""}`,passenger:`Passenger: ${params.get("passengerName") || ""}`};
    if (!labels[type]) { message(byId("resultMessage"), "Invalid report. Please select a report again.", "error"); return; }
    byId("resultTitle").textContent = labels[type]; byId("resultDescription").textContent = descriptions[type];
    const endpoint = {route:"route",date:"date",passenger:"passenger"}[type];
    const query = new URLSearchParams();
    if (type === "route") { query.set("source",params.get("source")); query.set("dest",params.get("dest")); }
    if (type === "date") query.set("travelDate",params.get("travelDate"));
    if (type === "passenger") query.set("passengerName",params.get("passengerName"));
    try {
        const bookings = await fetchBookings(`${API_URL}/reports/${endpoint}?${query.toString()}`);
        renderRows(bookings,tbody,false,8);
        byId("resultCount").textContent = `${bookings.length} RESULT(S)`;
        message(byId("resultMessage"), `${bookings.length} matching booking(s) found.`);
    } catch (e) { message(byId("resultMessage"),e.message,"error"); }
}

document.addEventListener("DOMContentLoaded", () => {
    initAddPage(); initBookingsPage(); initReportForms(); initReportResult();
});
