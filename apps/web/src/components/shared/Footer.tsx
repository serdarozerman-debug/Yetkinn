import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <span className="text-white text-xl font-bold">Yetkinn</span>
            <p className="mt-2 text-sm">
              ICF sertifikalı koçlar ve deneyimli mentorlarla hayallerinize ulaşın.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/explore" className="hover:text-white transition-colors">Koç/Mentor Bul</Link></li>
              <li><Link href="/coach/apply" className="hover:text-white transition-colors">Koç Olarak Katıl</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">Hakkımızda</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Destek</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/faq" className="hover:text-white transition-colors">SSS</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">İletişim</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Yasal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/privacy" className="hover:text-white transition-colors">Gizlilik Politikası</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Kullanım Koşulları</Link></li>
              <li><Link href="/kvkk" className="hover:text-white transition-colors">KVKK</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm">
          <p>© {new Date().getFullYear()} Yetkinn. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </footer>
  );
}
