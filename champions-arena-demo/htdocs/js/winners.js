const WINNERS_API = "api/winners/";

document.addEventListener("DOMContentLoaded", () => {
    loadWinners();
});

async function addWinner() {
    const playerName = document.getElementById("playerName").value.trim();
    const playerRank = document.getElementById("playerRank").value.trim();
    const matchesWon = Number(document.getElementById("matchesWon").value || 0);
    const goalsScored = Number(document.getElementById("goalsScored").value || 0);
    const matchDate = document.getElementById("matchDate").value;

    if (playerName === "" || playerRank === "" || matchDate === "") {
        alert("Please enter name, rank, and match date.");
        return;
    }

    const res = await fetch(WINNERS_API + "add_winner.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            player_name: playerName,
            player_rank: playerRank,
            matches_won: matchesWon,
            goals_scored: goalsScored,
            match_date: matchDate
        })
    });

    const response = await res.json();

    if (response.status === "success") {
        document.getElementById("playerName").value = "";
        document.getElementById("playerRank").value = "";
        document.getElementById("matchesWon").value = "";
        document.getElementById("goalsScored").value = "";
        document.getElementById("matchDate").value = "";

        loadWinners();
    } else {
        alert(response.message || "Failed to save winner.");
    }
}

async function loadWinners() {
    const res = await fetch(WINNERS_API + "get_winners.php");
    const response = await res.json();

    if (response.status !== "success") {
        document.getElementById("winnersList").innerHTML = "<p>Failed to load winners.</p>";
        return;
    }

    let html = `
        <table class="winners-table">
            <tr>
                <th>Name</th>
                <th>Rank</th>
                <th>Matches Won</th>
                <th>Goals Scored</th>
                <th>Match Date</th>
            </tr>
    `;

    response.data.forEach(winner => {
        html += `
            <tr>
                <td>${escapeRecordHtml(winner.player_name)}</td>
                <td>${escapeRecordHtml(winner.player_rank)}</td>
                <td>${winner.matches_won}</td>
                <td>${winner.goals_scored}</td>
                <td>${escapeRecordHtml(winner.match_date)}</td>
            </tr>
        `;
    });

    html += "</table>";

    document.getElementById("winnersList").innerHTML = html;
}
function escapeRecordHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c])); }
