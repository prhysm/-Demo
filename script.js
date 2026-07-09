const metricData = {
  acne: {
    title: "Acne Index Trend",
    color: "#d75d5d",
    points: [50, 47, 44, 49, 45, 43, 42],
    points28: [61, 58, 57, 55, 53, 52, 50, 49, 47, 48, 46, 45, 44, 43, 45, 44, 43, 42, 41, 40, 39, 38, 38, 37, 36, 35, 34, 31],
  },
  redness: {
    title: "Redness Index Trend",
    color: "#e99b35",
    points: [46, 48, 51, 53, 54, 57, 58],
    points28: [68, 66, 65, 63, 61, 60, 58, 57, 55, 54, 52, 50, 49, 47, 46, 44, 43, 42, 42, 41, 40, 40, 39, 39, 39, 38, 38, 39],
  },
  barrier: {
    title: "Barrier Health Trend",
    color: "#38a878",
    points: [66, 67, 65, 69, 70, 72, 71],
    points28: [48, 49, 50, 51, 53, 55, 56, 58, 60, 61, 62, 64, 65, 67, 68, 69, 70, 70, 71, 72, 73, 74, 74, 75, 75, 76, 76, 76],
  },
  oil: {
    title: "Oil Stability Trend",
    color: "#0072bc",
    points: [58, 61, 59, 62, 63, 61, 64],
    points28: [52, 53, 54, 54, 55, 56, 58, 59, 58, 60, 61, 62, 61, 63, 63, 64, 65, 65, 66, 67, 68, 68, 69, 69, 70, 70, 70, 70],
  },
};

const chart = document.querySelector("#line-chart");
const chartTitle = document.querySelector("#chart-title");
const metricButtons = document.querySelectorAll(".metric-card");
const rangeButtons = document.querySelectorAll(".range-toggle");
let activeMetric = "acne";
let activeRange = "7";

function renderChart(metricKey) {
  const metric = metricData[metricKey];
  const values = activeRange === "28" ? metric.points28 : metric.points;
  const width = 720;
  const height = 220;
  const pad = 28;
  const min = 25;
  const max = 85;
  const step = (width - pad * 2) / (values.length - 1);
  const points = values.map((value, index) => {
    const x = pad + index * step;
    const y = height - pad - ((value - min) / (max - min)) * (height - pad * 2);
    return `${x},${y}`;
  });

  chartTitle.textContent = metric.title;
  chart.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${metric.title}">
      <defs>
        <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="${metric.color}" stop-opacity="0.22" />
          <stop offset="100%" stop-color="${metric.color}" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polyline points="${points.join(" ")} ${width - pad},${height - pad} ${pad},${height - pad}" fill="url(#areaGradient)" stroke="none"></polyline>
      <polyline points="${points.join(" ")}" fill="none" stroke="${metric.color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline>
      ${values.map((value, index) => {
        const [x, y] = points[index].split(",");
        const showLabel = activeRange === "7" || index % 4 === 0 || index === values.length - 1;
        return `<g>
          <circle cx="${x}" cy="${y}" r="5.5" fill="white" stroke="${metric.color}" stroke-width="3"></circle>
          ${showLabel ? `<text x="${x}" y="${Number(y) - 14}" text-anchor="middle" fill="#657786" font-size="14" font-weight="700">${value}</text>` : ""}
        </g>`;
      }).join("")}
    </svg>
  `;
}

metricButtons.forEach((button) => {
  button.addEventListener("click", () => {
    metricButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeMetric = button.dataset.metric;
    renderChart(activeMetric);
  });
});

rangeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    rangeButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeRange = button.dataset.range;
    renderChart(activeMetric);
  });
});

renderChart("acne");

const scanButton = document.querySelector("#scan-button");
const uploadState = document.querySelector("#upload-state");
const analysisItems = document.querySelectorAll(".analysis-list li");
const scanResult = document.querySelector("#scan-result");
const scanSteps = document.querySelectorAll(".scan-steps span");
const scanStatusPill = document.querySelector("#scan-status-pill");
const profileCreated = document.querySelector("#profile-created");
const zoneTooltip = document.querySelector("#zone-tooltip");

scanButton.addEventListener("click", () => {
  analysisItems.forEach((item) => item.classList.remove("done"));
  scanSteps.forEach((step, index) => step.classList.toggle("active", index === 0));
  profileCreated.classList.remove("show");
  scanStatusPill.textContent = "Scanning";
  uploadState.textContent = "AI scan in progress...";
  scanButton.disabled = true;
  scanButton.textContent = "Scanning...";
  scanResult.innerHTML = `
    <small>AI preliminary insight</small>
    <p>正在识别面部分区、泛红分布和屏障稳定性。</p>
    <a class="button secondary disabled" href="#dashboard">View My Skin Profile</a>
  `;

  analysisItems.forEach((item, index) => {
    window.setTimeout(() => {
      item.classList.add("done");
      scanSteps.forEach((step, stepIndex) => {
        step.classList.toggle("active", stepIndex <= Math.min(index, 3));
      });
      if (index === analysisItems.length - 1) {
        uploadState.textContent = "Skin profile generated";
        scanStatusPill.textContent = "Profile Created";
        scanButton.disabled = false;
        scanButton.textContent = "Run Scan Again";
        profileCreated.classList.add("show");
        setAssistantMessage("scan");
        scanResult.innerHTML = `
          <small>AI preliminary insight</small>
          <p>Mild cheek redness and elevated chin acne risk detected. Barrier stability is slightly below your normal baseline.</p>
          <a class="button secondary" href="#dashboard">View My Skin Profile</a>
        `;
      }
    }, 520 * (index + 1));
  });
});

document.querySelectorAll(".zone").forEach((zone) => {
  zone.addEventListener("click", () => {
    uploadState.textContent = zone.dataset.zone;
    zoneTooltip.textContent = `${zone.dataset.zone}. AI compares this zone with your recent baseline and flags early changes.`;
    setAssistantMessage("zone");
  });
});

const zoneDetail = document.querySelector("#zone-detail");
document.querySelectorAll(".zone-map button").forEach((button) => {
  button.addEventListener("click", () => {
    zoneDetail.textContent = button.dataset.area;
  });
});

const compareSlider = document.querySelector("#compare-slider");
const afterMask = document.querySelector(".after-mask");
const compareDivider = document.querySelector("#compare-divider");

compareSlider.addEventListener("input", () => {
  afterMask.style.left = `${compareSlider.value}%`;
  compareDivider.style.left = `${compareSlider.value}%`;
});

function renderWeeklyChart() {
  const holder = document.querySelector("#weekly-chart");
  const width = 520;
  const height = 190;
  const pad = 26;
  const values = [62, 69, 76, 84];
  const points = values.map((value, index) => {
    const x = pad + index * ((width - pad * 2) / (values.length - 1));
    const y = height - pad - ((value - 50) / 40) * (height - pad * 2);
    return `${x},${y}`;
  });
  holder.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Weekly improvement curve">
      <polyline points="${points.join(" ")}" fill="none" stroke="#38a878" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></polyline>
      ${values.map((value, index) => {
        const [x, y] = points[index].split(",");
        return `<g>
          <circle cx="${x}" cy="${y}" r="7" fill="white" stroke="#38a878" stroke-width="3"></circle>
          <text x="${x}" y="${Number(y) - 16}" text-anchor="middle" fill="#31566d" font-size="15" font-weight="800">${value}</text>
          <text x="${x}" y="${height - 4}" text-anchor="middle" fill="#657786" font-size="13" font-weight="700">W${index + 1}</text>
        </g>`;
      }).join("")}
    </svg>
  `;
}

renderWeeklyChart();

const assistantMessages = {
  risk: "风险来自三个信号叠加：睡眠不足、湿度下降、泛红指数上升。现在更适合进入修护维稳，而不是增加功效产品。",
  routine: "今晚建议只保留温和清洁、舒缓修护和基础保湿。先让屏障稳定下来，明天再观察泛红变化。",
  brand: "理肤泉方案会把产品放进护理路径里：先舒缓屏障，再维持低刺激保湿，白天加强防晒。",
  scan: "档案已生成。我会把这次扫描作为基线，之后对比你的区域变化和风险趋势。",
  zone: "这个区域已更新解释。Demo 中可以用它说明 AI 不是泛泛测肤，而是在做分区追踪。",
};

function setAssistantMessage(key) {
  const message = document.querySelector("#assistant-message");
  message.textContent = assistantMessages[key] || assistantMessages.routine;
}

document.querySelectorAll(".assistant-chips button").forEach((button) => {
  button.addEventListener("click", () => setAssistantMessage(button.dataset.assistant));
});

document.querySelector(".assistant-toggle").addEventListener("click", () => {
  document.querySelector(".guardian-assistant").classList.toggle("open");
});

const journeyLinks = document.querySelectorAll(".journey-rail a, .mobile-tabbar a");
const journeySections = [...document.querySelectorAll("section[id]")];

function updateJourney() {
  const current = journeySections.reduce((active, section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= 180 ? section.id : active;
  }, "landing");

  journeyLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
}

window.addEventListener("scroll", updateJourney, { passive: true });
updateJourney();
