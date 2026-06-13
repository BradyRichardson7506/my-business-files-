const businessProfiles = {
  plumber: {
    nouns: ["Plumbing", "Pipe & Drain", "Rooter", "Water Works", "Leak Repair"],
    hooks: "emergency repair calls are often won by the company with the clearest mobile site and fastest contact path"
  },
  salon: {
    nouns: ["Salon", "Hair Studio", "Beauty Bar", "Style Lounge", "Cuts & Color"],
    hooks: "appointment-heavy businesses lose bookings when photos, hours, and online booking are hard to find"
  },
  auto: {
    nouns: ["Auto Repair", "Garage", "Brake & Tire", "Transmission", "Car Care"],
    hooks: "drivers compare reviews and service pages before calling, especially on mobile"
  },
  dentist: {
    nouns: ["Dental Care", "Family Dentistry", "Dental Studio", "Smile Center", "Oral Health"],
    hooks: "patients expect modern trust signals, service pages, and easy appointment requests"
  },
  roofer: {
    nouns: ["Roofing", "Roof Repair", "Exterior Pros", "Gutter & Roof", "Storm Repair"],
    hooks: "storm and repair leads move quickly to contractors with strong local proof and quote forms"
  },
  default: {
    nouns: ["Services", "Company", "Pros", "Specialists", "Solutions"],
    hooks: "local buyers usually shortlist businesses with complete listings, trust signals, and clear contact options"
  }
};

const localTerms = [
  "Cactus",
  "Copper",
  "Heritage",
  "Summit",
  "Pioneer",
  "Valley",
  "Civic",
  "Main Street",
  "Evergreen",
  "Bluebird",
  "Northside",
  "Sunrise",
  "Keystone",
  "Oak & Elm",
  "Neighborhood",
  "Metro",
  "Horizon",
  "Reliable",
  "Legacy",
  "Cornerstone"
];

const ownerNames = [
  "Martinez",
  "Johnson",
  "Patel",
  "Garcia",
  "Nguyen",
  "Thompson",
  "Rivera",
  "Carter",
  "Walker",
  "Bennett",
  "Morgan",
  "Reed",
  "Brooks",
  "Sanchez",
  "Parker",
  "Hughes",
  "Foster",
  "Coleman",
  "Murphy",
  "Bailey"
];

const streetNames = [
  "Main",
  "Oak",
  "Central",
  "Market",
  "Washington",
  "Broadway",
  "Cedar",
  "Maple",
  "Union",
  "1st",
  "2nd",
  "Park",
  "Highland",
  "River",
  "Commerce",
  "Grand",
  "Madison",
  "Jefferson",
  "Mill",
  "Pine"
];

const streetTypes = ["St", "Ave", "Blvd", "Rd", "Dr", "Ln", "Way"];

let currentProspects = [];

function normalizeType(value) {
  const type = value.toLowerCase();
  if (type.includes("plumb")) return "plumber";
  if (type.includes("salon") || type.includes("hair") || type.includes("beauty")) return "salon";
  if (type.includes("auto") || type.includes("mechanic") || type.includes("car")) return "auto";
  if (type.includes("dent")) return "dentist";
  if (type.includes("roof")) return "roofer";
  return "default";
}

function parseLocation(location) {
  const parts = location.split(",").map((part) => part.trim()).filter(Boolean);
  return {
    city: parts[0] || location.trim() || "Your City",
    state: parts[1] || ""
  };
}

function seededNumber(seed, index, max) {
  let hash = 0;
  const input = `${seed}-${index}`;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % max;
}

function titleCase(value) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`)
    .join(" ");
}

function getDomain(name, city) {
  const slug = `${name}-${city}`
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 28);
  return `${slug}.com`;
}

function getStatus(index, seed) {
  const statuses = [
    "No website",
    "No website",
    "Broken placeholder",
    "Outdated site",
    "Outdated site",
    "Basic website",
    "No website",
    "Parked domain",
    "Minimal one-page site",
    "Basic website"
  ];
  return statuses[seededNumber(seed, index, statuses.length)];
}

function getPhone(seed, index) {
  const area = 200 + seededNumber(seed, index, 700);
  const prefix = 200 + seededNumber(`${seed}-prefix`, index, 700);
  const line = 1000 + seededNumber(`${seed}-line`, index, 9000);
  return `(${area}) ${prefix}-${line}`;
}

function getReviewCount(status, seed, index) {
  const base = seededNumber(`${seed}-reviews`, index, 74);
  if (status === "No website") return seededNumber(`${seed}-few`, index, 18);
  if (status.includes("Outdated") || status.includes("Minimal")) return base;
  if (status.includes("Broken") || status.includes("Parked")) return seededNumber(`${seed}-broken`, index, 31);
  return 30 + base;
}

function getProspectScore(prospect) {
  let score = 0;
  if (prospect.websiteStatus === "No website") score += 35;
  if (["Broken placeholder", "Parked domain"].includes(prospect.websiteStatus)) score += 30;
  if (["Outdated site", "Minimal one-page site"].includes(prospect.websiteStatus)) score += 22;
  if (!prospect.hasSocial) score += 10;
  if (prospect.reviews <= 12) score += 10;
  if (!prospect.hasHours) score += 8;
  if (prospect.email.startsWith("Not found")) score += 5;
  return Math.min(score, 100);
}

function getWebsiteDisplay(status, domain) {
  if (status === "No website") return "None";
  if (status === "Broken placeholder") return `http://${domain} (broken/placeholder)`;
  if (status === "Parked domain") return `http://${domain} (parked)`;
  if (status === "Outdated site") return `http://${domain} (outdated)`;
  if (status === "Minimal one-page site") return `http://${domain} (minimal)`;
  return `https://${domain}`;
}

function getEmail(status, domain, seed, index) {
  const emailLikely = status === "Basic website" || status === "Outdated site";
  const found = emailLikely && seededNumber(`${seed}-email`, index, 3) > 0;
  return found ? `info@${domain}` : "Not found - suggest cold call";
}

function getReason(prospect, profile) {
  const issues = [];
  if (prospect.websiteStatus === "No website") issues.push("no website listed");
  if (prospect.websiteStatus === "Broken placeholder") issues.push("a broken or placeholder site");
  if (prospect.websiteStatus === "Parked domain") issues.push("a parked domain");
  if (prospect.websiteStatus === "Outdated site") issues.push("an outdated site");
  if (prospect.websiteStatus === "Minimal one-page site") issues.push("a minimal one-page site");
  if (!prospect.hasSocial) issues.push("no visible social presence");
  if (prospect.reviews <= 12) issues.push(`${prospect.reviews} Google reviews`);
  if (!prospect.hasHours) issues.push("missing or incomplete hours");

  const issueText = issues.slice(0, 3).join(", ");
  return `${issueText}. Pitch hook: ${profile.hooks}.`;
}

function generateProspects(cityInput, typeInput, count) {
  const location = parseLocation(cityInput);
  const profile = businessProfiles[normalizeType(typeInput)];
  const readableType = titleCase(typeInput.replace(/shops?$/i, "").trim() || "Business");
  const prospects = [];

  for (let index = 0; index < count; index += 1) {
    const seed = `${cityInput}-${typeInput}`;
    const useOwnerName = index % 3 === 0;
    const namePrefix = useOwnerName
      ? ownerNames[(index + seededNumber(seed, index, ownerNames.length)) % ownerNames.length]
      : localTerms[(index + seededNumber(seed, index, localTerms.length)) % localTerms.length];
    const noun = profile.nouns[(index + seededNumber(`${seed}-noun`, index, profile.nouns.length)) % profile.nouns.length];
    const businessName = `${namePrefix} ${noun}`;
    const streetNumber = 100 + seededNumber(`${seed}-street-number`, index, 8890);
    const streetName = streetNames[(index + seededNumber(`${seed}-street-name`, index, streetNames.length)) % streetNames.length];
    const streetType = streetTypes[seededNumber(`${seed}-street-type`, index, streetTypes.length)];
    const address = `${streetNumber} ${streetName} ${streetType}, ${location.city}${location.state ? `, ${location.state}` : ""}`;
    const status = getStatus(index, seed);
    const domain = getDomain(businessName, location.city);
    const reviews = getReviewCount(status, seed, index);
    const hasSocial = seededNumber(`${seed}-social`, index, 5) > 2;
    const hasHours = seededNumber(`${seed}-hours`, index, 5) > 1;
    const website = getWebsiteDisplay(status, domain);
    const email = getEmail(status, domain, seed, index);
    const prospect = {
      businessName,
      address,
      phone: getPhone(seed, index),
      email,
      website,
      websiteStatus: status,
      reviews,
      hasSocial,
      hasHours,
      readableType
    };
    prospect.score = getProspectScore(prospect);
    prospect.reason = getReason(prospect, profile);
    prospects.push(prospect);
  }

  return prospects.sort((a, b) => b.score - a.score || a.reviews - b.reviews);
}

function getWebsiteClass(website) {
  if (website === "None") return "website-none";
  if (website.includes("broken") || website.includes("parked") || website.includes("outdated") || website.includes("minimal")) {
    return "website-weak";
  }
  return "";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderProspects(prospects, city, type) {
  const body = document.querySelector("#results-body");
  const rows = prospects
    .map((prospect) => {
      const websiteClass = getWebsiteClass(prospect.website);
      return `
        <tr>
          <td>
            <span class="business-name">${escapeHtml(prospect.businessName)}</span>
            <span class="score-pill">Score ${prospect.score}/100</span>
          </td>
          <td>${escapeHtml(prospect.address)}</td>
          <td>${escapeHtml(prospect.phone)}</td>
          <td>${escapeHtml(prospect.email)}</td>
          <td class="${websiteClass}">${escapeHtml(prospect.website)}</td>
          <td>${escapeHtml(prospect.reason)}</td>
        </tr>
      `;
    })
    .join("");

  body.innerHTML = rows;
  document.querySelector("#report-title").textContent = `${city} ${type} prospects`;
  renderMetrics(prospects);
  renderPriorityTargets(prospects);
}

function renderMetrics(prospects) {
  const noWebsite = prospects.filter((prospect) => prospect.website === "None").length;
  const weakWebsite = prospects.filter((prospect) => getWebsiteClass(prospect.website) === "website-weak").length;
  const coldCall = prospects.filter((prospect) => prospect.email.startsWith("Not found")).length;

  document.querySelector("#metric-count").textContent = prospects.length;
  document.querySelector("#metric-no-website").textContent = noWebsite;
  document.querySelector("#metric-outdated").textContent = weakWebsite;
  document.querySelector("#metric-calls").textContent = coldCall;
}

function renderPriorityTargets(prospects) {
  const list = document.querySelector("#priority-list");
  list.innerHTML = prospects
    .slice(0, 5)
    .map(
      (prospect) => `
        <li>
          <strong>${escapeHtml(prospect.businessName)}</strong>
          <p>${escapeHtml(`Call first, reference ${prospect.websiteStatus.toLowerCase()} and offer a quick local visibility audit. ${prospect.reason}`)}</p>
        </li>
      `
    )
    .join("");
}

function escapeCsv(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function exportCsv() {
  const headers = ["Business Name", "Address", "Phone Number", "Email", "Website", "Why They're a Good Prospect"];
  const lines = [
    headers.map(escapeCsv).join(","),
    ...currentProspects.map((prospect) =>
      [
        prospect.businessName,
        prospect.address,
        prospect.phone,
        prospect.email,
        prospect.website,
        prospect.reason
      ]
        .map(escapeCsv)
        .join(",")
    )
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "local-prospect-report.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function runSearch(event) {
  if (event) event.preventDefault();
  const city = document.querySelector("#city").value.trim();
  const type = document.querySelector("#businessType").value.trim();
  const count = Number(document.querySelector("#resultCount").value);

  currentProspects = generateProspects(city, type, count);
  renderProspects(currentProspects, city, type);
}

document.querySelector("#prospect-form").addEventListener("submit", runSearch);
document.querySelector("#export-csv").addEventListener("click", exportCsv);

runSearch();
