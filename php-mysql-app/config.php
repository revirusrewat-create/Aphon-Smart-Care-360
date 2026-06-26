<?php
/**
 * STAR Care 360 - PHP & MySQL Database Configuration
 * โครงการย้ายระบบคัดกรองนักเรียน นร.01 / SDQ / EQ ขึ้น Hosting จริง
 */

define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'star_care_360');

session_start();

try {
    // Connect to database with UTF-8 support
    $db = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4", DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
    ]);
} catch (PDOException $e) {
    // Show a beautifully styled design-forward troubleshooting dashboard instead of standard PHP error dump
    ?>
    <!DOCTYPE html>
    <html lang="th">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Database Connecting Diagnostics - STAR Care 360</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
            body { font-family: 'Sarabun', 'Inter', sans-serif; }
        </style>
    </head>
    <body class="bg-[#0C1017] text-slate-100 flex items-center justify-center min-h-screen p-6">
        <div class="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
            <div class="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-4 rounded-2xl flex items-center gap-3">
                <span class="text-3xl">⚠️</span>
                <div>
                    <h3 class="font-bold text-sm">ไม่สามารถเชื่อมต่อฐานข้อมูล MySQL ได้</h3>
                    <p class="text-[11px] text-rose-300/80 mt-1">Error: <?php echo htmlspecialchars($e->getMessage()); ?></p>
                </div>
            </div>

            <div class="space-y-4">
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400">คู่มือขั้นตอนการแก้ไขด่วน (Thai Step-by-Step guide):</h4>
                <div class="bg-slate-950 p-4 rounded-2xl text-xs space-y-3 font-mono border border-slate-850 text-slate-300">
                    <p class="text-indigo-400 font-extrabold text-[13px] border-b border-slate-800 pb-2">🛠️ วิธีอัปเดตไฟล์กำหนดค่าคอนฟิก:</p>
                    <div class="space-y-2">
                        <p class="text-slate-200 font-bold">1. เปิดไฟล์ <span class="bg-indigo-950 text-indigo-300 px-1 rounded">config.php</span> ในโฟลเดอร์แอปของคุณ</p>
                        <p class="text-slate-200 font-bold">2. แก้ไขการตั้งค่าพารามิเตอร์ฐานข้อมูลจริง:</p>
                        <div class="bg-slate-900/60 p-2.5 rounded border border-slate-800 text-[11px] text-emerald-400">
                            define('DB_HOST', 'localhost');<br>
                            define('DB_USER', 'ชื่อผู้ใช้_ที่นี่');<br>
                            define('DB_PASS', 'รหัสผ่าน_ที่นี่');<br>
                            define('DB_NAME', 'ชื่อฐานข้อมูล_ที่นี่');
                        </div>
                        <p class="text-slate-200 font-bold">3. นำเข้าไฟล์ <span class="bg-rose-950 text-rose-300 px-1 rounded">database.sql</span> ผ่าน phpMyAdmin บนโฮสติ้งจริง</p>
                    </div>
                </div>
            </div>

            <div class="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                <span>STAR Care 360 • System Diagnostic Module</span>
                <span class="bg-slate-800 text-slate-300 px-2 py-0.5 rounded">STATUS: MISCONFIGURED</span>
            </div>
        </div>
    </body>
    </html>
    <?php
    exit;
}

// Global Help functions
function get_current_user_info() {
    if (!isset($_SESSION['user_id'])) return null;
    return [
        'id' => $_SESSION['user_id'],
        'username' => $_SESSION['username'],
        'name' => $_SESSION['name'],
        'role' => $_SESSION['role'],
        'classroom' => $_SESSION['classroom']
    ];
}

function check_login() {
    if (!isset($_SESSION['user_id'])) {
        header("Location: login.php");
        exit;
    }
}

function render_glass_styles() {
    echo '
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = {
        darkMode: "media",
        theme: {
          extend: {
            colors: {
              elegant: {
                bg: "var(--color-elegant-bg)",
                surface: "var(--color-elegant-surface)",
                card: "var(--color-elegant-card)",
                highlight: "var(--color-elegant-highlight)",
                border: "var(--color-elegant-border)",
                text: "var(--color-elegant-text)",
                muted: "var(--color-elegant-muted)",
              }
            }
          }
        }
      }
    </script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sarabun:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    <style>
        :root {
          /* Default: Light Theme */
          --color-elegant-bg: #F5F7FB;
          --color-elegant-surface: rgba(255, 255, 255, 0.85);
          --color-elegant-card: rgba(255, 255, 255, 0.72);
          --color-elegant-highlight: #EDF2F7;
          --color-elegant-border: rgba(148, 163, 184, 0.18);
          --color-elegant-text: #0F172A;
          --color-elegant-muted: #64748B;
          --bg-gradient-1: rgba(59, 130, 246, 0.05);
          --bg-gradient-2: rgba(139, 92, 246, 0.06);
          --shadow-premium: 0 10px 40px -10px rgba(100, 116, 139, 0.08);
        }

        @media (prefers-color-scheme: dark) {
          :root {
            /* Dark Theme */
            --color-elegant-bg: #090B11;
            --color-elegant-surface: rgba(14, 17, 24, 0.85);
            --color-elegant-card: rgba(15, 22, 35, 0.68);
            --color-elegant-highlight: #141822;
            --color-elegant-border: rgba(255, 255, 255, 0.07);
            --color-elegant-text: #E2E8F0;
            --color-elegant-muted: #94A3B8;
            --bg-gradient-1: rgba(99, 102, 241, 0.12);
            --bg-gradient-2: rgba(6, 182, 212, 0.08);
            --shadow-premium: 0 20px 50px -12px rgba(0, 0, 0, 0.5);
          }
        }

        body {
          font-family: "Sarabun", "Inter", sans-serif;
          background-color: var(--color-elegant-bg);
          color: var(--color-elegant-text);
          background-image: radial-gradient(circle at 15% 20%, var(--bg-gradient-1) 0%, transparent 45%),
                            radial-gradient(circle at 85% 80%, var(--bg-gradient-2) 0%, transparent 45%);
          background-attachment: fixed;
          background-size: cover;
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .glass-panel {
          background-color: var(--color-elegant-card);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid var(--color-elegant-border);
          box-shadow: var(--shadow-premium);
        }
    </style>
    ';
}
