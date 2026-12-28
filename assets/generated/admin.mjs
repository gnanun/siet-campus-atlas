(() => {
  // explore-campus/navigation/route.mjs
  var perimeterOf = (d) => d.places.find((p) => p.kind === "boundary").pts;
  var dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  var gps = ([x, y]) => [13.378 - y / 110635, 77.092 + x / 108320];
  var local = (lat, lon) => [(lon - 77.092) * 108320, (13.378 - lat) * 110635];
  function inside([x, y], pts) {
    let c = false;
    pts.forEach(([a, b], i) => {
      let [u, v] = pts[(i + 1) % pts.length];
      if (b > y != v > y && x < (u - a) * (y - b) / (v - b) + a) c = !c;
    });
    return c;
  }
  var center = (p) => p.pts.reduce(([x, y], [a, b]) => [x + a / p.pts.length, y + b / p.pts.length], [0, 0]);
  function project(p, a, b) {
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (dist(a, b) ** 2 || 1)));
    return a.map((v, i) => v + t * (b[i] - v));
  }
  var edges = (lines) => lines.flatMap((l) => l.slice(1).map((b, i) => [l[i], b]));
  function snap(p, segments) {
    let best = { d: Infinity };
    for (let e of segments) {
      let point = project(p, ...e), d = dist(point, p);
      if (d < best.d) best = { point, d, e };
    }
    return best;
  }
  function approach(place, segments) {
    if (place.kind === "gate") return { point: place.point, d: 0 };
    if (Array.isArray(place)) return snap(place, segments);
    if (place.gates?.length) {
      let gate = place.gates[place.gateIndex || 0];
      return { point: gate.path.at(-1), gate, d: 0 };
    }
    let hits = place.pts.map((x) => snap(x, segments));
    for (let [a, b] of segments) {
      for (let [u, v] of edges([[...place.pts, place.pts[0]]])) {
        for (let point of [a, b]) hits.push({ point, e: [a, b], d: dist(point, project(point, u, v)) });
      }
    }
    return hits.sort((a, b) => a.d - b.d || dist(a.point, center(place)) - dist(b.point, center(place)))[0];
  }
  function length(path) {
    return edges([path]).reduce((n, e) => n + dist(...e), 0);
  }
  var key = (p) => p.map((x) => Math.round(x * 1e5)).join(":");
  function allowed(g, m, strict) {
    return !g.closed && g.modes.includes(m) && (!strict || g.status === "surveyed" && validSurvey(g)) && !(g.kind === "stairs" && m !== "walk");
  }
  function available(d, mode = "walk", strict = false) {
    const { base, links } = accessNetwork(d);
    const permitted = base.filter((e, i) => !d.closed.includes(i) && (!strict || !d.gaps.includes(i)) && (d.modes[i] || ["walk"]).includes(mode));
    return permitted.concat(edges(links.filter((l) => allowed(l.gate, mode, strict)).map((l) => l.path)));
  }
  var cross = ([a, b], [x, y]) => a * y - b * x;
  var minus = (a, b) => a.map((v, i) => v - b[i]);
  function intersection([a, b], [c, d]) {
    let u = minus(b, a), v = minus(d, c), w = minus(c, a), det = cross(u, v);
    if (Math.abs(det) < 1e-9) return;
    let t = cross(w, v) / det, s = cross(w, u) / det;
    if (t >= 0 && s >= 0 && t <= 1 && s <= 1) return a.map((x, i) => x + t * u[i]);
  }
  function clearLine(a, b, data) {
    if (!inside(a, perimeterOf(data)) || !inside(b, perimeterOf(data))) return false;
    if (data.walls?.some((e) => intersection([a, b], e))) return false;
    return !data.places.some((q) => ["building", "fountain"].includes(q.kind) && (inside(a, q.pts) || inside(b, q.pts) || edges([[...q.pts, q.pts[0]]]).some((e) => intersection([a, b], e))));
  }
  function routes(data, from, to, strict = false, mode = "walk", weight = dist) {
    const all = available(data, mode, strict);
    const a = approach(from, all), b = approach(to, all), empty = { a, b, paths: [] };
    if (from.restricted || to.restricted) return empty;
    if ([a, b].some((s) => !s.point || s.d > 20 || s.gate && !allowed(s.gate, mode, strict))) return empty;
    if ([from, to].some((p, i) => Array.isArray(p) && !clearLine(p, [a, b][i].point, data))) return empty;
    if (strict && [from, to].some((p) => p.kind === "gate")) return empty;
    let graph = /* @__PURE__ */ new Map(), points = /* @__PURE__ */ new Map();
    function link(x, y) {
      let k = key(x);
      points.set(k, x);
      if (!graph.has(k)) graph.set(k, /* @__PURE__ */ new Set());
      if (k !== key(y)) graph.get(k).add(key(y));
    }
    let cuts = all.map((e) => [...e]);
    for (let i = 0; i < all.length; i++) {
      let [u, v] = all[i];
      for (let s of [a, b]) if (dist(s.point, project(s.point, u, v)) < 1e-5) cuts[i].push(s.point);
      for (let j = i + 1; j < all.length; j++) {
        let [x, y] = all[j];
        if ([0, 1].some((k) => Math.max(u[k], v[k]) + 1e-5 < Math.min(x[k], y[k]) || Math.max(x[k], y[k]) + 1e-5 < Math.min(u[k], v[k]))) continue;
        let h = intersection(all[i], all[j]);
        if (h) {
          cuts[i].push(h);
          cuts[j].push(h);
        }
        for (let q of [u, v]) if (dist(q, project(q, x, y)) < 1e-5) cuts[j].push(q);
        for (let q of [x, y]) if (dist(q, project(q, u, v)) < 1e-5) cuts[i].push(q);
      }
      cuts[i].sort((x, y) => dist(x, u) - dist(y, u));
      for (let [x, y] of edges([cuts[i]])) {
        link(x, y);
        link(y, x);
      }
    }
    let start = key(a.point), end = key(b.point);
    if (!graph.has(start) || !graph.has(end)) return empty;
    points.set(start, a.point);
    points.set(end, b.point);
    function solve(block) {
      let cost = /* @__PURE__ */ new Map([[start, 0]]), prev = /* @__PURE__ */ new Map(), todo = /* @__PURE__ */ new Set([start]);
      while (todo.size) {
        let k, low = Infinity;
        for (let v of todo) {
          let w = cost.get(v);
          if (w < low) {
            low = w;
            k = v;
          }
        }
        if (k === end) {
          let path = [];
          while (k) {
            path.unshift(points.get(k));
            k = prev.get(k);
          }
          return path;
        }
        todo.delete(k);
        for (let j of graph.get(k)) {
          if (block?.includes(k) && block.includes(j)) continue;
          let c = low + weight(points.get(j), points.get(k));
          if (c < (cost.get(j) ?? Infinity)) {
            cost.set(j, c);
            prev.set(j, k);
            todo.add(j);
          }
        }
      }
    }
    let main = solve(), alt = main && edges([main]).map((e) => solve(e.map(key))).filter(Boolean).sort((a2, b2) => length(a2) - length(b2))[0];
    return { a, b, paths: [main, alt].filter(Boolean) };
  }
  function accessNetwork(data) {
    let base = edges(data.lines), links = [];
    for (let p of data.places) for (let gate of p.gates || []) {
      let joint = snap(gate.path[0], base);
      let path = [joint.point, ...gate.path.slice(1)];
      links.push({ p, gate, joint, path });
    }
    return { base, links, all: [...base, ...edges(links.map((l) => l.path))] };
  }
  function validSurvey(g) {
    if (typeof g.surveyor !== "string" || !g.surveyor.trim() || g.surveyor.length > 100 || !/^\d{4}-\d{2}-\d{2}$/.test(g.surveyDate)) return false;
    const date = /* @__PURE__ */ new Date(g.surveyDate + "T00:00:00Z");
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === g.surveyDate && g.surveyDate <= new Date(Date.now() + 198e5).toISOString().slice(0, 10);
  }
  function checkGates(data) {
    if (data.places.filter((p) => p.kind === "boundary").length !== 1) throw Error("Exactly one boundary is required");
    let { links } = accessNetwork(data);
    if (links.length > 150) throw Error("Too many entrances");
    for (let { p, gate: g, joint, path } of links) {
      if (!["building", "park", "sports", "parking", "fountain"].includes(p.kind) || !g.label?.trim() || !g.source?.trim() || !["estimated", "surveyed"].includes(g.status) || !["walkway", "ramp", "stairs", "drive"].includes(g.kind)) throw Error("Enter a name, evidence and access type");
      if (g.status === "surveyed" && !validSurvey(g)) throw Error("Enter a surveyor and a valid on-site survey date");
      if (!g.modes.length || !g.modes.every((m) => ["walk", "chair", "bike", "car", "cycle"].includes(m)) || g.kind === "stairs" && g.modes.some((m) => m !== "walk") || g.kind !== "drive" && g.modes.some((m) => ["car", "bike", "cycle"].includes(m))) throw Error("Incompatible modes");
      if (path.length < 2 || path.length > 100 || joint.d > 4 || !g.path.every((v) => v.length === 2 && v.every(Number.isFinite))) throw Error("Begin on a mapped road and use at least two valid points");
      if (snap(path.at(-1), edges([[...p.pts, p.pts[0]]])).d > 3) throw Error("End within 3 m of the destination perimeter");
      for (let [a, b] of edges([path])) {
        let n = Math.ceil(dist(a, b) * 5);
        if (!clearLine(a, b, data) && dist(b, path.at(-1)) > 1e-3) throw Error("Obstructed link");
        if (!n || n > 4e3) throw Error("Remove duplicate or distant points");
        for (let i = 0; i <= n; i++) {
          let v = a.map((x, k) => x + (b[k] - x) * i / n);
          if (!inside(v, perimeterOf(data)) || data.places.some((q) => ["building", "fountain"].includes(q.kind) && inside(v, q.pts) && !(q === p && dist(v, path.at(-1)) < 0.05))) throw Error("Path leaves the campus or crosses a building");
        }
      }
    }
    return true;
  }

  // frontend/admin/survey.mjs
  function survey(root, data, place, edit2) {
    root.replaceChildren();
    if (!place || ["road", "boundary", "gate"].includes(place.kind)) return;
    root.innerHTML = `<h3>Entrance survey</h3>
 <p>Drag white handles to adjust an approach. Select a road first, trace the public approach, then mark the door or gate. Use GPS outdoors over HTTPS. Check every point before publishing.</p>
 <select aria-label="Approach" id="existing"></select>
 <canvas style="width:100%;height:auto;cursor:crosshair;background:#122a39" width="960" height="540"></canvas>
 <button id="zoomIn">+</button> <button id="zoomOut">−</button> <button id="undo">Undo point</button> <button id="locate">Add GPS fix</button>
 <p role="status" id="feedback"></p>
 <label>Latitude, longitude<input id="coords" placeholder="Decimal degrees"></label>
 <button id="addPoint">Add coordinate</button>
 <label>Entrance name<input id="label" placeholder="Public entrance"></label>
 <label>Source or survey notes<input id="source" placeholder="Site observation, date and notes"></label>
 <label>Type<select id="kind"><option>walkway</option><option>stairs</option><option>ramp</option><option>drive</option></select></label>
 <label>Evidence<select id="status"><option>estimated</option><option>surveyed</option></select></label>
 <label>Surveyor ID (required for surveyed status)<input id="surveyor" maxlength="100"></label>
 <label>Site visit date<input id="surveyDate" type="date"></label>
 <label><input type="checkbox" id="closed">Closed to everyone</label>
 <fieldset><legend>Allowed modes on this approach</legend>${["walk", "chair", "bike", "car", "cycle"].map((m) => '<label><input type="checkbox" id="' + m + '">' + m + "</label>").join("")}</fieldset>
 <button id="stage">Check and apply to draft</button> <button id="export">Export GeoJSON</button>
 <p>Use Review &amp; publish below to save the draft. Changing the selected place discards unsaved work.</p>`;
    let $2 = (id) => root.querySelector("#" + id), canvas = root.querySelector("canvas"), c = canvas.getContext("2d");
    let path = [], focus = center(place), scale = 2, roads = edges(data.lines), outline = edges([[...place.pts, place.pts[0]]]);
    let feedback = (x) => $2("feedback").textContent = x;
    let project2 = ([x, y]) => [480 + (x - focus[0]) * scale, 270 + (y - focus[1]) * scale];
    function draw() {
      c.clearRect(0, 0, 960, 540);
      function line(pts, color, fill = false, width = 2) {
        c.beginPath();
        pts.forEach((p) => c.lineTo(...project2(p)));
        c.strokeStyle = color;
        c.lineWidth = width;
        if (fill) {
          c.fillStyle = color;
          c.fill();
        } else c.stroke();
      }
      for (let p of data.places) line(p.pts, p === place ? "#37c8ac" : p.kind === "road" ? "#94adb9" : p.kind === "boundary" ? "#224d49" : "#648797", true);
      data.lines.forEach((l) => line(l, "#27374b", false, 4));
      line(path, "#ffc358", false, 5);
      for (let v of path) {
        c.beginPath();
        c.arc(...project2(v), 6, 0, 7);
        c.fillStyle = "#fff";
        c.fill();
      }
      c.fillStyle = "white";
      c.font = "24px sans-serif";
      c.fillText(place.name + " · N ↑ · " + path.length + " points", 18, 34);
    }
    function populate(i = "new") {
      let gates = JSON.parse(edit2.value).gates || [];
      $2("existing").replaceChildren(new Option("Add an approach", "new"), ...gates.map((g, k) => new Option(g.label, k)));
      $2("existing").value = i;
      let gate = gates[i] || { label: "", source: "", status: "estimated", kind: "walkway", modes: ["walk"], path: [] };
      path = structuredClone(gate.path);
      for (let k of ["surveyor", "surveyDate"]) $2(k).value = gate[k] || "";
      for (let k of ["label", "source", "status", "kind"]) $2(k).value = gate[k];
      for (let m of ["walk", "chair", "bike", "car", "cycle"]) $2(m).checked = gate.modes.includes(m);
      $2("closed").checked = !!gate.closed;
      draw();
    }
    populate(place.gates?.length ? "0" : "new");
    $2("existing").onchange = (e) => populate(e.target.value);
    function add(v) {
      let match = snap(v, path.length ? outline : roads);
      if (!path.length && match.d > 4) return feedback("First point must be within 4 m of a road centreline.");
      if (!path.length || match.d <= 1) v = match.point;
      if (path.length && dist(v, path.at(-1)) < 0.2) return feedback("Duplicate point");
      path.push(v);
      feedback("Point " + path.length + " · " + gps(v).map((n) => n.toFixed(7)).join(", "));
      draw();
    }
    let drag = -1, moved = false;
    function cursor(e) {
      let b = canvas.getBoundingClientRect();
      return [focus[0] + ((e.clientX - b.left) * 960 / b.width - 480) / scale, focus[1] + ((e.clientY - b.top) * 540 / b.height - 270) / scale];
    }
    canvas.onpointerdown = (e) => {
      moved = false;
      drag = path.findIndex((v) => dist(v, cursor(e)) * scale < 13);
      if (drag >= 0) canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (drag < 0) return;
      moved = true;
      let v = cursor(e), hit = snap(v, drag === 0 ? roads : outline);
      path[drag] = hit.d < 2 ? hit.point : v;
      if ($2("status").value === "surveyed") $2("status").value = "estimated";
      draw();
      feedback("Draft moved. Check and apply before publishing.");
    };
    canvas.onpointerup = canvas.onpointercancel = () => drag = -1;
    canvas.onclick = (e) => {
      if (moved) {
        moved = false;
        return;
      }
      let box = canvas.getBoundingClientRect();
      add([focus[0] + ((e.clientX - box.left) * 960 / box.width - 480) / scale, focus[1] + ((e.clientY - box.top) * 540 / box.height - 270) / scale]);
    };
    $2("zoomIn").onclick = () => {
      scale = Math.min(8, scale * 1.5);
      draw();
    };
    $2("zoomOut").onclick = () => {
      scale = Math.max(0.45, scale / 1.5);
      draw();
    };
    $2("undo").onclick = () => {
      path.pop();
      draw();
      feedback("Last point removed");
    };
    $2("addPoint").onclick = () => {
      let xy = $2("coords").value.trim().split(/[, ]+/).map(Number);
      if (xy.length !== 2 || !xy.every(Number.isFinite)) return feedback("Enter latitude, longitude");
      add(local(...xy));
    };
    $2("locate").onclick = () => {
      if (!navigator.geolocation) return feedback("GPS requires HTTPS or localhost");
      feedback("Waiting for GPS…");
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        let { latitude, longitude, accuracy } = coords;
        $2("coords").value = latitude + ", " + longitude;
        if (accuracy > 6) return feedback("Accuracy ±" + Math.ceil(accuracy) + " m. Retry outside. Point not added.");
        add(local(latitude, longitude));
        feedback($2("feedback").textContent + " · GPS ±" + Math.ceil(accuracy) + " m");
      }, () => feedback("GPS unavailable. Check permission or add coordinates manually."), { enableHighAccuracy: true, maximumAge: 0, timeout: 2e4 });
    };
    function record() {
      let g = { path, closed: $2("closed").checked, modes: ["walk", "chair", "bike", "car", "cycle"].filter((k) => $2(k).checked) };
      for (let k of ["label", "kind", "status", "source"]) g[k] = $2(k).value.trim();
      if (g.status === "surveyed") {
        g.surveyor = $2("surveyor").value.trim();
        g.surveyDate = $2("surveyDate").value;
      }
      return g;
    }
    $2("stage").onclick = () => {
      try {
        let d = structuredClone(data), p = JSON.parse(edit2.value), g = record();
        p.gates ?? (p.gates = []);
        let i = $2("existing").value === "new" ? p.gates.length : Number($2("existing").value);
        p.gates[i] = g;
        d.places[d.places.findIndex((x) => x.id === place.id)] = p;
        checkGates(d);
        if (g.status === "surveyed" && !confirm("Have you verified this entire approach, entrance and permissions on site?")) return;
        let connected = routes(d, [763, 199], { ...p, gateIndex: i }).paths.length;
        edit2.value = JSON.stringify(p, null, 2);
        populate(String(i));
        feedback("Draft updated. " + (connected ? "Walking connection found." : "No walking connection from east end.") + " Review and publish below.");
      } catch (e) {
        feedback(e.message);
      }
    };
    $2("export").onclick = () => {
      if (path.length < 2) return feedback("Trace at least two points first");
      let { path: pts, ...properties } = record();
      let feature = { type: "Feature", properties: { ...properties, placeId: place.id, name: place.name }, geometry: { type: "LineString", coordinates: pts.map((p) => gps(p).reverse()) } };
      let a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(feature)], { type: "application/geo+json" }));
      a.download = "approach-" + place.id + ".geojson";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
    };
  }

  // frontend/admin/admin.mjs
  var $ = (q) => document.querySelector(q);
  var status = $("p");
  var select = $("select");
  var edit = $("textarea");
  function guarded(action) {
    return async (...args) => {
      try {
        await action(...args);
      } catch (err) {
        status.textContent = err.message || "Could not reach server. Retry.";
      }
    };
  }
  async function api(path, b = {}) {
    let res = await fetch("/api/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
    let x = await res.json();
    if (!res.ok) {
      status.textContent = x;
      throw Error(x);
    }
    return x;
  }
  $("form").onsubmit = guarded(async (e) => {
    e.preventDefault();
    let role = await api("login", { login: $("input").value, password: $("input[type=password]").value });
    await signedIn(role);
  });
  async function signedIn(role) {
    $("#google").hidden = true;
    $("form").reset();
    $("form").hidden = true;
    $("article").hidden = false;
    status.textContent = "Signed in · " + role;
    if (role === "admin") await load();
    await workbench(role);
  }
  $("#out").onclick = guarded(async () => {
    await api("logout");
    location.reload();
  });
  async function load() {
    let { data, rev, counts, reports, audit } = await api("dashboard");
    $("article > div").hidden = false;
    select.replaceChildren();
    data.places.forEach((p, i) => select.add(new Option(p.name, i)));
    select.add(new Option("Routing network · lines, restrictions & closures", "net"));
    select.add(new Option("Add facility", "add"));
    let { places, ...network } = data;
    select.onchange = () => edit.value = JSON.stringify(select.value === "net" ? network : select.value === "add" ? { id: Math.max(...places.map((p) => p.id)) + 1, kind: "building", name: "", kn: "", alias: "", description: "", pts: [], photos: [], floors: 4, height: 12.8 } : places[select.value], null, 2);
    const refresh = select.onchange;
    select.onchange = () => {
      refresh();
      survey($("#survey"), data, places[select.value], edit);
    };
    select.onchange();
    $("#save").onclick = guarded(async () => {
      let x;
      try {
        x = JSON.parse(edit.value);
      } catch {
        status.textContent = "Check JSON";
        return;
      }
      if (!confirm("Publish this revision to all visitors?")) return;
      let next = structuredClone(data);
      if (select.value === "net") next = { ...x, places };
      else if (select.value === "add") next.places.push(x);
      else next.places[select.value] = x;
      await api("save", { data: next, rev });
      status.textContent = "Published · reload the map to refresh";
      await load();
      await workbench("admin");
    });
    $("pre").textContent = counts.map((x) => (places.find((p) => p.id === x.place)?.name || "Page opens") + " · " + x.total).join("\n") + "\n\n" + audit.map((x) => "Revision " + x.id + " · " + x.created + " UTC").join("\n");
    $("section").replaceChildren();
    for (let r of reports) {
      let row = document.createElement("p");
      row.textContent = (places.find((p) => p.id === r.place)?.name || "General") + " · " + r.message;
      if (!r.resolved) {
        let b = document.createElement("button");
        b.textContent = "Resolve";
        b.onclick = guarded(async () => {
          await api("resolve", r);
          await load();
          await workbench("admin");
        });
        row.append(b);
      } else row.append(" ✓");
      $("section").append(row);
    }
  }
  async function googleButton() {
    const cfg = await api("google/start");
    if (!cfg.enabled) return;
    const el = $("#google"), script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    const unavailable = () => {
      el.hidden = true;
      if (!$("form").hidden) status.textContent = "Google is unavailable. Use your college login.";
    };
    script.onload = () => {
      if ($("form").hidden) return;
      const id = window.google?.accounts?.id;
      if (!id) return unavailable();
      try {
        el.hidden = false;
        id.initialize({ client_id: cfg.client, nonce: cfg.nonce, auto_select: false, callback: async ({ credential }) => {
          try {
            await signedIn(await api("google/login", { credential }));
          } catch {
            el.hidden = true;
            status.textContent += " · Reload to retry";
          }
        } });
        id.renderButton(el, { theme: "outline", size: "large" });
      } catch {
        unavailable();
      }
    };
    script.onerror = unavailable;
    document.head.append(script);
  }
  guarded(googleButton)();
  async function workbench(role) {
    if (!["admin", "staff", "coordinator", "principal", "hod", "security"].includes(role)) return;
    const ops = await api("manage"), data = await (await fetch("/api/data")).json();
    let root = document.querySelector("#ops");
    if (!root) {
      root = document.createElement("div");
      root.id = "ops";
      $("article").append(root);
    }
    root.replaceChildren();
    const node = (el, text = "", parent = root) => {
      let v = document.createElement(el);
      v.textContent = text;
      parent.append(v);
      return v;
    };
    const act = (label, fn, where) => node("button", label, where).onclick = guarded(async () => {
      await fn();
      await workbench(role);
    });
    const picker = (items, where) => {
      let l = node("select", "", where);
      for (let [val, name2] of items) l.add(new Option(name2, val));
      return l;
    };
    const name = (id) => data.places.find((p) => p.id === id)?.name || "Campus";
    if (ops.editor) {
      node("h2", "Campus communications");
      let kind = picker(["Notice", "Event", "Announcement", "Lost", "Found"].map((x) => [x, x])), venue = picker(data.places.filter((p) => !p.restricted && !["boundary", "road"].includes(p.kind)).map((p) => [p.id, p.name]));
      let time = node("input");
      time.type = "datetime-local";
      time.setAttribute("aria-label", "Event date and time");
      let body = node("textarea");
      body.placeholder = "Public message · no personal information";
      body.maxLength = 500;
      act("Publish post", () => api("board", { kind: kind.value, place: +venue.value, body: body.value, whenAt: time.value ? new Date(time.value).toISOString() : "" }));
      for (let r of ops.board) {
        let row = node("p", r.kind + " · " + name(r.place) + " · " + r.state + " · " + r.body + " ");
        for (let state of ["Published", "Archived"]) if (r.state !== state) act(state === "Published" ? "Publish" : "Archive", () => api("moderate", { id: r.id, state }), row);
      }
    }
    if (ops.staff) {
      node("h2", "Maintenance · " + ops.jobs.filter((j) => !j.resolved).length + " open");
      for (let r of ops.jobs) {
        let row = node("div", "#" + r.id + " · " + name(r.place) + " · " + r.message);
        let owner = node("input", "", row);
        owner.placeholder = "Team assigned";
        owner.value = r.owner || "";
        let state = picker(["Open", "In progress", "Resolved"].map((x) => [x, x]), row);
        state.value = r.resolved ? "Resolved" : r.state || "Open";
        act("Update work order", async () => {
          await api("job", { id: r.id, state: state.value, owner: owner.value });
          if (role === "admin") await load();
        }, row);
      }
    }
    if (role === "admin") {
      let draw = function() {
        ctx.clearRect(0, 0, 900, 540);
        for (let p of d.places.filter((p2) => p2.kind === "building")) {
          ctx.fillStyle = "#395063";
          ctx.beginPath();
          p.pts.forEach((a) => ctx.lineTo(...a));
          ctx.fill();
        }
        segments.forEach(([a, b], i) => {
          ctx.beginPath();
          ctx.moveTo(...a);
          ctx.lineTo(...b);
          ctx.strokeStyle = i === +list.value ? "#ffca4e" : d.closed.includes(i) ? "#ff6861" : "#68cad2";
          ctx.lineWidth = i === +list.value ? 9 : 4;
          ctx.stroke();
        });
      };
      const { rev, data: d, counts } = await api("dashboard");
      node("h2", "Road access · revision " + rev);
      node("p", "Choose a segment on the diagram to change its availability. Red segments are closed.");
      const segments = d.lines.flatMap((a) => a.slice(1).map((b, i) => [a[i], b]));
      const c = node("canvas");
      c.width = 900;
      c.height = 540;
      c.style = "width:100%;height:auto;background:#102438";
      let list = picker(segments.map((l, i) => [i, "Segment " + i + (d.closed.includes(i) ? " · Closed" : " · Open")]));
      let ctx = c.getContext("2d");
      c.onclick = (e) => {
        let box = c.getBoundingClientRect(), x = (e.clientX - box.left) * 900 / box.width, y = (e.clientY - box.top) * 540 / box.height;
        let min = Infinity;
        segments.forEach(([[a, b], [u, v]], i) => {
          u -= a;
          v -= b;
          let t = Math.min(1, Math.max(0, ((x - a) * u + (y - b) * v) / (u * u + v * v))), dist2 = Math.hypot(x - a - t * u, y - b - t * v);
          if (dist2 < min) {
            min = dist2;
            list.value = i;
          }
        });
        draw();
      };
      list.onchange = draw;
      draw();
      let reason = node("input");
      reason.placeholder = "Reason for closure";
      act("Toggle access & publish", async () => {
        let i = +list.value, shut = !d.closed.includes(i);
        if (shut && !reason.value.trim()) throw Error("Enter a reason");
        if (!confirm((shut ? "Close" : "Reopen") + " segment " + i + " for everyone?")) return;
        let next = structuredClone(d);
        next.closed = shut ? [...d.closed, i] : d.closed.filter((k) => k !== i);
        next.reasons ?? (next.reasons = {});
        if (shut) next.reasons[i] = reason.value.slice(0, 120);
        else delete next.reasons[i];
        await api("save", { rev, data: next });
        await load();
      });
      node("h2", "Anonymous usage");
      const max = Math.max(1, ...counts.map((r) => r.total));
      counts.forEach((r) => {
        let row = node("div", (r.place === -1 ? "Page opens" : name(r.place)) + " · " + r.total + " ");
        let bar = node("meter", "", row);
        bar.max = max;
        bar.value = r.total;
      });
      node("h2", "Daily snapshots");
      node("p", ops.backups.join(" · "));
    }
  }
})();
