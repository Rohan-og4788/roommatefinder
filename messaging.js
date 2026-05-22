function sendMessage(receiverId, message) {
    fetch('php/messaging.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `action=send&receiver_id=${receiverId}&message=${encodeURIComponent(message)}`
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                loadMessages(receiverId);
            }
        });
}

function loadMessages(userId) {
    // Load and display messages
}