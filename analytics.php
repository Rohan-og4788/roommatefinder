<?php
// analytics.php
require_once 'auth_check.php';
require_once 'db_config.php';

if (!$pdo) {
    die("Database not connected.");
}

// Fetch daily revenue and transactions for the last 7 days
$analytics_data = [];
try {
    // Generate dates for the last 7 days
    for ($i = 6; $i >= 0; $i--) {
        $date = date('Y-m-d', strtotime("-$i days"));
        $analytics_data[$date] = ['revenue' => 0, 'transactions' => 0];
    }

    $stmt = $pdo->query("SELECT DATE(payment_date) as p_date, SUM(amount) as daily_revenue, COUNT(*) as daily_transactions FROM payments GROUP BY DATE(payment_date) ORDER BY p_date DESC LIMIT 30");
    $records = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($records as $row) {
        $d = $row['p_date'];
        if (isset($analytics_data[$d])) {
            $analytics_data[$d]['revenue'] = (float)$row['daily_revenue'];
            $analytics_data[$d]['transactions'] = (int)$row['daily_transactions'];
        }
    }
} catch (PDOException $e) {
    // Ignore error, arrays will be empty/0
}

// Prepare data for JS
$labels = array_keys($analytics_data);
$revenue_data = array_column($analytics_data, 'revenue');
$transactions_data = array_column($analytics_data, 'transactions');
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ParkFlow Pro | Analytics</title>
    <link rel="stylesheet" href="style.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <!-- Chart.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        .analytics-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2rem;
            position: relative;
            z-index: 10;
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

        .charts-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
        }

        @media (max-width: 768px) {
            .charts-grid {
                grid-template-columns: 1fr;
            }
        }

        .chart-card {
            background: var(--card-bg);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            padding: 2rem;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }

        .chart-card h2 {
            font-size: 20px;
            margin-bottom: 1.5rem;
            color: #fff;
        }

        .chart-wrapper {
            position: relative;
            height: 300px;
            width: 100%;
        }
    </style>
</head>
<body>
    <div class="bg-shape shape-1"></div>
    <div class="bg-shape shape-2"></div>

    <div class="analytics-container">
        <header class="main-header" style="margin-bottom: 2rem;">
            <div class="logo-area">
                <div class="logo-icon-wrapper">
                    <span class="logo-icon">📈</span>
                </div>
                <div>
                    <h1>ParkFlow <span>Analytics</span></h1>
                    <p class="tagline">Insights & Trends</p>
                </div>
            </div>
            <nav class="nav-links">
                <a href="index.html" class="nav-link">Terminal</a>
                <a href="admin_dashboard.php" class="nav-link">Dashboard</a>
                <a href="analytics.php" class="nav-link active">Analytics</a>
                <a href="logout.php" class="nav-link" style="color: #ef4444; font-weight: 600;">Logout</a>
            </nav>
        </header>

        <div class="charts-grid">
            <div class="chart-card">
                <h2>Revenue over Last 7 Days</h2>
                <div class="chart-wrapper">
                    <canvas id="revenueChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h2>Transactions over Last 7 Days</h2>
                <div class="chart-wrapper">
                    <canvas id="txChart"></canvas>
                </div>
            </div>
        </div>
    </div>

    <script>
        const labels = <?php echo json_encode($labels); ?>;
        
        // Revenue Chart (Line)
        const ctxRev = document.getElementById('revenueChart').getContext('2d');
        const revGradient = ctxRev.createLinearGradient(0, 0, 0, 300);
        revGradient.addColorStop(0, 'rgba(56, 189, 248, 0.5)');
        revGradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

        new Chart(ctxRev, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Revenue (₹)',
                    data: <?php echo json_encode($revenue_data); ?>,
                    borderColor: '#38bdf8',
                    backgroundColor: revGradient,
                    borderWidth: 3,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#38bdf8',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.1)', drawBorder: false },
                        ticks: { color: '#94a3b8' }
                    },
                    x: {
                        grid: { display: false, drawBorder: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });

        // Transactions Chart (Bar)
        const ctxTx = document.getElementById('txChart').getContext('2d');
        new Chart(ctxTx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Transactions',
                    data: <?php echo json_encode($transactions_data); ?>,
                    backgroundColor: 'rgba(16, 185, 129, 0.8)',
                    borderRadius: 6,
                    barPercentage: 0.5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.1)', drawBorder: false },
                        ticks: { color: '#94a3b8', stepSize: 1 }
                    },
                    x: {
                        grid: { display: false, drawBorder: false },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    </script>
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
