
const leakThreshold = 400;

let totalUsage = 0;
let score = 100;
let blockData = {};

document.getElementById("threshold").textContent =
    leakThreshold + " Litres";

document.getElementById("waterForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const block = document.getElementById("block").value.trim();
    const reading = Number(document.getElementById("reading").value);
    const tank = document.getElementById("tank").value.trim();
    const meter = document.getElementById("meter").value.trim();
    const flowTime = document.getElementById("flowTime").value;
    const avg7day = Number(document.getElementById("avg7day").value);
    const flowHours = Number(document.getElementById("flowHours").value);
    const inflow = Number(document.getElementById("inflow").value);
    const outflow = Number(document.getElementById("outflow").value);
    const lastWeek = Number(document.getElementById("lastWeek").value);

    if (
        !block || !tank || !meter || !flowTime ||
        !Number.isFinite(reading) || reading < 0 ||
        !Number.isFinite(avg7day) || avg7day < 0 ||
        !Number.isFinite(flowHours) || flowHours < 0 ||
        !Number.isFinite(inflow) || inflow < 0 ||
        !Number.isFinite(outflow) || outflow < 0 ||
        !Number.isFinite(lastWeek) || lastWeek <= 0
    ) {
        alert("Please enter valid details in all fields.");
        return;
    }

    let alerts = [];

    // 1. Water usage threshold check
    if (reading > leakThreshold) {
        alerts.push("Water usage exceeded 400 Litres. Possible Leak!");
    }

    // 2. Night flow detection (1 AM to 4 AM)
    const hour = Number(flowTime.split(":")[0]);

    if (hour >= 1 && hour < 4) {
        alerts.push("Water flow detected during night hours.");
    }

    // 3. Continuous flow detection
    if (flowHours >= 6) {
        alerts.push("Continuous water flow detected for 6 or more hours.");
    }

    // 4. Tank inflow and outflow imbalance
    if (inflow !== outflow) {
        alerts.push("Tank inflow and outflow are not balanced.");
    }

    const status = alerts.length > 0 ? "Possible Leak" : "Normal";

    // Update total usage
    totalUsage += reading;

    document.getElementById("usage").textContent =
        totalUsage + " Litres";

    // Update leak status
    const leakElement = document.getElementById("leak");
    leakElement.textContent = status;
    leakElement.style.color =
        status === "Normal" ? "green" : "red";

    // Update conservation score
    if (status === "Possible Leak") {
        score = Math.max(0, score - 10);
    } else {
        score = Math.min(100, score + 5);
    }

    document.getElementById("score").textContent = score;

    // Update alerts
    const alertList = document.getElementById("alerts");
    alertList.innerHTML = "";

    if (alerts.length === 0) {
        const li = document.createElement("li");
        li.textContent = "No alerts currently. Water usage is normal.";
        li.style.color = "green";
        alertList.appendChild(li);
    } else {
        alerts.forEach(function(message) {
            const li = document.createElement("li");
            li.textContent = message;
            alertList.appendChild(li);
        });
    }

    // Update water usage report
    const report = document.getElementById("report");
    const row = report.insertRow();

    [block, tank, meter, reading + " Litres", status].forEach(function(value) {
        const cell = row.insertCell();
        cell.textContent = value;
    });

    // Calculate saved percentage
    const savedPercentage =
        ((lastWeek - reading) / lastWeek) * 100;

    blockData[block] = savedPercentage;

    // Update scoreboard
    updateScoreboard();

    // Display threshold always as 400 Litres
    document.getElementById("threshold").textContent =
        "400 Litres";

    // Clear form
    document.getElementById("waterForm").reset();

});

function updateScoreboard() {

    const scoreboard = document.getElementById("scoreboard");
    scoreboard.innerHTML = "";

    const sortedBlocks = Object.entries(blockData)
        .sort(function(a, b) {
            return b[1] - a[1];
        });

    sortedBlocks.forEach(function(item, index) {

        const row = scoreboard.insertRow();

        const rankCell = row.insertCell();
        const blockCell = row.insertCell();
        const percentageCell = row.insertCell();

        rankCell.textContent = index + 1;
        blockCell.textContent = item[0];
        percentageCell.textContent =
            item[1].toFixed(2) + "%";
    });
}
