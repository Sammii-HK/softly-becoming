'use client';

import CachedQuoteImage from './components/CachedQuoteImage';

export default function Home() {
  // Featured quotes - only 3 to limit server usage
  const featuredQuotes = [
    "You are becoming\nthe person you needed.\nTrust the slow becoming.",
    "Sometimes I think I should be further along,\nbut then I remember I am becoming.",
    "You are learning to trust yourself.\nYou don't need anyone's permission."
  ];

  // Structured data for SEO - static content only, no user input
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Softly Becoming",
    "description": "Daily gentle reflections, weekly letters, and beautiful quote collections for women rebuilding their lives with intention.",
    "url": "https://softlybecoming.uk",
    "logo": "https://softlybecoming.uk/api/og?text=Softly%20Becoming&branding=true",
    "sameAs": [
      "https://www.instagram.com/softly.becoming.studio/",
      "https://uk.pinterest.com/softlybecomingstudio/",
      "https://bsky.app/profile/softlybecoming.bsky.social",
      "https://www.threads.net/@softly.becoming.studio"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "email": "hello@softlybecoming.uk"
    },
    "founder": {
      "@type": "Person",
      "name": "Softly Becoming Studio"
    },
    "offers": [
      {
        "@type": "Offer",
        "name": "Daily Newsletter",
        "description": "Free daily gentle reflections delivered to your inbox",
        "price": "0",
        "priceCurrency": "GBP"
      },
      {
        "@type": "Offer",
        "name": "Digital Quote Collections",
        "description": "Beautiful quote graphics for personal and commercial use",
        "price": "29",
        "priceCurrency": "GBP"
      }
    ]
  };

  return (
    <>
      {/* Safe: structuredData is a static object with no user input */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <main className="min-h-screen bg-[#FAF9F7] text-[#3A3A3A]">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="space-y-8">
              <div>
                <h1 className="text-6xl font-serif mb-6 leading-tight">
                  Softly<br />
                  <span className="text-purple-400">Becoming</span>
                </h1>
                <p className="text-2xl opacity-80 mb-6">
                  Gentle reflections for women rebuilding with intention
                </p>
                <p className="text-lg opacity-70 leading-relaxed">
                  Daily inspiration on social media. Weekly letters for deeper reflection.
                  Beautiful digital quote collections for your own journey.
                </p>
              </div>

              {/* Primary CTA */}
              <div className="space-y-4">
                <a
                  href="/inbox"
                  className="inline-block bg-[#3A3A3A] text-[#FAF9F7] px-8 py-4 rounded-lg text-lg font-medium hover:opacity-90 transition-opacity"
                >
                  Join the Daily Newsletter
                </a>
                <p className="text-sm opacity-60">
                  Free gentle notes each morning. Join women rebuilding with intention.
                </p>
              </div>
            </div>

            {/* Right Column - Cached Quote Image */}
            <div className="relative">
              <CachedQuoteImage quotes={featuredQuotes} />
              <p className="text-center text-sm text-gray-500 mt-3">
                Live quote showcase
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif mb-4">Gentle Growth, Every Day</h2>
            <p className="text-xl opacity-70 max-w-2xl mx-auto">
              Supporting your journey with daily inspiration and beautiful resources
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Daily Notes */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-serif mb-3">Daily Gentle Notes</h3>
              <p className="opacity-70 mb-4">
                One thoughtful reflection each morning, delivered to your inbox with care.
              </p>
              <a href="/inbox" className="text-purple-400 font-medium hover:underline">
                Join free →
              </a>
            </div>

            {/* Social Media */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-serif mb-3">Social Inspiration</h3>
              <p className="opacity-70 mb-4">
                Follow along on Instagram, Threads, and Bluesky for daily gentle wisdom.
              </p>
              <a href="https://www.instagram.com/softly.becoming.studio/" className="text-blue-600 font-medium hover:underline">
                Follow along →
              </a>
            </div>

            {/* Digital Products */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-serif mb-3">Beautiful Quote Graphics</h3>
              <p className="opacity-70 mb-4">
                Ready-to-use quote collections for your social media, website, or personal inspiration.
              </p>
              <a href="/shop" className="text-purple-400 font-medium hover:underline">
                Browse shop →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Signup Section */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-serif mb-6">Start Your Gentle Morning Ritual</h2>
          <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
            Join thousands of women who start their day with intention, kindness, and gentle wisdom.
          </p>

          <div className="bg-white rounded-2xl p-8 shadow-lg max-w-lg mx-auto">
            <div className="mb-6 text-center">
              <h3 className="text-2xl font-serif mb-3">Start Your Gentle Morning Ritual</h3>
              <p className="text-gray-600 leading-relaxed">
                One thoughtful reflection delivered to your inbox each morning.
                Join women around the world who choose to rebuild with intention.
              </p>
            </div>

            {/* Value proposition */}
            <div className="mb-6 space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                <span>Daily gentle wisdom in your inbox</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                <span>Thoughtfully curated, never overwhelming</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                <span>Unsubscribe anytime with one click</span>
              </div>
            </div>

            <a
              href="/inbox"
              className="block w-full bg-[#3A3A3A] text-[#FAF9F7] py-4 px-6 rounded-lg text-lg font-medium hover:opacity-90 transition-opacity text-center"
            >
              Join Free Newsletter
            </a>

            <p className="text-xs text-gray-500 mt-4 text-center">
              Free forever. No spam. Respectful unsubscribe.
            </p>
          </div>
        </div>
      </section>

      {/* Digital Products Showcase */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif mb-4">Beautiful Quote Collections</h2>
            <p className="text-xl opacity-70 max-w-2xl mx-auto">
              Professional quote graphics ready for your social media, website, or personal use
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-8 text-center">
              <h3 className="font-serif text-xl mb-3">Soft Strength</h3>
              <p className="text-gray-600 mb-4">Finding power in gentleness</p>
              <div className="text-sm text-gray-500">50 beautiful quote graphics</div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 text-center">
              <h3 className="font-serif text-xl mb-3">Rebuilding Journey</h3>
              <p className="text-gray-600 mb-4">Starting over with intention</p>
              <div className="text-sm text-gray-500">20 beautiful quote graphics</div>
            </div>

            <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-8 text-center">
              <h3 className="font-serif text-xl mb-3">Self Trust</h3>
              <p className="text-gray-600 mb-4">Trusting your inner wisdom</p>
              <div className="text-sm text-gray-500">30 beautiful quote graphics</div>
            </div>
          </div>

          <div className="text-center">
            <a
              href="/shop"
              className="inline-block bg-purple-400 text-white px-8 py-4 rounded-lg text-lg font-medium hover:bg-purple-500 transition-colors"
            >
              Explore Quote Collections
            </a>
            <p className="text-sm opacity-60 mt-3">
              Instant download. Personal and commercial licences. 30+ beautiful colour variations.
            </p>
          </div>
        </div>
      </section>

      {/* Social Connection */}
      <section className="py-16 bg-[#FAF9F7]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-serif mb-8">Connect and Follow Along</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <a
              href="https://www.instagram.com/softly.becoming.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </div>
              <div className="font-medium mb-1">Instagram</div>
              <div className="text-sm text-gray-600">Daily gentle wisdom</div>
            </a>

            <a
              href="https://www.threads.net/@softly.becoming.studio"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 fill-white" viewBox="0 0 192 192"><path d="M141.537 88.988a66.667 66.667 0 0 0-2.518-1.143c-1.482-27.307-16.403-42.94-41.457-43.1h-.34c-14.986 0-27.449 6.396-35.12 18.036l13.779 9.452c5.73-8.695 14.724-10.548 21.348-10.548h.229c8.249.053 14.474 2.452 18.503 7.129 2.932 3.405 4.893 8.111 5.864 14.05-7.314-1.243-15.224-1.626-23.68-1.14-23.82 1.371-39.134 15.326-38.092 34.702.528 9.818 5.235 18.283 13.258 23.828 6.784 4.688 15.523 7.009 24.605 6.539 12.007-.621 21.402-5.119 27.922-13.391 4.95-6.282 8.109-14.4 9.538-24.59 5.728 3.456 9.999 8.048 12.491 13.665 4.127 9.307 4.369 24.584-3.415 34.556-6.855 8.782-15.085 12.578-27.454 12.67-13.72-.102-24.107-4.518-30.879-13.131-6.321-8.041-9.602-19.336-9.754-33.563.152-14.227 3.433-25.522 9.754-33.563 6.772-8.613 17.159-13.029 30.879-13.131 13.846.107 24.358 4.586 31.239 13.313l13.669-13.342C153.856 36.405 140.053 30.022 122.652 29.877h-.213c-18.584.158-33.124 6.213-43.249 17.988-9.247 10.763-14.063 25.27-14.32 43.133.257 17.863 5.073 32.37 14.32 43.133 10.125 11.775 24.665 17.83 43.249 17.988h.213c16.203-.137 28.82-5.738 37.498-16.643 8.428-10.59 12.669-24.981 12.601-42.764-.036-9.27-2.07-17.604-6.064-24.78-3.463-6.221-8.378-11.383-14.65-15.344zm-46.45 47.058c-10.078.525-20.556-3.947-21.127-14.592-.396-7.393 5.285-15.654 23.613-16.71 2.078-.12 4.11-.177 6.098-.177 6.261 0 12.101.603 17.382 1.76-1.977 22.597-14.452 29.193-25.966 29.72z"/></svg>
              </div>
              <div className="font-medium mb-1">Threads</div>
              <div className="text-sm text-gray-600">Join the conversation</div>
            </a>

            <a
              href="https://bsky.app/profile/softlybecoming.bsky.social"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 fill-white" viewBox="0 0 568 501"><path d="M123.121 33.664C188.241 82.553 258.281 181.68 284 234.873c25.719-53.192 95.759-152.32 160.879-201.21C491.866-1.611 568-28.906 568 57.947c0 17.346-9.945 145.713-15.778 166.555-20.275 72.453-94.155 90.933-159.875 79.748C507.222 323.8 536.444 388.56 473.333 453.32c-119.86 122.992-172.272-30.859-185.702-70.281-2.462-7.227-3.614-10.608-3.631-7.733-.017-2.875-1.169.506-3.631 7.733-13.43 39.422-65.842 193.273-185.702 70.281-63.111-64.76-33.889-129.52 80.986-149.071-65.72 11.185-139.6-7.295-159.875-79.748C10.945 203.659 1 75.291 1 57.946 1-28.906 76.135-1.612 123.121 33.664z"/></svg>
              </div>
              <div className="font-medium mb-1">Bluesky</div>
              <div className="text-sm text-gray-600">Open and honest</div>
            </a>

            <a
              href="https://uk.pinterest.com/softlybecomingstudio/"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.746-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z"/></svg>
              </div>
              <div className="font-medium mb-1">Pinterest</div>
              <div className="text-sm text-gray-600">Curated boards</div>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#3A3A3A] text-[#FAF9F7]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-2xl font-serif mb-4">Softly Becoming</h3>
              <p className="opacity-80 mb-4">
                Supporting women in gentle transformation through daily inspiration and beautiful resources.
              </p>
              <div className="flex gap-4">
                <a href="https://www.instagram.com/softly.becoming.studio/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-600 hover:bg-gray-500 rounded-full flex items-center justify-center transition-colors" aria-label="Instagram">
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a href="https://www.threads.net/@softly.becoming.studio" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-600 hover:bg-gray-500 rounded-full flex items-center justify-center transition-colors" aria-label="Threads">
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 192 192"><path d="M141.537 88.988a66.667 66.667 0 0 0-2.518-1.143c-1.482-27.307-16.403-42.94-41.457-43.1h-.34c-14.986 0-27.449 6.396-35.12 18.036l13.779 9.452c5.73-8.695 14.724-10.548 21.348-10.548h.229c8.249.053 14.474 2.452 18.503 7.129 2.932 3.405 4.893 8.111 5.864 14.05-7.314-1.243-15.224-1.626-23.68-1.14-23.82 1.371-39.134 15.326-38.092 34.702.528 9.818 5.235 18.283 13.258 23.828 6.784 4.688 15.523 7.009 24.605 6.539 12.007-.621 21.402-5.119 27.922-13.391 4.95-6.282 8.109-14.4 9.538-24.59 5.728 3.456 9.999 8.048 12.491 13.665 4.127 9.307 4.369 24.584-3.415 34.556-6.855 8.782-15.085 12.578-27.454 12.67-13.72-.102-24.107-4.518-30.879-13.131-6.321-8.041-9.602-19.336-9.754-33.563.152-14.227 3.433-25.522 9.754-33.563 6.772-8.613 17.159-13.029 30.879-13.131 13.846.107 24.358 4.586 31.239 13.313l13.669-13.342C153.856 36.405 140.053 30.022 122.652 29.877h-.213c-18.584.158-33.124 6.213-43.249 17.988-9.247 10.763-14.063 25.27-14.32 43.133.257 17.863 5.073 32.37 14.32 43.133 10.125 11.775 24.665 17.83 43.249 17.988h.213c16.203-.137 28.82-5.738 37.498-16.643 8.428-10.59 12.669-24.981 12.601-42.764-.036-9.27-2.07-17.604-6.064-24.78-3.463-6.221-8.378-11.383-14.65-15.344zm-46.45 47.058c-10.078.525-20.556-3.947-21.127-14.592-.396-7.393 5.285-15.654 23.613-16.71 2.078-.12 4.11-.177 6.098-.177 6.261 0 12.101.603 17.382 1.76-1.977 22.597-14.452 29.193-25.966 29.72z"/></svg>
                </a>
                <a href="https://bsky.app/profile/softlybecoming.bsky.social" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-600 hover:bg-gray-500 rounded-full flex items-center justify-center transition-colors" aria-label="Bluesky">
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 568 501"><path d="M123.121 33.664C188.241 82.553 258.281 181.68 284 234.873c25.719-53.192 95.759-152.32 160.879-201.21C491.866-1.611 568-28.906 568 57.947c0 17.346-9.945 145.713-15.778 166.555-20.275 72.453-94.155 90.933-159.875 79.748C507.222 323.8 536.444 388.56 473.333 453.32c-119.86 122.992-172.272-30.859-185.702-70.281-2.462-7.227-3.614-10.608-3.631-7.733-.017-2.875-1.169.506-3.631 7.733-13.43 39.422-65.842 193.273-185.702 70.281-63.111-64.76-33.889-129.52 80.986-149.071-65.72 11.185-139.6-7.295-159.875-79.748C10.945 203.659 1 75.291 1 57.946 1-28.906 76.135-1.612 123.121 33.664z"/></svg>
                </a>
                <a href="https://uk.pinterest.com/softlybecomingstudio/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-600 hover:bg-gray-500 rounded-full flex items-center justify-center transition-colors" aria-label="Pinterest">
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.746-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z"/></svg>
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Resources</h4>
              <div className="space-y-2 text-sm">
                <a href="/inbox" className="block opacity-80 hover:opacity-100">Newsletter</a>
                <a href="/shop" className="block opacity-80 hover:opacity-100">Digital Products</a>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <div className="space-y-2 text-sm">
                <a href="/terms" className="block opacity-80 hover:opacity-100">Terms of Service</a>
                <a href="/privacy" className="block opacity-80 hover:opacity-100">Privacy Policy</a>
                <a href="mailto:hello@softlybecoming.uk" className="block opacity-80 hover:opacity-100">Contact</a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-600 mt-8 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center text-sm opacity-60">
              <p>&copy; 2026 Softly Becoming. All rights reserved.</p>
              <div className="flex gap-4 mt-4 md:mt-0">
                <a href="/terms" className="hover:opacity-100 transition-opacity">Terms</a>
                <a href="/privacy" className="hover:opacity-100 transition-opacity">Privacy</a>
                <a href="mailto:hello@softlybecoming.uk" className="hover:opacity-100 transition-opacity">Contact</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
      </main>
    </>
  );
}
