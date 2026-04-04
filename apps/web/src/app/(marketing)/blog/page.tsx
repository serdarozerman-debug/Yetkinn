import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Blog — Yetkinn",
  description: "Koçluk, liderlik ve kişisel gelişim üzerine uzman içerikleri.",
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl font-bold mb-4">Blog & İçerik Kütüphanesi</h1>
          <p className="text-blue-100 text-lg">
            ICF sertifikalı koçlarımızdan uzman içerikler
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-10 justify-center">
          {blogCategories.map((cat) => (
            <span
              key={cat}
              className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-sm font-medium cursor-pointer hover:bg-blue-100 hover:text-blue-700 transition-colors"
            >
              {cat}
            </span>
          ))}
        </div>

        {/* Featured article */}
        <div className="mb-12">
          <Link
            href={`/blog/${blogPosts[0].slug}`}
            className="group block bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="p-8">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full font-medium">Öne Çıkan</span>
                <span className="text-xs text-gray-500">{blogPosts[0].category}</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-700 transition-colors">
                {blogPosts[0].title}
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">{blogPosts[0].excerpt}</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-sm">
                  {blogPosts[0].author[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{blogPosts[0].author}</p>
                  <p className="text-xs text-gray-500">{blogPosts[0].date} · {blogPosts[0].readTime}</p>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.slice(1).map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="bg-gradient-to-br from-gray-100 to-gray-50 h-32 flex items-center justify-center text-5xl">
                {post.emoji}
              </div>
              <div className="p-5">
                <span className="text-xs text-blue-600 font-medium">{post.category}</span>
                <h3 className="font-semibold text-gray-900 mt-1 mb-2 group-hover:text-blue-700 transition-colors line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2 mb-3">{post.excerpt}</p>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold">
                    {post.author[0]}
                  </div>
                  <span className="text-xs text-gray-400">{post.author} · {post.readTime}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Load more CTA */}
        <div className="text-center mt-12">
          <p className="text-gray-500 text-sm mb-4">Daha fazla içerik yakında eklenecek</p>
          <Link
            href="/explore"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Koçlarla Tanışın →
          </Link>
        </div>
      </div>
    </div>
  );
}

const blogCategories = [
  "Tümü", "Kariyer Koçluğu", "Liderlik", "Kişisel Gelişim", "ICF & Koçluk",
  "Girişimcilik", "İş-Hayat Dengesi", "Mindfulness",
];

const blogPosts = [
  {
    slug: "icf-sertifikasi-kariyer-rehberi",
    title: "ICF Sertifikasyonu: ACC'den MCC'ye Kariyer Rehberi",
    excerpt: "ICF (International Coaching Federation) dünyasının en prestijli koçluk sertifikasyon kuruluşudur. ACC, PCC ve MCC seviyeleri arasındaki farkları, gereksinimleri ve kariyer yolculuğunuzu nasıl planlayacağınızı bu kapsamlı rehberde bulacaksınız.",
    author: "Dr. Mehmet Yıldız, PCC",
    date: "2 Nisan 2026",
    readTime: "8 dk okuma",
    category: "ICF & Koçluk",
    emoji: "🏆",
  },
  {
    slug: "liderlik-koçluğu-nedir",
    title: "Liderlik Koçluğu Nedir ve Neden Önemlidir?",
    excerpt: "Liderlik koçluğu, yöneticilerin ve liderlerin potansiyellerini ortaya çıkarmalarına yardımcı olan güçlü bir süreçtir.",
    author: "Ayşe Kara, ACC",
    date: "28 Mart 2026",
    readTime: "5 dk okuma",
    category: "Liderlik",
    emoji: "🎯",
  },
  {
    slug: "kariyer-gecisi-rehberi",
    title: "Kariyer Geçişinde 5 Kritik Adım",
    excerpt: "Kariyer değişimi hayatınızın en önemli kararlarından biri olabilir. Başarılı bir geçiş için izlemeniz gereken adımlar.",
    author: "Emre Şahin, PCC",
    date: "15 Mart 2026",
    readTime: "6 dk okuma",
    category: "Kariyer Koçluğu",
    emoji: "🔄",
  },
  {
    slug: "is-hayat-dengesi",
    title: "İş-Hayat Dengesini Yeniden Kurmak",
    excerpt: "Modern iş dünyasında iş-hayat dengesi nasıl sağlanır? Koçların en çok paylaştığı pratik stratejiler.",
    author: "Zeynep Yılmaz, ACC",
    date: "10 Mart 2026",
    readTime: "4 dk okuma",
    category: "İş-Hayat Dengesi",
    emoji: "⚖️",
  },
  {
    slug: "ozgüven-gelistirme",
    title: "Özgüven Geliştirmenin Bilimsel Yolu",
    excerpt: "Özgüven doğuştan gelen bir özellik değil, geliştirilebilen bir beceridir. İşte kanıta dayalı yaklaşımlar.",
    author: "Dr. Can Doğan, PCC",
    date: "5 Mart 2026",
    readTime: "7 dk okuma",
    category: "Kişisel Gelişim",
    emoji: "💪",
  },
  {
    slug: "girisimcilik-mentörlük",
    title: "Girişimcilerin Mentörden Beklentileri",
    excerpt: "Bir girişimci olarak doğru mentörü nasıl bulursunuz ve mentörlük ilişkisinden maksimum fayda nasıl sağlanır?",
    author: "Murat Arslan, Mentor",
    date: "1 Mart 2026",
    readTime: "5 dk okuma",
    category: "Girişimcilik",
    emoji: "🚀",
  },
];
