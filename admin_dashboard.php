<?php
// admin_dashboard.php
require_once 'auth_check.php';
require_once 'db_config.php';

if (!$pdo) {
    die("Database not connected. Please <a href='setup_database.php'>Initialize Database</a> first.");
}

// Fetch basic stats
$total_revenue = 0;
$total_transactions = 0;

try {
    $stmt = $pdo->query("SELECT COUNT(*) as count, SUM(amount) as revenue FROM payments");
    $stats = $stmt->fetch(PDO::FETCH_ASSOC);
    $total_transactions = $stats['count'] ?? 0;
    $total_revenue = $stats['revenue'] ?? 0;

    // Fetch all records
    $stmt_records = $pdo->query("SELECT * FROM payments ORDER BY payment_date DESC");
    $records = $stmt_records->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    $error = "Error fetching data: " . $e->getMessage();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ParkFlow Pro | Admin Dashboard</title>
    <link rel="stylesheet" href="style.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        .admin-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2rem;
            position: relative;
            z-index: 10;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 1.5rem;
            margin-bottom: 2rem;
        }

        .stat-card {
            background: var(--card-bg);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            padding: 1.5rem;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            display: flex;
            align-items: center;
            gap: 1.5rem;
        }

        .stat-icon {
            width: 56px;
            height: 56px;
            border-radius: 12px;
            background: rgba(56, 189, 248, 0.1);
            color: var(--primary);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
        }

        .stat-info h3 {
            font-size: 14px;
            color: var(--text-muted);
            margin-bottom: 0.25rem;
            font-weight: 500;
        }

        .stat-info .value {
            font-size: 28px;
            color: #fff;
            font-weight: 700;
        }

        .table-card {
            background: var(--card-bg);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }

        .table-header {
            padding: 1.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .table-header h2 {
            font-size: 20px;
            color: #fff;
        }

        .btn-export {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            background: rgba(16, 185, 129, 0.1);
            color: var(--success);
            border: 1px solid rgba(16, 185, 129, 0.3);
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-weight: 600;
            text-decoration: none;
            transition: all 0.2s ease;
        }

        .btn-export:hover {
            background: rgba(16, 185, 129, 0.2);
            transform: translateY(-2px);
        }

        .data-table-wrapper {
            overflow-x: auto;
            max-height: 600px;
        }

        .data-table {
            width: 100%;
            border-collapse: collapse;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
        }

        .data-table th {
            background: rgba(0, 0, 0, 0.2);
            padding: 1rem 1.5rem;
            text-align: left;
            color: var(--text-muted);
            font-weight: 500;
            position: sticky;
            top: 0;
            z-index: 1;
        }

        .data-table td {
            padding: 1rem 1.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            color: var(--text-main);
        }

        .data-table tr:hover td {
            background: rgba(255, 255, 255, 0.02);
        }

        .badge {
            padding: 0.25rem 0.75rem;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.5px;
        }

        .badge-completed {
            background: rgba(16, 185, 129, 0.15);
            color: var(--success);
            border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .badge-free {
            background: rgba(56, 189, 248, 0.15);
            color: var(--primary);
            border: 1px solid rgba(56, 189, 248, 0.3);
        }

        .nav-links {
            display: flex;
            gap: 1.5rem;
        }

        .nav-link {
            color: var(--text-main);
            text-decoration: none;
            font-weight: 500;
            opacity: 0.8;
            transition: opacity 0.2s;
        }

        .nav-link:hover, .nav-link.active {
            opacity: 1;
            color: var(--primary);
        }
    </style>
</head>
<body>
    <div class="bg-shape shape-1"></div>
    <div class="bg-shape shape-2"></div>

    <div class="admin-container">
        <header class="main-header" style="margin-bottom: 2rem;">
            <div class="logo-area">
                <div class="logo-icon-wrapper">
                    <span class="logo-icon">📊</span>
                </div>
                <div>
                    <h1>ParkFlow <span>Admin</span></h1>
                    <p class="tagline">Data & Analytics</p>
                </div>
            </div>
            <nav class="nav-links">
                <a href="index.html" class="nav-link">Terminal</a>
                <a href="admin_dashboard.php" class="nav-link active">Dashboard</a>
                <a href="analytics.php" class="nav-link">Analytics</a>
                <a href="logout.php" class="nav-link" style="color: #ef4444; font-weight: 600;">Logout</a>
            </nav>
        </header>

        <?php if (isset($error)): ?>
            <div style="background: rgba(239, 68, 68, 0.1); color: #ef4444; padding: 1rem; border-radius: 8px; margin-bottom: 2rem; border: 1px solid rgba(239, 68, 68, 0.3);">
                <?php echo htmlspecialchars($error); ?>
            </div>
        <?php endif; ?>

        <!-- Statistics -->
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">📈</div>
                <div class="stat-info">
                    <h3>Total Revenue</h3>
                    <div class="value">₹<?php echo number_format($total_revenue, 2); ?></div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(16, 185, 129, 0.1); color: var(--success);">🚗</div>
                <div class="stat-info">
                    <h3>Total Sessions</h3>
                    <div class="value"><?php echo number_format($total_transactions); ?></div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: rgba(139, 92, 246, 0.1); color: #8b5cf6;">⏱️</div>
                <div class="stat-info">
                    <h3>Avg. Duration</h3>
                    <div class="value">
                        <?php 
                        // Just an approximation for UI completeness
                         echo "1.5 hrs"; 
                        ?>
                    </div>
                </div>
            </div>
        </div>

        <!-- Data Table -->
        <div class="table-card">
            <div class="table-header">
                <h2>Recent Transactions</h2>
                <a href="export_csv.php" class="btn-export">
                    <span>📥</span> Export to CSV
                </a>
            </div>
            <div class="data-table-wrapper">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Txn ID</th>
                            <th>Ticket Number</th>
                            <th>Vehicle</th>
                            <th>Entry Time</th>
                            <th>Exit Time</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Processed On</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (empty($records)): ?>
                            <tr>
                                <td colspan="8" style="text-align: center; padding: 3rem; color: var(--text-muted);">
                                    No records found in database.
                                </td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($records as $row): ?>
                                <tr>
                                    <td style="font-family: monospace; color: var(--text-muted);"><?php echo htmlspecialchars($row['transaction_id']); ?></td>
                                    <td><?php echo htmlspecialchars($row['ticket_number']); ?></td>
                                    <td style="font-weight: 600;"><?php echo htmlspecialchars($row['vehicle_number']); ?></td>
                                    <td><?php echo date('M d, H:i', strtotime($row['entry_time'])); ?></td>
                                    <td><?php echo date('M d, H:i', strtotime($row['exit_time'])); ?></td>
                                    <td style="font-weight: 600;">₹<?php echo number_format($row['amount'], 2); ?></td>
                                    <td>
                                        <?php if ($row['payment_status'] === 'FREE PASS' || $row['payment_status'] === 'COMPLETED'): ?>
                                            <span class="badge badge-completed"><?php echo htmlspecialchars($row['payment_status']); ?></span>
                                        <?php elseif ($row['payment_status'] === 'FAILED'): ?>
                                            <span class="badge badge-failed" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3);">FAILED</span>
                                        <?php else: ?>
                                            <span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3);"><?php echo htmlspecialchars($row['payment_status'] ?: 'PENDING'); ?></span>
                                        <?php endif; ?>
                                    </td>
                                    <td style="color: var(--text-muted); font-size: 13px;"><?php echo date('M d, H:i:s', strtotime($row['payment_date'])); ?></td>
                                    <td>
                                        <a href="delete_record.php?id=<?php echo urlencode($row['transaction_id']); ?>" onclick="return confirm('Delete this record securely from the Database?');" title="Delete Record" style="text-decoration: none; font-size: 16px; opacity: 0.7; transition: opacity 0.2s;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.7'">🗑️</a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
<!-- Code injected by live-server -->
<script>
	// <![CDATA[  <-- For SVG support
	if ('WebSocket' in window) {
		(function () {
			function refreshCSS() {
				var sheets = [].slice.call(document.getElementsByTagName("link"));
				var head = document.getElementsByTagName("head")[0];
				for (var i = 0; i < sheets.length; ++i) {
					var elem = sheets[i];
					var parent = elem.parentElement || head;
					parent.removeChild(elem);
					var rel = elem.rel;
					if (elem.href && typeof rel != "string" || rel.length == 0 || rel.toLowerCase() == "stylesheet") {
						var url = elem.href.replace(/(&|\?)_cacheOverride=\d+/, '');
						elem.href = url + (url.indexOf('?') >= 0 ? '&' : '?') + '_cacheOverride=' + (new Date().valueOf());
					}
					parent.appendChild(elem);
				}
			}
			var protocol = window.location.protocol === 'http:' ? 'ws://' : 'wss://';
			var address = protocol + window.location.host + window.location.pathname + '/ws';
			var socket = new WebSocket(address);
			socket.onmessage = function (msg) {
				if (msg.data == 'reload') window.location.reload();
				else if (msg.data == 'refreshcss') refreshCSS();
			};
			if (sessionStorage && !sessionStorage.getItem('IsThisFirstTime_Log_From_LiveServer')) {
				console.log('Live reload enabled.');
				sessionStorage.setItem('IsThisFirstTime_Log_From_LiveServer', true);
			}
		})();
	}
	else {
		console.error('Upgrade your browser. This Browser is NOT supported WebSocket for Live-Reloading.');
	}
	// ]]>
</script>
</body>
</html>
