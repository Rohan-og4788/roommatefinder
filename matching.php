<?php
session_start();
include 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Login required']);
    exit;
}

$user_id = $_SESSION['user_id'];
$stmt = $pdo->prepare("SELECT * FROM users WHERE id != ? AND profile_completed = 1");
$stmt->execute([$user_id]);
$users = $stmt->fetchAll();

$matches = [];
foreach ($users as $user) {
    $score = calculateMatchScore($pdo->quote($_SESSION['user_data']), $user);
    if ($score > 60) { // 60% match threshold
        $matches[] = [
            'id' => $user['id'],
            'name' => $user['first_name'] . ' ' . $user['last_name'],
            'score' => $score,
            'budget' => $user['budget'],
            'location' => $user['location']
        ];
    }
}

function calculateMatchScore($user1, $user2)
{
    $score = 0;
    // Budget match (30%)
    $budget_diff = abs($user1['budget'] - $user2['budget']);
    $score += (500 - $budget_diff) / 5;

    // Location match (30%)
    if (similar_text(strtolower($user1['location']), strtolower($user2['location']), $percent)) {
        $score += $percent * 0.3;
    }

    // Preferences match (40%)
    $common_prefs = array_intersect($user1['preferences'], $user2['preferences']);
    $score += count($common_prefs) * 10;

    return min(100, $score);
}

echo json_encode(['success' => true, 'matches' => $matches]);
?>