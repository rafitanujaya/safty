import FeatureCard from "./FeatureCard.jsx";
import ShortcutItem from "./ShortcutItem.jsx";

export default function PopupApp() {
  const isLoggedIn = false;

  const openWeb = (path = "") => {
    const baseUrl = "https://safty.app";
    chrome.tabs.create({ url: `${baseUrl}${path}` });
  };

  return (
    <main className="w-[390px] bg-white text-slate-900">
      <div className="border-b border-slate-200 bg-gradient-to-br from-white via-blue-50 to-slate-50 px-5 pb-5 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
              <img
                src="/logo/safty.png"
                alt="Safty Logo"
                className="h-8 w-8 object-contain"
              />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Safty
              </h1>
              <p className="text-xs text-slate-500">
                AI-powered anti-fraud assistant
              </p>
            </div>
          </div>

          <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1 text-[11px] font-semibold text-green-700">
            Active
          </span>
        </div>

        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-green-500"></span>
            <p className="text-sm font-semibold text-slate-900">
              Perlindungan real-time aktif
            </p>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Safty membantu mendeteksi unduhan mencurigakan, gambar bukti transaksi
            palsu, URL phishing, dan upaya form injection saat kamu browsing.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-slate-50 p-3">
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Mode
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                Smart Protection
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3">
              <p className="text-[11px] uppercase tracking-wide text-slate-400">
                Status Akun
              </p>
              <p className="mt-1 text-sm font-semibold text-blue-600">
                {isLoggedIn ? "Terhubung" : "Belum Login"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="px-5 py-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Perlindungan Utama
          </h2>
          <span className="text-[11px] text-slate-400">4 fitur inti</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FeatureCard
            icon="📦"
            title="Deteksi File"
            description="Mendeteksi file berbahaya yang menyamar sebagai dokumen biasa seperti PPT atau PDF."
            tone="blue"
          />
          <FeatureCard
            icon="🖼️"
            title="Image Forensics"
            description="Menganalisis bukti transfer palsu atau gambar transaksi yang dimanipulasi."
            tone="violet"
          />
          <FeatureCard
            icon="🔗"
            title="Phishing URL"
            description="Membantu mengenali tautan palsu dan domain mencurigakan sebelum dibuka."
            tone="amber"
          />
          <FeatureCard
            icon="🧾"
            title="Form Injection"
            description="Memantau perubahan berbahaya pada form yang berpotensi mencuri data."
            tone="red"
          />
        </div>

        <div className="mt-5 rounded-3xl border border-blue-100 bg-blue-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Login untuk mengatur Safty
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Untuk mengaktifkan, menonaktifkan, dan menyesuaikan fitur Safty,
            kamu perlu login terlebih dahulu melalui web utama Safty. Pengaturan
            lanjutan, activity log, high risk mode, dan personalisasi hanya
            tersedia setelah login.
          </p>

          {!isLoggedIn ? (
            <button
              onClick={() => openWeb("/login")}
              className="mt-4 w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Login ke Safty
            </button>
          ) : (
            <button
              onClick={() => openWeb("/dashboard")}
              className="mt-4 w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Buka Dashboard Safty
            </button>
          )}
        </div>

        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Akses Cepat
            </h2>
            <span className="text-[11px] text-slate-400">Shortcut web app</span>
          </div>

          <div className="space-y-2">
            <ShortcutItem
              title="Dashboard"
              subtitle="Lihat ringkasan akun dan kontrol utama Safty"
              onClick={() => openWeb("/dashboard")}
            />

            <ShortcutItem
              title="Activity Log"
              subtitle="Cek riwayat deteksi, peringatan, dan aktivitas keamanan"
              onClick={() => openWeb("/activity-log")}
            />

            <ShortcutItem
              title="High Risk Mode"
              subtitle="Kelola mode proteksi yang lebih sensitif untuk ancaman tinggi"
              onClick={() => openWeb("/high-risk-mode")}
            />

            <ShortcutItem
              title="Scam Education Feed"
              subtitle="Pelajari modus penipuan terbaru dan tips perlindungan"
              onClick={() => openWeb("/scam-education")}
            />
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-[11px] leading-5 text-slate-500">
            Popup ini dibuat sebagai akses cepat. Untuk pengaturan lengkap,
            personalisasi, aktivasi fitur, dan pengelolaan akun, silakan login
            ke web utama Safty.
          </p>
        </div>
      </section>
    </main>
  );
}