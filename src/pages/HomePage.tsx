import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  ExternalLink,
  Laptop,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { SiflMark } from '../components/SiflLogo';
import { UniversityEmblem } from '../components/UniversityEmblem';
import { useAuth } from '../context/AuthContext';
import {
  DEFAULT_CONFIG,
  DEPARTMENTS_CONFIG,
  EXECUTIVES_LIST,
  PARTNER_INSTITUTIONS,
  SEED_HOSTELS,
  SEED_NEWS_BRIEFINGS,
  SEED_PRODUCTS,
  SEED_SERVICES,
  SIFL_ASSETS,
} from '../data/seedData';
import {
  PRIMARY_CALL_PHONE,
  PRIMARY_WHATSAPP_PHONE,
  WHATSAPP_DIRECT_URL,
  WHATSAPP_GROUP_URL,
} from '../lib/firebase';
import { useRouter } from '../lib/router';
import { fetchLiveEducationNews, fetchPublicCatalog, isSafeHttpUrl } from '../lib/siflService';
import type { HostelItem, NewsBriefingItem, ProductItem, SiflService } from '../types/sifl';

export const HomePage: React.FC = () => {
  const { navigate } = useRouter();
  const { globalConfig, addToCart, profile } = useAuth();
  const [services, setServices] = useState<SiflService[]>(SEED_SERVICES);
  const [products, setProducts] = useState<ProductItem[]>(SEED_PRODUCTS);
  const [hostels, setHostels] = useState<HostelItem[]>(SEED_HOSTELS);
  const [newsBriefings, setNewsBriefings] = useState<NewsBriefingItem[]>(SEED_NEWS_BRIEFINGS);
  const [selectedUni, setSelectedUni] = useState(PARTNER_INSTITUTIONS[0]);

  useEffect(() => {
    Promise.all([fetchPublicCatalog(), fetchLiveEducationNews()]).then(([data, liveFeed]) => {
      setServices(data.services);
      setProducts(data.products);
      setHostels(data.hostels);
      const merged = [...liveFeed, ...data.newsBriefings];
      const seen = new Set<string>();
      setNewsBriefings(
        merged.filter((item) => {
          const key = item.title.trim().toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
      );
    });
  }, []);

  const heroHeadline = globalConfig.heroHeadline || DEFAULT_CONFIG.heroHeadline;
  const heroSubheadline = globalConfig.heroSubheadline || DEFAULT_CONFIG.heroSubheadline;
  const aboutSummary = globalConfig.aboutSummary || DEFAULT_CONFIG.aboutSummary;

  return (
    <div className="sifl-hero-glow min-h-screen text-[#F5F5F7]">
      {/* Announcement Strip (when set) */}
      {(globalConfig.announcement || DEFAULT_CONFIG.announcement) && (
        <div className="border-b border-[#F59E0B]/20 bg-[#18140C] px-4 py-2 text-center text-xs text-amber-200">
          {globalConfig.announcement || DEFAULT_CONFIG.announcement}
        </div>
      )}

      {/* 1. Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#F59E0B]">
              Senators Integrated Firm Limited · ...Assured Success
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight text-white"
              style={{ fontSize: 'clamp(2.2rem, 4vw, 3.5rem)', lineHeight: 1.08, textWrap: 'balance' }}
            >
              {heroHeadline}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300">
              {heroSubheadline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(profile ? '/dashboard' : '/signup')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-3 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Join Free JAMB Tutorial</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href={`tel:${PRIMARY_CALL_PHONE}`}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4 text-[#F59E0B]" />
                <span>Book Appointment</span>
              </a>

              <PWAInstallButton />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
              <span>Calls: {PRIMARY_CALL_PHONE}</span>
              <span aria-hidden="true">·</span>
              <span>WhatsApp: {PRIMARY_WHATSAPP_PHONE}</span>
              <span aria-hidden="true">·</span>
              <a
                href={WHATSAPP_DIRECT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F59E0B] hover:underline"
              >
                WhatsApp Consultation
              </a>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6"
          >
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-white/10 bg-[#16181F]">
              <img
                src={SIFL_ASSETS.heroCampusImg}
                alt="Nigerian university academic senate building and student plaza"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-xs font-medium text-[#F59E0B]">
                  UNILAG · LASU · YABATECH · OOU
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  Practise today. Succeed on exam day.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Key Pillars Strip */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4">
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-white">3 + General</p>
            <p className="mt-1 text-xs text-zinc-400">Art · Commercial · Science + Universal General</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-[#F59E0B]">Free CBT</p>
            <p className="mt-1 text-xs text-zinc-400">Offline PWA Practice + Timed Mocks</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-white">4 Campuses</p>
            <p className="mt-1 text-xs text-zinc-400">UNILAG · LASU · YABATECH · OOU</p>
          </div>
          <div>
            <p className="font-mono-tabular text-2xl font-bold text-white">Verified</p>
            <p className="mt-1 text-xs text-zinc-400">Hostels, Laptops & Admission Docs</p>
          </div>
        </div>
      </section>

      {/* 2. Admission Guidance Explorer (UNILAG, LASU, YABATECH, OOU) */}
      <section className="border-t border-white/10 bg-[#121319] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#F59E0B]">Admission Consultancy</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Target Institutions & Cut-Off Strategy
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/mock')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#F59E0B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Test Yourself in JAMB CBT</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {PARTNER_INSTITUTIONS.map((uni) => {
                const active = selectedUni.code === uni.code;
                return (
                  <button
                    key={uni.code}
                    type="button"
                    onClick={() => setSelectedUni(uni)}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#F59E0B]/60 bg-[#191712]'
                        : 'border-white/10 bg-[#16181F] hover:border-white/20'
                    }`}
                  >
                    <UniversityEmblem code={uni.code} accent={uni.accent} />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-white">{uni.fullName}</p>
                      <p className="text-xs text-zinc-400">{uni.location}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#16181F] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <UniversityEmblem code={selectedUni.code} accent={selectedUni.accent} />
                  <div>
                    <p className="text-xs text-zinc-400">{selectedUni.location}</p>
                    <h3 className="font-display text-xl font-bold text-white">{selectedUni.fullName}</h3>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-white/10 pt-6">
                  <div>
                    <p className="text-xs text-zinc-400">Eligibility Baseline</p>
                    <p className="mt-1 font-mono-tabular text-base font-semibold text-[#F59E0B]">
                      {selectedUni.utmeBenchmark}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">Aggregate Formula</p>
                    <p className="mt-1 text-sm font-medium text-white">{selectedUni.formula}</p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-xs text-zinc-400">Flagship Faculties Guided by SIFL</p>
                  <p className="mt-1 text-sm text-zinc-200">{selectedUni.highlights}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                <a
                  href={`${WHATSAPP_DIRECT_URL}?text=${encodeURIComponent(
                    `Hello SIFL Desk, I need admission guidance for ${selectedUni.fullName}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Consult on {selectedUni.code}</span>
                </a>
                <a
                  href={`tel:${PRIMARY_CALL_PHONE}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-white/5"
                >
                  <Phone className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Call {PRIMARY_CALL_PHONE}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. About & 8 Core SIFL Services */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-xs font-medium text-[#F59E0B]">What SIFL Does</p>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Eight Integrated Pillars for Student Success
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400">{aboutSummary}</p>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#16181F]">
              <img
                src={SIFL_ASSETS.cbtCenterImg}
                alt="SIFL JAMB CBT tutorial and mock examination lab"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-4">
                <p className="text-xs font-medium text-white">On-Campus & Virtual Tutorials</p>
                <p className="mt-1 text-xs text-zinc-400">
                  4 active academic departments · Real-time mock ranking & official certificates.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="rounded-xl border border-white/10 bg-[#16181F] p-5 hover:border-[#F59E0B]/40 transition-colors"
              >
                <p className="text-xs font-medium text-[#F59E0B]">{srv.category}</p>
                <h3 className="mt-1.5 font-display text-base font-semibold text-white">{srv.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{srv.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Academic Departments */}
      <section className="border-t border-white/10 bg-[#121319] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#F59E0B]">Tutorial Faculties</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Departmental Coaching & Access Codes
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS_CONFIG.map((dept) => (
              <div
                key={dept.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-5"
              >
                <div>
                  <p className="font-mono-tabular text-xs font-semibold text-[#F59E0B]">
                    CODE PREFIX · SIFL-{dept.code}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">{dept.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{dept.summary}</p>
                  <p className="mt-4 text-xs text-zinc-300">
                    <span className="text-zinc-500">Subjects: </span>
                    {dept.subjects.join(' · ')}
                  </p>
                </div>
                <div className="mt-5 border-t border-white/10 pt-3">
                  <p className="text-[11px] text-zinc-400">Lead: {dept.leadExecutive}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Gadgets & Hostel Store Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">Campus Store & Accommodation</p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Affordable Student Laptops, Phones & Verified Hostels
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/store')}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#F59E0B]" />
            <span>Browse Full Store & Hostels</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 2).map((prod) => (
            <div
              key={prod.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#16181F]"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#101116]">
                  <img
                    src={prod.imageUrl || SIFL_ASSETS.gadgetsImg}
                    alt={prod.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs text-zinc-400">
                    {prod.category} · {prod.inStock ? 'In Stock' : 'Out of Stock'}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-white">{prod.name}</h3>
                  <p className="mt-1.5 text-xs text-zinc-400">{prod.specs}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 px-5 py-3.5">
                <span className="font-mono-tabular text-base font-bold text-[#F59E0B]">
                  ₦{prod.priceNaira.toLocaleString('en-NG')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: prod.id,
                      kind: 'gadget',
                      name: prod.name,
                      subtitle: prod.specs,
                      priceNaira: prod.priceNaira,
                      imageUrl: prod.imageUrl,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3 py-2 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
                >
                  <Laptop className="h-3.5 w-3.5" />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}

          {hostels.slice(0, 1).map((hos) => (
            <div
              key={hos.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#16181F]"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#101116]">
                  <img
                    src={hos.imageUrl || SIFL_ASSETS.hostelImg}
                    alt={hos.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#F59E0B]">
                    {hos.campus} · {hos.roomType}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-white">{hos.name}</h3>
                  <p className="mt-1.5 text-xs text-zinc-400">{hos.amenities}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 px-5 py-3.5">
                <span className="font-mono-tabular text-base font-bold text-[#F59E0B]">
                  ₦{hos.pricePerYearNaira.toLocaleString('en-NG')}/yr
                </span>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: hos.id,
                      kind: 'hostel',
                      name: hos.name,
                      subtitle: `${hos.campus} · ${hos.roomType}`,
                      priceNaira: hos.pricePerYearNaira,
                      imageUrl: hos.imageUrl,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3 py-2 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Book Hostel
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Education Briefings & Official News Hub */}
      <section className="border-t border-white/10 bg-[#121319] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F59E0B]">Education News &amp; Briefings</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                JAMB Meetings, Institution News, WAEC Syllabus &amp; Federal Education Bulletins
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                Live official briefings curated by SIFL Administration covering upcoming JAMB meetings, UNILAG/LASU/YABATECH/OOU screening dates, WAEC syllabus revisions, and Federal Government education policy news.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/library')}
                className="inline-flex items-center gap-2 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-2.5 text-xs font-semibold text-[#F59E0B] hover:bg-[#F59E0B]/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                <span>SIFL Library &amp; Free E-Books</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/news-hub')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Full News Hub</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {newsBriefings.slice(0, 4).map((item, idx) => {
              const catLabel =
                item.category === 'jamb_meeting'
                  ? 'JAMB Meeting'
                  : item.category === 'institution_news'
                    ? 'Institution News'
                    : item.category === 'waec_syllabus'
                      ? 'WAEC Syllabus'
                      : 'Federal Education News';
              const safeUrl = isSafeHttpUrl(item.sourceUrl);
              const inner = (
                <>
                  <div>
                    <p className="text-xs font-medium text-[#F59E0B]">
                      {catLabel} {item.eventDate ? `· ${item.eventDate}` : ''}
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-[#F59E0B] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.summary}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-zinc-400">
                    <span>{item.institution || 'SIFL Admissions Desk'}</span>
                    {safeUrl && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#F59E0B]">
                        Read <ExternalLink className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                </>
              );

              if (safeUrl) {
                return (
                  <a
                    key={`${item.id}_${idx}`}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-5 hover:border-[#F59E0B]/50 transition-colors"
                  >
                    {inner}
                  </a>
                );
              }

              return (
                <div
                  key={`${item.id}_${idx}`}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-5"
                >
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Executives & Leadership */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#F59E0B]">Senate Board</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Departmental Executives &amp; SIFL Administration
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Reach any executive directly by phone or WhatsApp for mentorship, academic counselling, UNILAG housing/gadgets, or graphics &amp; educational reforms. JAMB/Post-UTME &amp; university info line: Calls{' '}
            <a href={`tel:${PRIMARY_CALL_PHONE}`} className="text-white underline">
              {PRIMARY_CALL_PHONE}
            </a>{' '}
            · WhatsApp{' '}
            <a href={WHATSAPP_DIRECT_URL} target="_blank" rel="noopener noreferrer" className="text-[#F59E0B] underline">
              {PRIMARY_WHATSAPP_PHONE}
            </a>
            .
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXECUTIVES_LIST.map((exec) => (
            <div
              key={exec.name}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-5"
            >
              <div>
                <p className="text-xs text-[#F59E0B]">{exec.department}</p>
                <h3 className="mt-1.5 font-display text-base font-semibold text-white">{exec.name}</h3>
                <p className="mt-1 text-xs font-medium text-zinc-300">{exec.role}</p>
                <p className="mt-1 text-xs text-zinc-400">{exec.qualification}</p>
                <p className="mt-2.5 text-[11px] leading-relaxed text-zinc-400">{exec.specialty}</p>
              </div>

              <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
                <p className="font-mono-tabular text-xs text-zinc-300">
                  {exec.secondaryPhone
                    ? `Calls: ${exec.phone} · WA: ${exec.secondaryPhone}`
                    : exec.phone}
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${exec.phone}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#0E0F13] py-2 text-xs font-medium text-white hover:border-[#F59E0B]/50"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Call
                  </a>
                  <a
                    href={`https://wa.me/${exec.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#16A34A]/20 border border-[#16A34A]/40 py-2 text-xs font-medium text-emerald-300 hover:bg-[#16A34A]/30"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Testimonials & Admission Insights */}
      <section className="border-t border-white/10 bg-[#121319] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#F59E0B]">Scholar Outcomes</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">Verified Student Stories</h2>
              <div className="mt-6 space-y-4">
                {[
                  {
                    name: 'Oluwafemi Adeyemi',
                    detail: '294 UTME · Admitted to UNILAG Mechanical Engineering',
                    quote:
                      'SIFL Science mocks exposed my timing gaps in Physics calculations. Weekly drills pushed my practice score from 228 to 294.',
                  },
                  {
                    name: 'Kafilat Bello',
                    detail: '271 UTME · Admitted to LASU Mass Communication',
                    quote:
                      'From O’Level upload to LASU screening points verification and getting my Akoka/Ojo hostel, Emkay’s team handled every clearance step.',
                  },
                ].map((t) => (
                  <div key={t.name} className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                    <p className="text-sm leading-relaxed text-zinc-200">“{t.quote}”</p>
                    <p className="mt-3 text-xs font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-zinc-400">{t.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#F59E0B]">Admission Briefings</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">Latest Guides & Checklists</h2>
              <div className="mt-6 space-y-4">
                {[
                  {
                    title: 'JAMB CAPS & O’Level Upload Checklist Before Screening',
                    meta: 'Admissions Desk · 4 min guide',
                    summary: 'Why unverified WAEC/NECO uploads block UNILAG and LASU offers even after crossing 250+ UTME.',
                  },
                  {
                    title: 'Choosing Between Science & Commercial Electives for Economics',
                    meta: 'Commercial & Arts Senate · 3 min guide',
                    summary: 'Exact UTME subject combinations accepted by UNILAG, OOU, and YABATECH without course changes.',
                  },
                ].map((post) => (
                  <div key={post.title} className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                    <p className="text-xs text-zinc-400">{post.meta}</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">{post.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-400">{post.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Contact & Footer CTA */}
      <footer className="border-t border-white/10 bg-[#0B0C10] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[#F59E0B]/25 bg-[#161512] p-8 sm:p-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#F59E0B]">2026/2027 Cohort Open</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Ready to start your free JAMB tutorial & admission plan?
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                Create your free account, connect with our tutors, or book an admission consultation directly — Calls: {PRIMARY_CALL_PHONE} · WhatsApp: {PRIMARY_WHATSAPP_PHONE}.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-3 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                <span>Join Free JAMB Tutorial</span>
              </button>
              <a
                href={WHATSAPP_DIRECT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4 text-[#F59E0B]" />
                <span>Book Appointment</span>
              </a>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4 text-xs text-zinc-400">
            <div>
              <div className="flex items-center gap-2 text-white font-display font-bold text-base">
                <SiflMark className="h-5 w-auto" />
                <span>SENATORS INTEGRATED FIRM LIMITED</span>
              </div>
              <p className="mt-2 italic text-[#F59E0B]">...Assured Success</p>
              <p className="mt-2">Lagos & Ogun State Academic, Tech & Campus Housing Hub.</p>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-white">Portal Access</p>
              <button type="button" onClick={() => navigate('/practice')} className="block hover:text-white cursor-pointer">
                Free CBT Practice (Offline Ready)
              </button>
              <button type="button" onClick={() => navigate('/mock')} className="block hover:text-white cursor-pointer">
                JAMB CBT Full Mock Exam
              </button>
              <button type="button" onClick={() => navigate('/putme')} className="block hover:text-white cursor-pointer">
                Post-UTME Screening Portal
              </button>
              <button type="button" onClick={() => navigate('/parent-check')} className="block hover:text-white cursor-pointer">
                Parent Progress Check
              </button>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-white">Library, Store &amp; Briefings</p>
              <button type="button" onClick={() => navigate('/library')} className="block hover:text-white cursor-pointer">
                SIFL Digital Library
              </button>
              <a
                href="https://openlibrary.org/subjects/textbooks"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#F59E0B] hover:underline"
              >
                Public Media Free E-Books (Open Library)
              </a>
              <button type="button" onClick={() => navigate('/store')} className="block hover:text-white cursor-pointer">
                Laptops &amp; Campus Hostels
              </button>
              <button type="button" onClick={() => navigate('/news-hub')} className="block hover:text-white cursor-pointer">
                JAMB &amp; Education News Hub
              </button>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-white">Direct Contacts</p>
              <p>Calls: <a href={`tel:${PRIMARY_CALL_PHONE}`} className="text-white hover:underline">{PRIMARY_CALL_PHONE}</a></p>
              <p>WhatsApp: <a href={WHATSAPP_DIRECT_URL} target="_blank" rel="noopener noreferrer" className="text-[#F59E0B] hover:underline">{PRIMARY_WHATSAPP_PHONE}</a></p>
              <p>Email: kingsleydeesilver@gmail.com</p>
              <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#F59E0B] hover:underline">
                <Users className="h-3.5 w-3.5" /> Join WhatsApp Group
              </a>
              <p className="pt-1 flex items-center gap-1 text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5" /> Paystack Status: NILL / DORMANT
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
