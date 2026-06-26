<?php
require_once 'config.php';

$error = '';

if (isset($_SESSION['user_id'])) {
    header("Location: index.php");
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!empty($username) && !empty($password)) {
        // Query users by username
        $stmt = $db->prepare("SELECT * FROM users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        // In production we would use password_hash, but we want easy deployment
        // corresponding to the plain-text credentials imported from base db (admin1234/teacher1234).
        if ($user && ($password === $user['password'] || password_verify($password, $user['password']))) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['username'] = $user['username'];
            $_SESSION['name'] = $user['name'];
            $_SESSION['role'] = $user['role'];
            $_SESSION['classroom'] = $user['classroom'];

            header("Location: index.php");
            exit;
        } else {
            $error = 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง';
        }
    } else {
        $error = 'กรุณากรอกข้อมูลให้ครบถ้วน';
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>เข้าสู่ระบบ - STAR Care 360 PHP Version</title>
    <?php render_glass_styles(); ?>
</head>
<body class="bg-elegant-bg text-elegant-text flex items-center justify-center min-h-screen p-4">
    <div class="max-w-md w-full glass-panel rounded-3xl p-8 relative overflow-hidden">
        <!-- Top glow -->
        <div class="absolute -top-24 -left-20 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute -bottom-24 -right-20 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="text-center space-y-3 mb-8">
            <div class="inline-flex bg-indigo-500/10 text-indigo-400 p-4 rounded-3xl border border-indigo-500/20">
                <span class="text-3xl">🛡️</span>
            </div>
            <h1 class="text-xl font-bold text-white tracking-tight">ระบบคัดกรองนักเรียนและดูแลช่วยเหลือ</h1>
            <p class="text-xs text-slate-400 font-mono">STAR Care 360 Full PHP Version</p>
        </div>

        <?php if (!empty($error)): ?>
            <div class="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-3.5 rounded-2xl text-xs flex items-center gap-2 mb-6">
                <span>⚠️</span>
                <span><?php echo htmlspecialchars($error); ?></span>
            </div>
        <?php endif; ?>

        <form method="POST" action="login.php" class="space-y-5">
            <div>
                <label class="block text-xs font-bold text-elegant-muted uppercase tracking-wider mb-2">ชื่อผู้ใช้งาน (Username)</label>
                <input
                    type="text"
                    name="username"
                    required
                    placeholder="ป้อน username (เช่น admin หรือ teacher.p1)"
                    class="w-full bg-elegant-bg/40 border border-elegant-border rounded-2xl px-4 py-3 text-elegant-text text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
            </div>

            <div>
                <label class="block text-xs font-bold text-elegant-muted uppercase tracking-wider mb-2">รหัสผ่าน (Password)</label>
                <input
                    type="password"
                    name="password"
                    required
                    placeholder="ป้อนรหัสผ่าน (เช่น admin1234 หรือ teacher1234)"
                    class="w-full bg-elegant-bg/40 border border-elegant-border rounded-2xl px-4 py-3 text-elegant-text text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
            </div>

            <button
                type="submit"
                class="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-bold text-xs rounded-2xl border border-indigo-650 shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-all mt-4"
            >
                <span>🔑</span> เข้าสู่ระบบความปลอดภัยประเมินตนเอง
            </button>
        </form>

        <div class="mt-8 pt-6 border-t border-slate-800/60 text-center space-y-2">
            <p class="text-[10px] text-slate-400">บัญชีทดสอบในโหมดดีฟอลต์ (Default Accounts):</p>
            <div class="grid grid-cols-2 gap-2 text-[10px] text-left">
                <div class="bg-slate-950 p-2 rounded-xl border border-slate-850">
                    <p class="font-bold text-rose-350">⭐️ Admin รพ.พิกัดรวม:</p>
                    <p class="text-slate-500 font-mono">User: <span class="text-slate-300">admin</span></p>
                    <p class="text-slate-500 font-mono">Pass: <span class="text-slate-300">admin1234</span></p>
                </div>
                <div class="bg-slate-950 p-2 rounded-xl border border-slate-850">
                    <p class="font-bold text-indigo-350">⭐️ ครู ป.1/1 ช้ันเรียน:</p>
                    <p class="text-slate-500 font-mono">User: <span class="text-slate-300">teacher.p1</span></p>
                    <p class="text-slate-500 font-mono">Pass: <span class="text-slate-300">teacher1234</span></p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
