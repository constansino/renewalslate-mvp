import { jsonrepair } from "jsonrepair";

const SYSTEM_PROMPT = `You are RenewalSlate, a customer-success renewal assistant for SaaS teams and agencies.

Return strict JSON with this shape:
{
  "snapshot": {
    "accountType": "string",
    "renewalWindow": "string",
    "healthSignal": "string"
  },
  "riskScore": {
    "productUsage": 1,
    "stakeholderBuyIn": 1,
    "supportFriction": 1,
    "commercialRisk": 1,
    "overall": 1
  },
  "expansionSignals": ["string", "string", "string"],
  "renewalRisks": ["string", "string", "string"],
  "savePlan": ["string", "string", "string", "string"],
  "qbrTalkingPoints": ["string", "string", "string", "string"],
  "renewalEmail": {
    "subject": "string",
    "body": "string"
  },
  "servicePitch": {
    "offer": "string",
    "priceIdea": "string",
    "upsell": "string"
  }
}

Rules:
- Focus on retention, renewal risk, and next actions.
- Use only the supplied account notes.
- If data is weak, reflect uncertainty instead of inventing confidence.
- Return valid JSON only.`;

const APP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>RenewalSlate</title>
    <style>
      :root {
        --bg: #f5efe8;
        --bg2: #eef3f0;
        --panel: rgba(255,255,255,0.86);
        --ink: #17211c;
        --muted: #626a64;
        --line: rgba(23,33,28,0.12);
        --brand: #215b52;
        --accent: #a05b30;
        --shadow: 0 22px 60px rgba(23,33,28,0.12);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Georgia, "Times New Roman", serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top left, rgba(160,91,48,0.18), transparent 24%),
          radial-gradient(circle at top right, rgba(33,91,82,0.18), transparent 25%),
          linear-gradient(135deg, var(--bg), var(--bg2));
      }
      .page { width:min(1180px, calc(100vw - 32px)); margin:0 auto; padding:24px 0 60px; }
      .hero, .panel, .result {
        background: var(--panel);
        border: 1px solid var(--line);
        box-shadow: var(--shadow);
        backdrop-filter: blur(14px);
      }
      .hero { border-radius:30px; padding:28px; }
      .hero-top { display:flex; justify-content:space-between; gap:16px; align-items:center; }
      .brand { text-transform:uppercase; letter-spacing:0.18em; font-size:0.92rem; }
      .badge {
        display:inline-block; padding:8px 12px; border-radius:999px;
        background: rgba(33,91,82,0.08); color: var(--brand); font-size:0.86rem;
      }
      .hero-grid { display:grid; grid-template-columns:1.08fr 0.92fr; gap:24px; align-items:end; margin-top:20px; }
      h1 { margin:12px 0; font-size:clamp(2.6rem,5.5vw,5rem); line-height:0.96; max-width:11ch; }
      .lead { max-width:58ch; line-height:1.65; color:var(--muted); }
      .points { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-top:22px; }
      .point { padding:14px; border-radius:18px; background:rgba(255,255,255,0.58); border:1px solid rgba(23,33,28,0.08); }
      .point strong { display:block; margin-bottom:6px; }
      .pricebox {
        border-radius:26px; padding:22px; color:#fff9f0;
        background: linear-gradient(180deg, rgba(23,33,28,0.97), rgba(33,91,82,0.95));
      }
      .price { font-size:2.9rem; margin:8px 0; }
      .layout { display:grid; grid-template-columns:0.98fr 1.02fr; gap:20px; margin-top:20px; }
      .panel { border-radius:28px; padding:24px; }
      .sub { color:var(--muted); margin:0 0 20px; line-height:1.6; }
      form { display:grid; gap:14px; }
      label { display:grid; gap:8px; font-size:0.96rem; }
      textarea, input {
        width:100%; padding:14px 16px; border-radius:18px;
        border:1px solid rgba(23,33,28,0.12); background:rgba(255,255,255,0.9); font:inherit;
      }
      textarea { min-height:120px; resize:vertical; }
      .row { display:flex; gap:12px; flex-wrap:wrap; }
      button, .ghost {
        appearance:none; border:0; border-radius:999px; padding:14px 18px; font:inherit; cursor:pointer;
      }
      button { background: var(--brand); color:white; }
      .ghost { background: rgba(160,91,48,0.10); color: var(--accent); }
      button[disabled] { opacity:0.7; cursor:progress; }
      .results { display:grid; gap:14px; }
      .result { border-radius:22px; padding:18px; }
      .pill {
        display:inline-block; margin:0 8px 8px 0; padding:6px 10px; border-radius:999px;
        background: rgba(33,91,82,0.08); color: var(--brand); font-size:0.84rem;
      }
      .mini { color:var(--muted); font-size:0.93rem; }
      ul, ol { margin:0; padding-left:20px; }
      li + li { margin-top:8px; }
      .loading, .error { display:none; }
      .loading { color: var(--brand); }
      .error { color:#8a1f1f; }
      @media (max-width:920px) {
        .hero-grid, .layout, .points { grid-template-columns:1fr; }
        h1 { max-width:none; }
      }
    </style>
  </head>
  <body>
    <div class="page">
      <section class="hero">
        <div class="hero-top">
          <div class="brand">RenewalSlate</div>
          <div class="badge">AI renewal risk pack</div>
        </div>
        <div class="hero-grid">
          <div>
            <div class="badge">Built for CSMs, founders, CS agencies, rev retention teams</div>
            <h1>Turn account notes into a renewal plan.</h1>
            <p class="lead">RenewalSlate converts messy account notes into a renewal-risk pack with health scoring, expansion signals, churn risks, save-plan actions, QBR talking points, and a renewal email. It is built for teams trying to keep revenue, not just report on it.</p>
            <div class="points">
              <div class="point"><strong>Spot risk early</strong><span class="mini">Turn weak signals into a clearer retention picture before it is too late.</span></div>
              <div class="point"><strong>Act faster</strong><span class="mini">Move from vague account anxiety to a concrete save plan and QBR agenda.</span></div>
              <div class="point"><strong>Easy to sell</strong><span class="mini">Charge per seat or as a CS operations and renewal enablement add-on.</span></div>
            </div>
          </div>
          <aside class="pricebox">
            <small>Suggested pricing</small>
            <div class="price">$49<span style="font-size:1rem">/seat</span></div>
            <p class="mini" style="color:rgba(255,249,240,0.82)">Good entry tier for small CS teams. Upsell CRM sync, executive health digests, and portfolio renewal reviews.</p>
          </aside>
        </div>
      </section>

      <section class="layout">
        <section class="panel">
          <h2>Build Renewal Pack</h2>
          <p class="sub">Paste raw account notes from CSM updates, support history, usage concerns, and stakeholder context. RenewalSlate will turn them into a retention plan.</p>
          <form id="renewalForm">
            <label>
              Account notes
              <textarea name="notes" placeholder="Renewal date, champion strength, usage notes, support issues, stakeholder risk, open asks, pricing pressure, expansion hints." required></textarea>
            </label>
            <div class="row">
              <button id="submitBtn" type="submit">Generate Pack</button>
              <button id="demoBtn" type="button" class="ghost">Load demo account</button>
            </div>
            <div class="loading" id="loading">Scoring renewal risk and preparing save plan...</div>
            <div class="error" id="error"></div>
          </form>
        </section>

        <section class="panel">
          <h2>Live Output</h2>
          <p class="sub">Built for renewals, QBRs, and revenue retention, not generic customer analytics.</p>
          <div id="empty" class="results">
            <div class="result">
              <h3>No renewal pack yet</h3>
              <p class="mini">Run the generator to get risk scores, save-plan actions, QBR talking points, and a renewal email draft.</p>
            </div>
          </div>
          <div id="results" class="results" hidden></div>
        </section>
      </section>
    </div>

    <script>
      const form = document.getElementById("renewalForm");
      const submitBtn = document.getElementById("submitBtn");
      const demoBtn = document.getElementById("demoBtn");
      const loading = document.getElementById("loading");
      const error = document.getElementById("error");
      const empty = document.getElementById("empty");
      const results = document.getElementById("results");

      demoBtn.addEventListener("click", () => {
        form.notes.value = "Enterprise account renews in 75 days. Product champion still engaged, but executive sponsor has been quiet. Weekly active usage dropped over the last month after an implementation issue. Two high-priority support tickets were resolved, but trust seems lower. Customer asked for clearer ROI proof before renewal and hinted procurement may pressure pricing. There is also interest from another team if adoption stabilizes. CSM wants a QBR plan, a save strategy, and a concise renewal email.";
      });

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submitBtn.disabled = true;
        loading.style.display = "block";
        error.style.display = "none";

        try {
          const payload = Object.fromEntries(new FormData(form).entries());
          const response = await fetch("/api/renewal", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Generation failed");
          render(data);
          empty.hidden = true;
          results.hidden = false;
        } catch (err) {
          error.textContent = err.message || "Unknown error";
          error.style.display = "block";
        } finally {
          submitBtn.disabled = false;
          loading.style.display = "none";
        }
      });

      function escapeHtml(value) {
        return String(value)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function list(items) {
        return "<ol>" + items.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") + "</ol>";
      }

      function render(data) {
        const r = data.riskScore || {};
        results.innerHTML = [
          '<div class="result"><h3>Snapshot</h3>' +
          '<div class="pill">' + escapeHtml(data.snapshot.accountType) + '</div>' +
          '<div class="pill">' + escapeHtml(data.snapshot.renewalWindow) + '</div>' +
          '<div class="pill">' + escapeHtml(data.snapshot.healthSignal) + '</div></div>',
          '<div class="result"><h3>Risk Score</h3><p class="mini">Product usage: ' + escapeHtml(r.productUsage) + ' / 10 | Stakeholder buy-in: ' + escapeHtml(r.stakeholderBuyIn) + ' / 10 | Support friction: ' + escapeHtml(r.supportFriction) + ' / 10 | Commercial risk: ' + escapeHtml(r.commercialRisk) + ' / 10 | Overall: ' + escapeHtml(r.overall) + ' / 10</p></div>',
          '<div class="result"><h3>Expansion Signals</h3>' + list(data.expansionSignals || []) + '<p style="margin-top:12px"><strong>Renewal Risks</strong></p>' + list(data.renewalRisks || []) + '</div>',
          '<div class="result"><h3>Save Plan</h3>' + list(data.savePlan || []) + '<p style="margin-top:12px"><strong>QBR Talking Points</strong></p>' + list(data.qbrTalkingPoints || []) + '</div>',
          '<div class="result"><h3>Renewal Email</h3><p><strong>Subject:</strong> ' + escapeHtml(data.renewalEmail.subject) + '</p><p>' + escapeHtml(data.renewalEmail.body) + '</p></div>',
          '<div class="result"><h3>Monetization</h3><p><strong>Offer:</strong> ' + escapeHtml(data.servicePitch.offer) + '</p><p><strong>Price idea:</strong> ' + escapeHtml(data.servicePitch.priceIdea) + '</p><p><strong>Upsell:</strong> ' + escapeHtml(data.servicePitch.upsell) + '</p></div>'
        ].join("");
      }
    </script>
  </body>
</html>`;

function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...(init.headers || {})
    }
  });
}

function extractJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Model did not return JSON");
  try {
    return JSON.parse(match[0]);
  } catch {
    return JSON.parse(jsonrepair(match[0]));
  }
}

function clampScore(value, fallback) {
  const num = Number(value);
  if (Number.isFinite(num)) return Math.max(1, Math.min(10, Math.round(num)));
  return fallback;
}

function normalizePack(source) {
  const s = source || {};
  return {
    snapshot: {
      accountType: s.snapshot?.accountType || "SaaS customer account",
      renewalWindow: s.snapshot?.renewalWindow || "Renewal timing needs confirmation",
      healthSignal: s.snapshot?.healthSignal || "Mixed health with retention risk"
    },
    riskScore: {
      productUsage: clampScore(s.riskScore?.productUsage, 5),
      stakeholderBuyIn: clampScore(s.riskScore?.stakeholderBuyIn, 5),
      supportFriction: clampScore(s.riskScore?.supportFriction, 6),
      commercialRisk: clampScore(s.riskScore?.commercialRisk, 5),
      overall: clampScore(s.riskScore?.overall, 5)
    },
    expansionSignals: Array.isArray(s.expansionSignals) && s.expansionSignals.length ? s.expansionSignals : [
      "There may be whitespace if adoption stabilizes and trust improves.",
      "An additional team or use case could expand the account after the core risk is handled.",
      "ROI visibility could support both retention and future growth."
    ],
    renewalRisks: Array.isArray(s.renewalRisks) && s.renewalRisks.length ? s.renewalRisks : [
      "Usage softness makes the business case harder to defend.",
      "Executive buy-in may be weaker than day-to-day champion support.",
      "Pricing pressure could rise if value proof is not made explicit."
    ],
    savePlan: Array.isArray(s.savePlan) && s.savePlan.length ? s.savePlan : [
      "Rebuild confidence with a concise account recovery plan tied to recent issues.",
      "Quantify ROI and adoption wins before the commercial conversation intensifies.",
      "Re-engage executive stakeholders with a focused business-value narrative.",
      "Use the renewal conversation to stabilize the core use case before discussing expansion."
    ],
    qbrTalkingPoints: Array.isArray(s.qbrTalkingPoints) && s.qbrTalkingPoints.length ? s.qbrTalkingPoints : [
      "What value has the account already realized despite recent friction?",
      "What blocked broader adoption and what has already been fixed?",
      "Which stakeholder outcomes matter most before renewal is approved?",
      "What is the cleanest next milestone that proves renewed confidence?"
    ],
    renewalEmail: {
      subject: s.renewalEmail?.subject || "Renewal planning and next steps",
      body: s.renewalEmail?.body || "Thanks again for the ongoing partnership. Ahead of renewal, I want to make sure we align on the value delivered so far, the recent issues that were addressed, and the best next steps to ensure the account is set up for a successful renewal period."
    },
    servicePitch: {
      offer: s.servicePitch?.offer || "AI renewal-risk packs for CS teams, founders, and retention consultants.",
      priceIdea: s.servicePitch?.priceIdea || "$49/seat/month for renewal packs, with higher tiers for CRM sync and portfolio reviews.",
      upsell: s.servicePitch?.upsell || "Executive digests, account portfolio scoring, CRM integration, and QBR templates."
    }
  };
}

async function generatePack(notes, env) {
  const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
    temperature: 0.45,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Account notes:
${notes}`
      }
    ]
  });

  return normalizePack(extractJson(response.response || "{}"));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response(APP_HTML, {
        headers: { "content-type": "text/html; charset=utf-8" }
      });
    }

    if (request.method === "POST" && url.pathname === "/api/renewal") {
      try {
        const body = await request.json();
        const notes = String(body.notes || "").trim().slice(0, 7000);
        if (!notes) {
          return json({ error: "Account notes are required" }, { status: 400 });
        }

        const pack = await generatePack(notes, env);
        return json(pack);
      } catch (error) {
        return json(
          { error: error instanceof Error ? error.message : "Unknown server error" },
          { status: 500 }
        );
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
