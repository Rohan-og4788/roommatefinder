function loadMatches() {
    fetch('php/matching.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayMatches(data.matches);
            }
        });
}

function displayMatches(matches) {
    const container = document.getElementById('matchesContainer');
    container.innerHTML = '';

    matches.forEach(match => {
        container.innerHTML += `
            <div class="match-card card mb-3 shadow-sm">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6>${match.name}</h6>
                            <small>Match Score: ${match.score}%</small>
                            <p>Budget: $${match.budget} | ${match.location}</p>
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="sendMessage(${match.id})">
                            Message
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}