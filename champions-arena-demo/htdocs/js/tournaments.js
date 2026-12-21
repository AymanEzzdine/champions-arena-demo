const CUSTOMERS_API = "api/customers/get_customers.php";

// ============================
// DRAW RANDOM CUSTOMER
// ============================
async function drawCustomer() {
    const resultBox = document.getElementById("customerDrawResult");

    try {
        const res = await fetch(CUSTOMERS_API);
        const response = await res.json();

        if (response.status !== "success" || response.data.length === 0) {
            resultBox.innerHTML = "<p>No customers found.</p>";
            return;
        }

        const customers = response.data;
        const winner = customers[Math.floor(Math.random() * customers.length)];

        resultBox.innerHTML = `
            <h4>Selected Customer</h4>
            <p><strong>${winner.full_name}</strong></p>
            <p>Phone: ${winner.phone_number}</p>
            <p>Play Hours: ${winner.play_hours}</p>
        `;

    } catch (error) {
        console.error(error);
        resultBox.innerHTML = "<p>Failed to draw customer.</p>";
    }
}

// ============================
// MANUAL PARTICIPANTS
// ============================
function getParticipants() {
    const input = document.getElementById("participantsInput").value;

    return input
        .split("\n")
        .map(name => name.trim())
        .filter(name => name !== "");
}

// ============================
// DRAW ONE PARTICIPANT
// ============================
function drawParticipant() {
    const participants = getParticipants();
    const resultBox = document.getElementById("manualDrawResult");
    const teamsBox = document.getElementById("teamsResult");

    teamsBox.innerHTML = "";

    if (participants.length === 0) {
        resultBox.innerHTML = "<p>Please enter participant names first.</p>";
        return;
    }

    const winner = participants[Math.floor(Math.random() * participants.length)];

    resultBox.innerHTML = `
        <h4>Selected Participant</h4>
        <p><strong>${winner}</strong></p>
    `;
}

// ============================
// DIVIDE INTO TEAMS OF 2
// ============================
function makeTeams() {
    const participants = getParticipants();
    const resultBox = document.getElementById("manualDrawResult");
    const teamsBox = document.getElementById("teamsResult");

    resultBox.innerHTML = "";

    if (participants.length < 2) {
        teamsBox.innerHTML = "<p>Please enter at least 2 participants.</p>";
        return;
    }

    const shuffled = shuffleArray([...participants]);
    let html = "<h4>Teams</h4>";

    html += `<div class="teams-grid">`;

    let teamNumber = 1;

    for (let i = 0; i < shuffled.length; i += 2) {
        const player1 = shuffled[i];
        const player2 = shuffled[i + 1];

        if (player2) {
            html += `
                <div class="team-card">
                    <h5>Team ${teamNumber}</h5>
                    <p>${player1}</p>
                    <p>${player2}</p>
                </div>
            `;
        } else {
            html += `
                <div class="team-card">
                    <h5>Waiting Player</h5>
                    <p>${player1}</p>
                    <p>No teammate</p>
                </div>
            `;
        }

        teamNumber++;
    }

    html += `</div>`;

    teamsBox.innerHTML = html;
}

// ============================
// SHUFFLE
// ============================
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [array[i], array[randomIndex]] = [array[randomIndex], array[i]];
    }

    return array;
}

let remainingAnimatedParticipants = [];
let formedAnimatedTeams = [];
let animatedDrawStarted = false;

// ============================
// ANIMATED TEAM DRAW
// ============================
function startAnimatedTeamDraw() {
    const input = document.getElementById("animatedParticipantsInput").value;
    const teamSize = Number(document.getElementById("teamSizeInput").value || 2);
    const statusBox = document.getElementById("animatedDrawStatus");

    if (!animatedDrawStarted) {
        remainingAnimatedParticipants = input
            .split("\n")
            .map(name => name.trim())
            .filter(name => name !== "");

        formedAnimatedTeams = [];
        animatedDrawStarted = true;
        renderFormedTeams();
    }

    if (teamSize < 2) {
        statusBox.innerHTML = "<p>Team size must be at least 2.</p>";
        return;
    }

    if (remainingAnimatedParticipants.length < teamSize) {
        statusBox.innerHTML = "<p>Not enough remaining participants to form another team.</p>";
        return;
    }

    const selectedTeam = [];

    runSpinAnimation(teamSize, selectedTeam);
}

function runSpinAnimation(teamSize, selectedTeam) {
    const leftBox = document.getElementById("leftSpinBox");
    const rightBox = document.getElementById("rightSpinBox");
    const statusBox = document.getElementById("animatedDrawStatus");

    statusBox.innerHTML = "<p>Drawing...</p>";

    let counter = 0;
    const spinTime = 2500;
    const intervalSpeed = 90;

    const interval = setInterval(() => {
        const randomLeft = getRandomName(remainingAnimatedParticipants);
        const randomRight = getRandomName(remainingAnimatedParticipants);

        leftBox.innerText = randomLeft;
        rightBox.innerText = randomRight;

        leftBox.classList.add("spinning");
        rightBox.classList.add("spinning");

        counter += intervalSpeed;

        if (counter >= spinTime) {
            clearInterval(interval);

            leftBox.classList.remove("spinning");
            rightBox.classList.remove("spinning");

            finishTeamDraw(teamSize);
        }
    }, intervalSpeed);
}

function finishTeamDraw(teamSize) {
    const leftBox = document.getElementById("leftSpinBox");
    const rightBox = document.getElementById("rightSpinBox");
    const statusBox = document.getElementById("animatedDrawStatus");

    const team = [];

    while (team.length < teamSize && remainingAnimatedParticipants.length > 0) {
        const randomIndex = Math.floor(Math.random() * remainingAnimatedParticipants.length);
        const selectedName = remainingAnimatedParticipants.splice(randomIndex, 1)[0];
        team.push(selectedName);
    }

    formedAnimatedTeams.push(team);

    leftBox.innerText = team[0] || "?";
    rightBox.innerText = team[1] || team[0] || "?";

    statusBox.innerHTML = `
        <h4>Team ${formedAnimatedTeams.length} Selected</h4>
        <p>${team.join(" + ")}</p>
        <p>Remaining participants: ${remainingAnimatedParticipants.length}</p>
    `;

    renderFormedTeams();
}

function renderFormedTeams() {
    const box = document.getElementById("formedTeamsResult");

    let html = "";

    formedAnimatedTeams.forEach((team, index) => {
        html += `
            <div class="team-card">
                <h5>Team ${index + 1}</h5>
                ${team.map(name => `<p>${name}</p>`).join("")}
            </div>
        `;
    });

    box.innerHTML = html;
}

function resetAnimatedDraw() {
    remainingAnimatedParticipants = [];
    formedAnimatedTeams = [];
    animatedDrawStarted = false;

    document.getElementById("leftSpinBox").innerText = "?";
    document.getElementById("rightSpinBox").innerText = "?";
    document.getElementById("animatedDrawStatus").innerHTML = "";
    document.getElementById("formedTeamsResult").innerHTML = "";
}

function getRandomName(list) {
    if (list.length === 0) return "?";
    return list[Math.floor(Math.random() * list.length)];
}