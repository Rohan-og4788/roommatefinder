<?php
session_start();
include 'config.php';

if ($_POST['action'] == 'send') {
    $stmt = $pdo->prepare("INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)");
    $result = $stmt->execute([$_SESSION['user_id'], $_POST['receiver_id'], $_POST['message']]);
    echo json_encode(['success' => $result]);
}
?>