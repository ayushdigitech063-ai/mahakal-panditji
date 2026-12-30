'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  User,
  Clock,
  Calendar,
  ArrowLeft,
  HelpCircle,
  Tag,
  ChevronDown,
  ChevronUp,
  Share2,
  Check,
  Copy,
  BookOpen,
  Sparkles,
  PhoneCall,
  ChevronRight,
} from 'lucide-react';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { LoadingSpinner } from '../../../components/ui/LoadingSpinner';
import { blogService } from '../../../services/blogService';
import { Blog } from '../../../types';
import { resolveImageUrl } from '@/lib/api';

export default function BlogDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [blog, setBlog] = useState<Blog | null>(null);
  const [relatedBlogs, setRelatedBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);

    Promise.all([blogService.getBlogBySlug(slug), blogService.getBlogs()])
      .then(([currentBlog, allBlogs]) => {
        setBlog(currentBlog);
        if (currentBlog && allBlogs.length > 0) {
          const others = allBlogs.filter((b) => b.slug !== currentBlog.slug);
          const sameCategory = others.filter((b) => b.category === currentBlog.category);
          const rest = others.filter((b) => b.category !== currentBlog.category);
          setRelatedBlogs([...sameCategory, ...rest].slice(0, 3));
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
        setScrollProgress(progress);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleWhatsAppShare = () => {
    if (!blog) return;
    const text = encodeURIComponent(`${blog.title}\n${window.location.href}`);
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Recently Published';
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return 'Recently Published';
    return d.toLocaleDateString('hi-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf2]">
        <Navbar />
        <div className="pt-32">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col bg-[#fffaf2]">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center pt-32 pb-20 px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-[#c96b18] mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h1 className="heading-spiritual text-3xl font-bold text-[#7a1f1f]">Article Not Found</h1>
          <p className="text-sm text-[#75695d] mt-2 mb-6 max-w-md">
            The blog post you requested does not exist or may have been moved.
          </p>
          <Link
            href="/blog"
            className="bg-saffron-gradient text-white px-6 py-2.5 rounded-full font-semibold shadow-sm hover:opacity-95 transition-opacity"
          >
            Back to All Articles
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const defaultFaqs = [
    {
      question: `${blog.title} से जुड़ी मुख्य आध्यात्मिक जानकारी क्या है?`,
      answer:
        'यह आलेख उज्जैन धाम, भगवान महाकाल एवं वैदिक पूजा परंपराओं के रहस्यों एवं सही विधि को समझने में सहायता करता है।',
    },
    {
      question: 'क्या हम इन अनुष्ठानों के लिए सीधे पंडित जी से बात कर सकते हैं?',
      answer:
        'जी हाँ, हमारी वेबसाइट पर उपलब्ध किसी भी पंडित जी से आप सीधे व्हाट्सएप या फोन पर संपर्क करके अपना मुहूर्त बुक कर सकते हैं।',
    },
  ];

  const faqsToRender = blog.faqs && blog.faqs.length > 0 ? blog.faqs : defaultFaqs;
  const tagsToRender =
    blog.tags && blog.tags.length > 0
      ? blog.tags
      : ['उज्जैन दर्शन', 'महाकाल मंदिर', 'वैदिक अनुष्ठान', 'कालसर्प दोष', 'मंगलनाथ'];

  return (
    <div className="min-h-screen flex flex-col bg-[#fffaf2]">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-amber-100/60">
        <div
          className="h-full bg-gradient-to-r from-[#c96b18] via-[#e08b2c] to-[#7a1f1f] transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <Navbar />

      <main className="flex-1 pt-28 sm:pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Breadcrumb & Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#75695d] flex-wrap">
            <Link href="/" className="hover:text-[#c96b18] transition-colors font-medium">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#c96b18]/70" />
            <Link href="/blog" className="hover:text-[#c96b18] transition-colors font-medium">
              Blog
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#c96b18]/70" />
            <span className="text-[#8f3f12] font-semibold">{blog.category}</span>
          </nav>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#c96b18] hover:text-[#8f3f12] bg-amber-50 hover:bg-amber-100/80 px-3.5 py-2 rounded-full border border-amber-200/80 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Articles</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Main Article Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Article Header */}
            <header className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="bg-amber-100 text-[#8f3f12] text-xs font-bold px-3.5 py-1 rounded-full border border-amber-300">
                  {blog.category}
                </span>
                <span className="text-xs text-[#75695d] flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-[#eadfce]">
                  <Calendar className="w-3.5 h-3.5 text-[#c96b18]" />
                  {formatDate(blog.publishedAt || blog.createdAt)}
                </span>
              </div>

              <h1 className="heading-spiritual text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#7a1f1f] leading-tight">
                {blog.title}
              </h1>

              {blog.excerpt && (
                <p className="text-sm sm:text-base text-[#5c4d3f] leading-relaxed bg-amber-50/70 border-l-4 border-[#c96b18] px-4 py-3 rounded-r-xl">
                  {blog.excerpt}
                </p>
              )}

              {/* Author & Meta Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 pb-1 border-y border-[#eadfce]/80 py-3">
                <div className="flex items-center gap-5 text-xs sm:text-sm text-[#75695d]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-[#8f3f12]">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#9b8b7a] leading-none">Author</span>
                      <span className="font-semibold text-[#2b2118]">{blog.author || 'Mahakal Panditji'}</span>
                    </div>
                  </div>
                  <div className="h-6 w-px bg-[#eadfce]" />
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#c96b18]" />
                    <span className="font-medium">{blog.readTime || '5 min read'}</span>
                  </div>
                </div>

                {/* Share Actions */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                    title="Share on WhatsApp"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white text-[#7a1f1f] border border-[#eadfce] hover:bg-amber-50 transition-colors"
                    title="Copy article link"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#c96b18]" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </header>

            {/* Featured Image */}
            <div className="relative h-72 sm:h-[420px] rounded-3xl overflow-hidden shadow-spiritual border border-[#eadfce] bg-amber-950/10">
              <Image
                src={resolveImageUrl(blog.featuredImage)}
                alt={blog.title}
                fill
                priority
                className="object-cover"
              />
            </div>

            {/* Article Body Content */}
            <article className="bg-white p-6 sm:p-10 lg:p-12 rounded-3xl border border-[#eadfce] shadow-sm text-[#2b2118] leading-relaxed break-words overflow-hidden">
              <div
                className="space-y-5 font-normal text-sm sm:text-base text-[#2b2118]
                  [&>p]:leading-7 [&>p]:text-[#33271d]
                  [&>h1]:heading-spiritual [&>h1]:text-2xl [&>h1]:sm:text-3xl [&>h1]:font-bold [&>h1]:text-[#7a1f1f] [&>h1]:pt-4 [&>h1]:pb-1
                  [&>h2]:heading-spiritual [&>h2]:text-xl [&>h2]:sm:text-2xl [&>h2]:font-bold [&>h2]:text-[#7a1f1f] [&>h2]:pt-4 [&>h2]:pb-1 [&>h2]:border-b [&>h2]:border-[#eadfce]/60
                  [&>h3]:heading-spiritual [&>h3]:text-lg [&>h3]:sm:text-xl [&>h3]:font-bold [&>h3]:text-[#8f3f12] [&>h3]:pt-3
                  [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ul>li]:leading-7
                  [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>ol>li]:leading-7
                  [&>blockquote]:border-l-4 [&>blockquote]:border-[#c96b18] [&>blockquote]:bg-[#fffaf2] [&>blockquote]:px-5 [&>blockquote]:py-3.5 [&>blockquote]:rounded-r-xl [&>blockquote]:italic [&>blockquote]:text-[#5c4d3f]
                  [&>a]:text-[#c96b18] [&>a]:underline [&>a]:font-medium hover:[&>a]:text-[#7a1f1f]
                  [&>img]:rounded-2xl [&>img]:border [&>img]:border-[#eadfce] [&>img]:my-4
                  [&>hr]:border-[#eadfce] [&>hr]:my-6
                  [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_table]:my-5 [&_table]:rounded-xl [&_table]:border [&_table]:border-[#eadfce]
                  [&_thead]:bg-amber-50
                  [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:text-xs [&_th]:sm:text-sm [&_th]:font-bold [&_th]:text-[#7a1f1f] [&_th]:border [&_th]:border-[#eadfce] [&_th]:whitespace-nowrap
                  [&_td]:px-4 [&_td]:py-3 [&_td]:text-xs [&_td]:sm:text-sm [&_td]:text-[#2b2118] [&_td]:border [&_td]:border-[#eadfce] [&_td]:align-top
                  [&_tbody_tr:nth-child(even)]:bg-[#fffaf2]"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />
            </article>

            {/* Author Box */}
            <div className="bg-gradient-to-r from-amber-50/90 to-[#fffaf2] rounded-3xl border border-[#eadfce] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-saffron-gradient text-white flex items-center justify-center shrink-0 shadow-sm">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#c96b18]">Written By</p>
                <h3 className="heading-spiritual text-xl font-bold text-[#7a1f1f]">
                  {blog.author || 'Mahakal Panditji Editorial'}
                </h3>
                <p className="text-xs sm:text-sm text-[#75695d] leading-relaxed">
                  उज्जैन के अनुभवी वैदिक आचार्यों एवं ज्योतिष विद्वानों द्वारा प्रमाणित आध्यात्मिक जानकारी, पूजा विधि एवं धर्मशास्त्र मार्गदर्शन।
                </p>
              </div>
            </div>

            {/* Article Custom FAQs Section */}
            <section className="bg-white rounded-3xl border border-[#eadfce] p-6 sm:p-10 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5 border-b border-[#eadfce] pb-4">
                <HelpCircle className="w-6 h-6 text-[#c96b18]" />
                <h2 className="heading-spiritual text-xl sm:text-2xl font-bold text-[#7a1f1f]">
                  इस आलेख से जुड़े प्रमुख प्रश्न (FAQs)
                </h2>
              </div>

              <div className="space-y-3">
                {faqsToRender.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={index}
                      className="bg-[#fffaf2] rounded-2xl border border-[#eadfce] overflow-hidden transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                        className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-[#7a1f1f] text-sm sm:text-base hover:bg-amber-100/40 transition-colors"
                      >
                        <div className="flex items-start gap-2">
                          <span className="text-[#c96b18]">Q{index + 1}.</span>
                          <span>{faq.question}</span>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-[#c96b18] shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-[#75695d] shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-[#75695d] border-t border-[#eadfce]/60 leading-relaxed bg-white/80">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Article SEO Keywords & Tags Bar */}
            <section className="bg-white rounded-3xl border border-[#eadfce] p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-[#eadfce] pb-3">
                <Tag className="w-5 h-5 text-[#c96b18]" />
                <h2 className="heading-spiritual text-lg font-bold text-[#7a1f1f]">
                  Related Topics & Keywords (टैग्स)
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {tagsToRender.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-semibold bg-amber-50 text-[#8f3f12] border border-amber-200 px-3.5 py-1.5 rounded-full hover:bg-amber-100 transition-colors cursor-default"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* Sticky Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {/* Spiritual Consultation CTA */}
            <div className="bg-gradient-to-br from-[#7a1f1f] via-[#8f291c] to-[#b45309] text-white rounded-3xl p-6 sm:p-7 shadow-spiritual space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>उज्जैन वैदिक अनुष्ठान</span>
              </div>
              <h3 className="heading-spiritual text-2xl font-bold leading-snug">
                पंडित जी से सीधे परामर्श लें
              </h3>
              <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                कालसर्प दोष, मंगल भात पूजा, महामृत्युंजय जाप या किसी भी वैदिक अनुष्ठान के लिए सही मुहूर्त एवं विधि जानें।
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  href="/pooja"
                  className="w-full text-center bg-white text-[#7a1f1f] font-bold text-sm py-2.5 px-4 rounded-xl hover:bg-amber-50 transition-colors"
                >
                  पूजा सेवाएं देखें
                </Link>
                <Link
                  href="/contact"
                  className="w-full inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white font-semibold text-sm py-2.5 px-4 rounded-xl border border-white/25 transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>संपर्क करें</span>
                </Link>
              </div>
            </div>

            {/* Related Articles in Sidebar */}
            {relatedBlogs.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#eadfce] p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-[#eadfce] pb-3">
                  <h3 className="heading-spiritual text-lg font-bold text-[#7a1f1f]">
                    संबंधित आलेख (Related)
                  </h3>
                  <Link href="/blog" className="text-xs font-bold text-[#c96b18] hover:underline">
                    View All
                  </Link>
                </div>

                <div className="space-y-4">
                  {relatedBlogs.map((item) => (
                    <Link
                      key={item._id || item.slug}
                      href={`/blog/${item.slug}`}
                      className="group flex items-start gap-3.5 p-2 -mx-2 rounded-2xl hover:bg-[#fffaf2] transition-colors"
                    >
                      <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0 border border-[#eadfce] bg-amber-50">
                        <Image
                          src={resolveImageUrl(item.featuredImage)}
                          alt={item.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-[#c96b18]">
                          {item.category}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-[#2b2118] group-hover:text-[#7a1f1f] line-clamp-2 leading-snug">
                          {item.title}
                        </h4>
                        <span className="block text-[11px] text-[#9b8b7a]">{item.readTime || '5 min read'}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
