import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Yazı Bulunamadı" };
  return {
    title: `${post.title} — Yetkinn Blog`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) notFound();

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 to-blue-900 text-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <Link href="/blog" className="text-blue-300 hover:text-white text-sm mb-4 inline-block transition-colors">
            ← Blog
          </Link>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs bg-blue-500 px-3 py-1 rounded-full font-medium">{post.category}</span>
            <span className="text-blue-300 text-xs">{post.date} · {post.readTime}</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold mb-4">{post.title}</h1>
          <p className="text-gray-300 leading-relaxed">{post.excerpt}</p>
          <div className="flex items-center gap-3 mt-6">
            <div className="w-10 h-10 rounded-full bg-blue-400 flex items-center justify-center text-white font-bold">
              {post.author[0]}
            </div>
            <div>
              <p className="font-medium text-white">{post.author}</p>
              <p className="text-blue-300 text-xs">{post.authorTitle}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="prose prose-gray max-w-none">
          {post.content.map((section, i) => {
            if (section.type === "heading") {
              return <h2 key={i} className="text-xl font-bold text-gray-900 mt-8 mb-3">{section.text}</h2>;
            }
            if (section.type === "paragraph") {
              return <p key={i} className="text-gray-700 leading-relaxed mb-4">{section.text}</p>;
            }
            if (section.type === "list") {
              return (
                <ul key={i} className="list-disc list-inside space-y-1 mb-4 text-gray-700">
                  {section.items?.map((item, j) => <li key={j}>{item}</li>)}
                </ul>
              );
            }
            return null;
          })}
        </div>

        {/* Author CTA */}
        <div className="mt-12 bg-blue-50 rounded-2xl border border-blue-100 p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0">
              {post.author[0]}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{post.author}</p>
              <p className="text-sm text-gray-500 mt-0.5">{post.authorTitle}</p>
              <p className="text-sm text-gray-600 mt-2">{post.authorBio}</p>
              <Link
                href="/explore"
                className="mt-3 inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors"
              >
                Bu Koçla Tanış →
              </Link>
            </div>
          </div>
        </div>

        {/* Related posts */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">İlgili Yazılar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {allBlogPosts
              .filter((p) => p.slug !== slug)
              .slice(0, 2)
              .map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="group bg-gray-50 rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow"
                >
                  <span className="text-xs text-blue-600 font-medium">{p.category}</span>
                  <h3 className="font-medium text-gray-900 mt-1 text-sm group-hover:text-blue-700 transition-colors line-clamp-2">
                    {p.title}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">{p.date} · {p.readTime}</p>
                </Link>
              ))}
          </div>
        </div>
      </article>
    </div>
  );
}

const allBlogPosts = [
  {
    slug: "icf-sertifikasi-kariyer-rehberi",
    title: "ICF Sertifikasyonu: ACC'den MCC'ye Kariyer Rehberi",
    excerpt: "ICF sertifikasyon seviyeleri, gereksinimler ve kariyer yolculuğunuzu nasıl planlayacağınız hakkında kapsamlı rehber.",
    author: "Dr. Mehmet Yıldız",
    authorTitle: "PCC Sertifikalı Koç · 12 yıl deneyim",
    authorBio: "Kurumsal liderlik ve kariyer koçluğunda uzmanlaşmış, 500+ danışanla çalışmış deneyimli bir koç.",
    date: "2 Nisan 2026",
    readTime: "8 dk okuma",
    category: "ICF & Koçluk",
    emoji: "🏆",
    content: [
      { type: "paragraph", text: "ICF (International Coaching Federation), 140'tan fazla ülkede aktif olan, koçluk mesleğinin en güvenilir sertifikasyon kuruluşudur. 1995 yılında kurulan ICF, koçluk standartlarını belirleyen ve sertifikalandıran global bir organizasyondur." },
      { type: "heading", text: "ICF Sertifika Seviyeleri" },
      { type: "list", items: ["ACC (Associate Certified Coach): 100+ koçluk saati, 60+ koçluk eğitimi", "PCC (Professional Certified Coach): 500+ koçluk saati, 125+ koçluk eğitimi", "MCC (Master Certified Coach): 2500+ koçluk saati, 200+ koçluk eğitimi"] },
      { type: "heading", text: "Neden ICF Sertifikası Önemli?" },
      { type: "paragraph", text: "ICF sertifikası, koçluk mesleğinde güvenilirlik ve profesyonellik simgesidir. Danışanlar genellikle ICF sertifikalı koçları tercih eder. Kurumsal müşterilerde ise ICF sertifikası sıklıkla bir zorunluluk haline gelmiştir." },
      { type: "paragraph", text: "Yetkinn platformunda tamamladığınız her seans otomatik olarak ICF sayacınıza eklenir. Seans kanıt belgelerinizi kolayca PDF olarak indirip başvurularınızda kullanabilirsiniz." },
    ],
  },
  {
    slug: "liderlik-koçluğu-nedir",
    title: "Liderlik Koçluğu Nedir ve Neden Önemlidir?",
    excerpt: "Liderlik koçluğu, yöneticilerin ve liderlerin potansiyellerini ortaya çıkarmalarına yardımcı olan güçlü bir süreçtir.",
    author: "Ayşe Kara",
    authorTitle: "ACC Sertifikalı Koç · 7 yıl deneyim",
    authorBio: "Liderlik gelişimi ve kurumsal koçluk alanında uzman, 200+ yöneticiyle çalışma deneyimine sahip.",
    date: "28 Mart 2026",
    readTime: "5 dk okuma",
    category: "Liderlik",
    emoji: "🎯",
    content: [
      { type: "paragraph", text: "Liderlik koçluğu, üst düzey yöneticilerden orta kademe yöneticilere kadar geniş bir yelpazede uygulanan, kişisel ve mesleki gelişimi destekleyen bir koçluk türüdür." },
      { type: "heading", text: "Liderlik Koçluğunun Temel Faydaları" },
      { type: "list", items: ["Özfarkındalık ve duygusal zeka gelişimi", "Karar verme ve problem çözme becerilerinin güçlenmesi", "Ekip yönetimi ve delegasyon becerilerinin geliştirilmesi", "Stratejik düşünme kapasitesinin artırılması"] },
    ],
  },
  {
    slug: "kariyer-gecisi-rehberi",
    title: "Kariyer Geçişinde 5 Kritik Adım",
    excerpt: "Kariyer değişimi hayatınızın en önemli kararlarından biri olabilir.",
    author: "Emre Şahin",
    authorTitle: "PCC Sertifikalı Koç · 9 yıl deneyim",
    authorBio: "Kariyer geçişleri ve profesyonel gelişim alanında uzman koç.",
    date: "15 Mart 2026",
    readTime: "6 dk okuma",
    category: "Kariyer Koçluğu",
    emoji: "🔄",
    content: [
      { type: "paragraph", text: "Kariyer geçişi, doğru hazırlık yapıldığında hem kişisel hem de profesyonel açıdan büyük bir dönüşüm fırsatı sunar." },
      { type: "heading", text: "5 Kritik Adım" },
      { type: "list", items: ["Öz değerlendirme: Güçlü yönlerinizi ve değerlerinizi belirleyin", "Hedef belirleme: Gitmek istediğiniz yönü netleştirin", "Beceri analizi: Eksiklerinizi tespit edin ve geliştirin", "Ağ oluşturma: Yeni sektörünüzde bağlantılar kurun", "Eylem planı: Somut adımlar ve zaman çizelgesi oluşturun"] },
    ],
  },
];

function getBlogPost(slug: string) {
  return allBlogPosts.find((p) => p.slug === slug) ?? null;
}
