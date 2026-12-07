import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Building2,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  GraduationCap,
  Heart,
  Mail,
  MapPin,
  MessageSquarePlus,
  Mic,
  Phone,
  PlayCircle,
  Search,
  Send,
  Sparkles,
  Star,
  ThumbsUp,
  Users,
} from 'lucide-react';
import {
  addDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { SpeakHub3DCanvas } from '../../components/3d/SpeakHub3DCanvas';
import { StudentJourney3D } from '../../components/3d/StudentJourney3D';
import { Tilt3DCard } from '../../components/3d/Tilt3DCard';
import {
  ACADEMY_INFO,
  OFFICIAL_SPEAKHUB_COURSES,
  type SpeakHubCourseCatalogItem,
} from '../../data/speakHubCatalog';
import {
  GOOGLE_TESTIMONIALS,
  type ReviewCategory,
  type TestimonialItem,
} from '../../data/testimonialsData';
import logo from '../../assets/logo.png';
import classroomPhoto from '../../assets/students/student-1.jpg';
import handsRaisedPhoto from '../../assets/students/student-2.jpg';
import indianStudentsPhoto from '../../assets/students/student-3.jpg';
import readingClassPhoto from '../../assets/students/student-4.jpg';
import smilingStudentPhoto from '../../assets/students/student-5.jpg';
import './LandingPage.css';

const DEMO_SLOTS = ['09:00 AM', '11:00 AM', '04:00 PM', '06:00 PM', 'Sat Activity (10 AM)'];

const REVIEW_CATEGORIES: ReviewCategory[] = [
  'All',
  'Spoken English',
  'Phonics',
  'Abacus',
  'Foundation',
  'Advance & Interview',
  'Online Classes',
  'Website Feedback',
];

const JOURNEY_STEPS = [
  {
    step: 1,
    title: 'Find Your Course',
    desc: 'Choose Foundation, Abacus, Phonics, Junior Spoken, or Advance English for your goal.',
    color: '#2e86de',
  },
  {
    step: 2,
    title: 'Submit Inquiry / Free Demo',
    desc: 'Pick a convenient date and time slot online or at our Warje-Malwadi, Pune center.',
    color: '#57b847',
  },
  {
    step: 3,
    title: 'Attend Free Demo Batch',
    desc: 'Experience interactive speaking sessions, friendly faculty, and Saturday activities.',
    color: '#f5b82e',
  },
  {
    step: 4,
    title: 'Master in English',
    desc: 'Graduate with fluent conversation, clear pronunciation, and lifelong confidence!',
    color: '#e11d48',
  },
];

const LOCAL_FEEDBACK_KEY = 'speakhub_local_testimonials_v1';

const getCourseIcon = (key: SpeakHubCourseCatalogItem['iconKey']) => {
  switch (key) {
    case 'foundation':
      return <BookOpen size={24} />;
    case 'abacus':
      return <Calculator size={24} />;
    case 'phonics':
      return <Mic size={24} />;
    case 'junior':
      return <Sparkles size={24} />;
    case 'advance':
      return <GraduationCap size={24} />;
  }
};

export const LandingPage: React.FC = () => {
  const location = useLocation();

  // Live courses merged with official 5 courses
  const [courses, setCourses] = useState<SpeakHubCourseCatalogItem[]>(OFFICIAL_SPEAKHUB_COURSES);
  const [activeCourseIdx, setActiveCourseIdx] = useState(0);

  // Horizontal Scroll-Driven 4-Step Learning Journey State
  const journeyRef = useRef<HTMLDivElement>(null);
  const [journeyProgress, setJourneyProgress] = useState(0); // 0 to 3
  const [learnerGender, setLearnerGender] = useState<'boy' | 'girl'>('girl');

  // Testimonials & Feedback State
  const [firebaseTestimonials, setFirebaseTestimonials] = useState<TestimonialItem[]>([]);
  const [reviewCategory, setReviewCategory] = useState<ReviewCategory>('All');
  const [reviewSearch, setReviewSearch] = useState('');
  const [visibleReviewsCount, setVisibleReviewsCount] = useState(9);

  // Give Feedback Form State
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [fbName, setFbName] = useState('');
  const [fbCourse, setFbCourse] = useState<Exclude<ReviewCategory, 'All'>>('Spoken English');
  const [fbRole, setFbRole] = useState<'Student' | 'Parent' | 'Working Professional'>('Student');
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbSuccessMsg, setFbSuccessMsg] = useState('');
  const [fbErrorMsg, setFbErrorMsg] = useState('');

  // Demo & Contact Us Form State (Configured with Firebase `inquiries` collection)
  const [inquiryModeTab, setInquiryModeTab] = useState<'demo' | 'contact'>('demo');
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDate());
  const [selectedSlot, setSelectedSlot] = useState<string>(DEMO_SLOTS[0]);
  const [preferredLearningMode, setPreferredLearningMode] = useState<'online' | 'offline'>('offline');
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCourseName, setSelectedCourseName] = useState(
    OFFICIAL_SPEAKHUB_COURSES[0].courseName
  );
  const [notes, setNotes] = useState('');
  const [isSubmittingInquiry, setIsSubmittingInquiry] = useState(false);
  const [inquirySuccessMsg, setInquirySuccessMsg] = useState('');
  const [inquiryErrorMsg, setInquiryErrorMsg] = useState('');

  useEffect(() => {
    if (location.pathname === '/contact') {
      setInquiryModeTab('contact');
      setTimeout(() => {
        document.getElementById('contact-demo')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else if (location.pathname === '/demo') {
      setInquiryModeTab('demo');
      setTimeout(() => {
        document.getElementById('contact-demo')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, [location.pathname]);

  // Scroll listener to smoothly drive horizontal 4-step journey on scroll
  useEffect(() => {
    const handleScroll = () => {
      const el = journeyRef.current;
      if (!el) return;
      if (window.innerWidth <= 960) return;

      const rect = el.getBoundingClientRect();
      const scrollableDistance = el.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 0) return;

      const scrolled = Math.min(Math.max(-rect.top, 0), scrollableDistance);
      const ratio = scrolled / scrollableDistance;
      setJourneyProgress(ratio * 3);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Load live courses from Firestore (merge fees/updates into official 5 courses)
  useEffect(() => {
    const loadCourses = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'courses')));
        if (snap.empty) return;
        const dbCourses = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as any) }))
          .filter((c) => c.status !== 'inactive');

        if (dbCourses.length === 0) return;

        setCourses((prev) =>
          prev.map((official) => {
            const match = dbCourses.find((dc) => {
              const dbName = String(dc.courseName || '').toLowerCase();
              const short = official.shortTitle.toLowerCase();
              return dbName.includes(short) || dbName === official.courseName.toLowerCase();
            });
            if (!match) return official;
            return {
              ...official,
              courseName: match.courseName || official.courseName,
              description: match.description || official.description,
              duration: match.duration || official.duration,
              monthlyFee: match.monthlyFee || official.monthlyFee,
              offlineOneTimeFee: match.offlineOneTimeFee || official.offlineOneTimeFee,
              demoVideoUrl: match.demoVideoUrl || official.demoVideoUrl,
            };
          })
        );
      } catch (err) {
        console.warn('Public courses fetch fallback:', err);
      }
    };
    loadCourses();
  }, []);

  // Load local + Firestore live testimonials
  useEffect(() => {
    let localItems: TestimonialItem[] = [];
    try {
      const saved = localStorage.getItem(LOCAL_FEEDBACK_KEY);
      if (saved) localItems = JSON.parse(saved);
    } catch {}

    const unsub = onSnapshot(
      collection(db, 'testimonials'),
      (snap) => {
        const list: TestimonialItem[] = snap.docs.map((d) => {
          const data = d.data() || {};
          return {
            id: d.id,
            reviewerName: data.reviewerName || 'Speak Hub Learner',
            badge: data.roleLabel || 'Website Feedback',
            timeAgo: 'Just now',
            rating: Number(data.rating) || 5,
            course: data.course || 'Website Feedback',
            roleLabel: data.roleLabel || 'Student',
            comment: data.comment || '',
            source: 'website_feedback',
            createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
          };
        });
        list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setFirebaseTestimonials(list);
      },
      () => {
        if (localItems.length > 0) {
          setFirebaseTestimonials(localItems);
        }
      }
    );

    return () => unsub();
  }, []);

  const allTestimonials = useMemo(() => {
    const combined = [...firebaseTestimonials, ...GOOGLE_TESTIMONIALS];
    return combined.filter((item) => {
      const matchesCat =
        reviewCategory === 'All' ||
        item.course === reviewCategory ||
        (reviewCategory === 'Website Feedback' && item.source === 'website_feedback');
      const q = reviewSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.reviewerName.toLowerCase().includes(q) ||
        item.comment.toLowerCase().includes(q) ||
        (item.translation || '').toLowerCase().includes(q) ||
        item.course.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [firebaseTestimonials, reviewCategory, reviewSearch]);

  const displayedTestimonials = allTestimonials.slice(0, visibleReviewsCount);
  const activeStepIdx = Math.min(3, Math.round(journeyProgress));

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectJourneyStep = (idx: number) => {
    setJourneyProgress(idx);
    const el = journeyRef.current;
    if (el && window.innerWidth > 960) {
      const scrollableDistance = el.offsetHeight - window.innerHeight;
      if (scrollableDistance > 0) {
        const targetY = el.offsetTop + (idx / 3) * scrollableDistance;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }
  };

  const handleBookCourse = (course: SpeakHubCourseCatalogItem) => {
    setSelectedCourseName(course.courseName);
    setInquiryModeTab('demo');
    setPreferredLearningMode(course.mode);
    scrollToSection('contact-demo');
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbErrorMsg('');
    setFbSuccessMsg('');

    if (!fbName.trim() || !fbComment.trim()) {
      setFbErrorMsg('Please enter your name and your feedback message.');
      return;
    }

    setFbSubmitting(true);
    const newItem: TestimonialItem = {
      id: `local-${Date.now()}`,
      reviewerName: fbName.trim(),
      badge: `${fbRole} • Verified Feedback`,
      timeAgo: 'Just now',
      rating: fbRating,
      course: fbCourse,
      roleLabel: fbRole,
      comment: fbComment.trim(),
      source: 'website_feedback',
      createdAtMs: Date.now(),
    };

    try {
      await addDoc(collection(db, 'testimonials'), {
        reviewerName: newItem.reviewerName,
        course: fbCourse,
        roleLabel: fbRole,
        rating: fbRating,
        comment: newItem.comment,
        source: 'website_feedback',
        status: 'published',
        createdAt: serverTimestamp(),
      });
      setFbSuccessMsg('Thank you! Your testimonial has been published live to Speak Hub Academy.');
      setFbName('');
      setFbComment('');
      setFbRating(5);
      setShowFeedbackForm(false);
    } catch (err: any) {
      console.warn('Firestore testimonial write fallback:', err);
      try {
        const existing = JSON.parse(localStorage.getItem(LOCAL_FEEDBACK_KEY) || '[]');
        localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify([newItem, ...existing]));
      } catch {}
      setFirebaseTestimonials((prev) => [newItem, ...prev]);
      setFbSuccessMsg('Thank you! Your testimonial has been recorded and displayed.');
      setFbName('');
      setFbComment('');
      setShowFeedbackForm(false);
    } finally {
      setFbSubmitting(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryErrorMsg('');
    setInquirySuccessMsg('');

    const cleanDigits = phone.replace(/[^0-9]/g, '');
    if (!studentName.trim()) {
      setInquiryErrorMsg('Please enter the student / learner name.');
      return;
    }
    if (cleanDigits.length < 10) {
      setInquiryErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    const phone10 = cleanDigits.slice(-10);
    const now = new Date();
    const formattedDemoDate = `${String(selectedDay).padStart(2, '0')} ${now.toLocaleString('en-US', {
      month: 'short',
    })} ${now.getFullYear()}`;

    const isDemo = inquiryModeTab === 'demo';
    const inquiryTypeLabel = isDemo ? 'Website - Free Demo' : 'Website - Contact Us';
    const sourceCode = isDemo ? 'website_demo' : 'website_contact';

    const combinedNotes = [
      `Type: ${inquiryTypeLabel}`,
      `Mode: ${preferredLearningMode === 'online' ? 'Online Live' : 'Offline (Warje, Pune)'}`,
      isDemo ? `Preferred Slot: ${formattedDemoDate} @ ${selectedSlot}` : '',
      email.trim() ? `Email: ${email.trim()}` : '',
      notes.trim() ? `Message: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' • ');

    setIsSubmittingInquiry(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        studentName: studentName.trim(),
        parentName: parentName.trim(),
        parentOrHusbandName: parentName.trim(),
        phone: phone10,
        mobile: phone10,
        email: email.trim(),
        courseId: '',
        courseName: selectedCourseName,
        preferredMode: preferredLearningMode,
        preferredDate: isDemo ? formattedDemoDate : '',
        preferredTimeSlot: isDemo ? selectedSlot : '',
        notes: combinedNotes,
        inquiryType: inquiryTypeLabel,
        source: sourceCode,
        sourceChannel: 'website',
        status: 'pending',
        submittedAt: now.toISOString(),
        createdAt: serverTimestamp(),
      });

      setInquirySuccessMsg(
        isDemo
          ? `Free Demo booked for ${studentName.trim()} (${selectedCourseName}) on ${formattedDemoDate} at ${selectedSlot}! Our counselor will call ${phone10} shortly.`
          : `Thank you ${studentName.trim()}! Your inquiry has been received. Our team will reach out to ${phone10} shortly.`
      );
      setStudentName('');
      setParentName('');
      setPhone('');
      setEmail('');
      setNotes('');
    } catch (err: any) {
      console.error('Error submitting website inquiry to Firebase:', err);
      setInquiryErrorMsg(
        err?.code === 'permission-denied'
          ? 'Firebase security rules blocked public inquiry write. Please deploy the updated firestore.rules.'
          : 'Could not submit inquiry right now. Please call +91-99709-64742 or try again.'
      );
    } finally {
      setIsSubmittingInquiry(false);
    }
  };

  const today = new Date();
  const monthLabel = today.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="sh-landing-root">
      {/* PERMANENT FIXED NAVIGATION HEADER */}
      <header className="sh-nav">
        <div className="sh-nav-inner">
          <Link to="/" className="sh-brand">
            <img src={logo} alt="Speak Hub Academy Logo" className="sh-brand-logo" />
            <div>
              <div className="sh-brand-title">Speak Hub Academy</div>
              <div className="sh-brand-sub">Offline &amp; Online Spoken English</div>
            </div>
          </Link>

          <nav className="sh-nav-links">
            <button type="button" className="sh-nav-link" onClick={() => scrollToSection('about')}>
              About
            </button>
            <button type="button" className="sh-nav-link" onClick={() => scrollToSection('journey')}>
              Learning Steps
            </button>
            <button type="button" className="sh-nav-link" onClick={() => scrollToSection('courses')}>
              Courses
            </button>
            <button type="button" className="sh-nav-link" onClick={() => scrollToSection('testimonials')}>
              Testimonials
            </button>
            <button type="button" className="sh-nav-link" onClick={() => scrollToSection('contact-demo')}>
              Contact &amp; Demo
            </button>
          </nav>

          <div className="sh-nav-actions">
            <button
              type="button"
              className="sh-btn-green"
              style={{ padding: '9px 20px', fontSize: '0.84rem' }}
              onClick={() => {
                setInquiryModeTab('demo');
                scrollToSection('contact-demo');
              }}
            >
              Book Free Demo
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION WITH FULL-BLEED STUDENT BACKGROUND + FOREGROUND COLLAGE */}
      <section className="sh-hero">
        <div
          className="sh-hero-bg-photo"
          style={{ backgroundImage: `url(${readingClassPhoto})` }}
        />
        <div className="sh-hero-bg-overlay" />
        <SpeakHub3DCanvas activeCourseIndex={activeCourseIdx} />

        <div className="sh-hero-grid">
          <div>
            <div className="sh-hero-badge">
              <Sparkles size={14} />
              <span>Warje-Malwadi, Pune &amp; Live Online Classes</span>
            </div>

            <h1 className="sh-hero-title">
              Overcome Fear. <br />
              Speak English <span className="sh-hero-title-accent">Confidently.</span>
            </h1>

            <p className="sh-hero-subtitle">
              Join <strong>Speak Hub Academy</strong> founded by{' '}
              <strong>{ACADEMY_INFO.founderName}</strong> ({ACADEMY_INFO.founderCredentials}). Master{' '}
              <strong>Foundation, Abacus, Phonics, Junior Spoken &amp; Advance English</strong>{' '}
              through daily speaking practice &amp; joyful Saturday activities.
            </p>

            <div className="sh-hero-cta-row">
              <button
                type="button"
                className="sh-btn-green"
                onClick={() => {
                  setInquiryModeTab('demo');
                  scrollToSection('contact-demo');
                }}
              >
                <Calendar size={17} />
                <span>Book a Free Demo</span>
              </button>

              <button
                type="button"
                className="sh-btn-red"
                onClick={() => scrollToSection('courses')}
              >
                <span>Explore All 5 Courses</span>
                <ChevronRight size={17} />
              </button>

              <a
                href={ACADEMY_INFO.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sh-btn-ghost"
              >
                <PlayCircle size={16} color="#e11d48" />
                <span>Watch YouTube Demos</span>
              </a>
            </div>

            <div className="sh-hero-stats">
              <div className="sh-stat-pill">
                <strong>4.9 ★</strong>
                <span>90+ Google Reviews</span>
              </div>
              <div className="sh-stat-pill">
                <strong>5 Courses</strong>
                <span>Kids to Corporate</span>
              </div>
              <div className="sh-stat-pill">
                <strong>Online + Offline</strong>
                <span>Warje-Malwadi, Pune</span>
              </div>
            </div>
          </div>

          <div className="sh-photo-stage">
            <div className="sh-float-pill-top">
              <Award size={16} color="#e11d48" />
              <span>Personal Attention in Every Batch</span>
            </div>

            <Tilt3DCard maxTilt={9} className="sh-main-student-card">
              <img
                src={handsRaisedPhoto}
                alt="Happy Speak Hub students raising hands in class"
                className="sh-main-student-img"
              />
              <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#0f172a' }}>
                    Joyful Classroom &amp; Live Online Learning
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    Phonics • Abacus • Spoken English • Interviews
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    padding: '5px 12px',
                    borderRadius: '999px',
                    background: '#fff1f2',
                    color: '#be123c',
                  }}
                >
                  Free Trial
                </span>
              </div>
            </Tilt3DCard>

            <div className="sh-float-inset-card">
              <img src={smilingStudentPhoto} alt="Smiling Speak Hub student with study books" />
            </div>

            <div className="sh-float-pill-bottom">
              Every Saturday Fun Games &amp; Debates
            </div>
          </div>
        </div>
      </section>

      {/* HORIZONTAL SCROLL-DRIVEN 4-STEP JOURNEY TO SPEAK HUB ACADEMY */}
      <section id="journey" ref={journeyRef} className="sh-journey-scroll-zone">
        <div className="sh-journey-sticky">
          <div className="sh-container" style={{ width: '100%' }}>
            <div className="sh-journey-header">
              <div>
                <span className="sh-eyebrow">STEP-BY-STEP LEARNING PATH</span>
                <h2 className="sh-section-title" style={{ marginBottom: '4px' }}>
                  Your Journey at Speak Hub Academy
                </h2>
                <p style={{ color: '#475569', fontSize: '0.95rem' }}>
                  Scroll smoothly or click any step to watch your learner walk into Speak Hub Academy and graduate fluent in English.
                </p>
              </div>

              <div className="sh-gender-switch" role="group" aria-label="Choose learner character">
                <button
                  type="button"
                  className={`sh-gender-btn ${learnerGender === 'boy' ? 'active-boy' : ''}`}
                  onClick={() => setLearnerGender('boy')}
                >
                  👦 Boy Learner
                </button>
                <button
                  type="button"
                  className={`sh-gender-btn ${learnerGender === 'girl' ? 'active-girl' : ''}`}
                  onClick={() => setLearnerGender('girl')}
                >
                  👧 Girl Learner
                </button>
              </div>
            </div>

            <div className="sh-journey-stage-box">
              <div className="sh-journey-stage-badge">
                {activeStepIdx === 3
                  ? '🎓 Graduated at Speak Hub Academy — Master in English!'
                  : `Step ${activeStepIdx + 1} of 4: ${JOURNEY_STEPS[activeStepIdx].title}`}
              </div>
              <StudentJourney3D progress={journeyProgress} gender={learnerGender} />
            </div>

            <div className="sh-journey-progress-bar-wrap">
              <div
                className="sh-journey-progress-bar-fill"
                style={{ width: `${Math.max(12, (journeyProgress / 3) * 100)}%` }}
              />
            </div>

            <div className="sh-journey-steps-row">
              {JOURNEY_STEPS.map((item, idx) => {
                const isActive = idx === activeStepIdx;
                const isPassed = idx < activeStepIdx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => handleSelectJourneyStep(idx)}
                    className={`sh-journey-step-card ${isActive ? 'is-active' : ''} ${
                      isPassed ? 'is-passed' : ''
                    }`}
                  >
                    <div
                      className="sh-step-num"
                      style={{ backgroundColor: item.color }}
                    >
                      {item.step}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0f172a', marginBottom: '4px' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.8rem', lineHeight: 1.5, color: '#64748b' }}>
                      {item.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT & FOUNDER QUOTE + CIRCULAR STUDENT SHOWCASE */}
      <section id="about" className="sh-section">
        <div className="sh-container sh-about-grid">
          <div>
            <span className="sh-eyebrow">ABOUT SPEAK HUB ACADEMY</span>
            <h2 className="sh-section-title">Your Kids &amp; Career Are Our Future</h2>
            <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: '12px' }}>
              Whether you are a young child learning to read Phonics, a school student building
              stage courage, a homemaker, or a professional preparing for corporate interviews — our
              step-by-step practical method ensures every learner receives personal attention.
            </p>

            <div className="sh-quote-box">
              <p className="sh-quote-text">{ACADEMY_INFO.founderQuote}</p>
              <div className="sh-founder-meta">
                — {ACADEMY_INFO.founderName} • Founder, Speak Hub Academy ({ACADEMY_INFO.founderCredentials})
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '22px' }}>
              {ACADEMY_INFO.facultyTeam.map((member) => (
                <span
                  key={member}
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '6px 12px',
                    borderRadius: '999px',
                    background: '#f1f5f9',
                    color: '#1e293b',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  {member}
                </span>
              ))}
            </div>

            <button
              type="button"
              className="sh-btn-green"
              onClick={() => scrollToSection('courses')}
            >
              <span>Explore Our 5 Courses</span>
              <ChevronRight size={17} />
            </button>
          </div>

          <div className="sh-circle-showcase">
            <div className="sh-circle-badge sh-circle-badge-top">100% Practical Speaking</div>
            <div className="sh-circle-badge sh-circle-badge-bottom">Saturday Activity Club</div>

            <Tilt3DCard maxTilt={10} className="sh-circle-photo-wrap">
              <img
                src={indianStudentsPhoto}
                alt="Confident Indian school students smiling on campus"
              />
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* SECTION 3: HAPPY STUDENTS PHOTO BANNER + COLOR-BLOCKED COURSES */}
      <section id="courses" className="sh-section sh-courses-section">
        <div className="sh-container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto' }}>
            <span className="sh-eyebrow">OUR 5 SPECIALIZED PROGRAMS</span>
            <h2 className="sh-section-title">
              Courses Designed for Every Age &amp; Goal
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.98rem' }}>
              From kids learning Phonics &amp; Abacus to adults mastering fluent Spoken English &amp;
              corporate interviews.
            </p>
          </div>

          {/* Smiling Students Photo Banner right above Course Cards */}
          <div className="sh-students-strip">
            <Tilt3DCard maxTilt={6} className="sh-strip-photo-card">
              <img src={handsRaisedPhoto} alt="Students raising hands eagerly in class" />
              <div className="sh-strip-caption">Active Classroom Participation</div>
            </Tilt3DCard>
            <Tilt3DCard maxTilt={6} className="sh-strip-photo-card">
              <img src={readingClassPhoto} alt="Young learners reading Phonics stories with teacher" />
              <div className="sh-strip-caption">Phonics &amp; Reading Fluency</div>
            </Tilt3DCard>
            <Tilt3DCard maxTilt={6} className="sh-strip-photo-card">
              <img src={classroomPhoto} alt="Happy students smiling together at classroom desks" />
              <div className="sh-strip-caption">Joyful Saturday Activity Batches</div>
            </Tilt3DCard>
          </div>

          <div className="sh-courses-grid">
            {courses.map((course, idx) => (
              <div
                key={course.slug}
                onMouseEnter={() => setActiveCourseIdx(idx)}
                style={{ display: 'flex' }}
              >
                <Tilt3DCard
                  maxTilt={10}
                  className="sh-course-card"
                  style={{ background: course.cardGradient, width: '100%' }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="sh-course-icon-circle">{getCourseIcon(course.iconKey)}</div>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 800,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          background: 'rgba(255,255,255,0.22)',
                          border: '1px solid rgba(255,255,255,0.35)',
                        }}
                      >
                        {course.ageGroup}
                      </span>
                    </div>

                    <h3 className="sh-course-title">{course.shortTitle}</h3>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        opacity: 0.9,
                        marginBottom: '10px',
                      }}
                    >
                      {course.courseName}
                    </div>
                    <p className="sh-course-desc">{course.tagline}</p>

                    <ul className="sh-course-highlights">
                      {course.highlights.slice(0, 3).map((hl) => (
                        <li key={hl}>
                          <CheckCircle2 size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="sh-course-footer">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      <span>{course.duration}</span>
                      <span>{course.modeLabel}</span>
                    </div>
                    <button
                      type="button"
                      className="sh-course-cta-btn"
                      onClick={() => handleBookCourse(course)}
                    >
                      <span>Book Free Demo</span>
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </Tilt3DCard>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '34px' }}>
            <button
              type="button"
              className="sh-btn-red"
              onClick={() => {
                setInquiryModeTab('demo');
                scrollToSection('contact-demo');
              }}
            >
              <Calendar size={17} />
              <span>Join Free Demo Batch Today</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: TESTIMONIALS ("What Parents & Students Say") + GIVE FEEDBACK */}
      <section id="testimonials" className="sh-section sh-testimonials-section">
        <div className="sh-container">
          <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 24px' }}>
            <span className="sh-eyebrow">TESTIMONIALS</span>
            <h2 className="sh-section-title">What Parents &amp; Students Say</h2>
            <p style={{ color: '#475569', fontSize: '0.96rem', marginBottom: '16px' }}>
              Verified stories from learners and parents across Pune &amp; online batches.{' '}
              <a
                href={ACADEMY_INFO.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#e11d48', fontWeight: 700, textDecoration: 'underline' }}
              >
                Read on Google <ExternalLink size={13} style={{ display: 'inline' }} />
              </a>
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <button
                type="button"
                className="sh-btn-red"
                onClick={() => setShowFeedbackForm((prev) => !prev)}
              >
                <MessageSquarePlus size={17} />
                <span>{showFeedbackForm ? 'Close Feedback Form' : 'Give Your Feedback'}</span>
              </button>
            </div>

            {fbSuccessMsg && (
              <div
                style={{
                  background: '#dcfce7',
                  color: '#166534',
                  border: '1px solid #86efac',
                  padding: '12px 16px',
                  borderRadius: '14px',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  marginBottom: '16px',
                }}
              >
                {fbSuccessMsg}
              </div>
            )}
          </div>

          {showFeedbackForm && (
            <Tilt3DCard
              maxTilt={3}
              style={{
                maxWidth: '720px',
                margin: '0 auto 32px',
                background: '#ffffff',
                borderRadius: '24px',
                padding: '26px',
                border: '2px solid #fecdd3',
                boxShadow: '0 24px 48px rgba(225, 29, 72, 0.12)',
              }}
            >
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>
                Share Your Speak Hub Academy Experience
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '16px' }}>
                Your testimonial helps parents and students choose the right course.
              </p>

              {fbErrorMsg && (
                <div
                  style={{
                    background: '#fee2e2',
                    color: '#b91c1c',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    marginBottom: '14px',
                  }}
                >
                  {fbErrorMsg}
                </div>
              )}

              <form onSubmit={handleFeedbackSubmit} style={{ display: 'grid', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                      Your Name *
                    </label>
                    <input
                      type="text"
                      className="sh-input"
                      placeholder="e.g. Sneha Kulkarni"
                      value={fbName}
                      onChange={(e) => setFbName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                      Course / Program
                    </label>
                    <select
                      className="sh-input"
                      value={fbCourse}
                      onChange={(e) => setFbCourse(e.target.value as Exclude<ReviewCategory, 'All'>)}
                    >
                      <option value="Spoken English">Spoken English</option>
                      <option value="Foundation">Foundation</option>
                      <option value="Abacus">Abacus</option>
                      <option value="Phonics">Phonics</option>
                      <option value="Advance & Interview">Advance &amp; Interview</option>
                      <option value="Online Classes">Online Classes</option>
                      <option value="Website Feedback">General / Junior Spoken</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                      You are a
                    </label>
                    <select
                      className="sh-input"
                      value={fbRole}
                      onChange={(e) => setFbRole(e.target.value as any)}
                    >
                      <option value="Student">Student</option>
                      <option value="Parent">Parent</option>
                      <option value="Working Professional">Working Professional</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                    Star Rating
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFbRating(star)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '10px',
                          background: star <= fbRating ? '#fef3c7' : '#f1f5f9',
                          border: star <= fbRating ? '1px solid #f59e0b' : '1px solid #e2e8f0',
                        }}
                      >
                        <Star
                          size={18}
                          fill={star <= fbRating ? '#f59e0b' : 'none'}
                          color={star <= fbRating ? '#f59e0b' : '#94a3b8'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                    Your Testimonial *
                  </label>
                  <textarea
                    className="sh-input"
                    rows={3}
                    placeholder="Share how Speak Hub Academy helped you or your child..."
                    value={fbComment}
                    onChange={(e) => setFbComment(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    className="sh-btn-ghost"
                    onClick={() => setShowFeedbackForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="sh-btn-green" disabled={fbSubmitting}>
                    <Send size={15} />
                    <span>{fbSubmitting ? 'Submitting...' : 'Submit Testimonial'}</span>
                  </button>
                </div>
              </form>
            </Tilt3DCard>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', alignItems: 'center' }}>
            <div className="sh-filter-pills">
              {REVIEW_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`sh-filter-pill ${reviewCategory === cat ? 'active' : ''}`}
                  onClick={() => {
                    setReviewCategory(cat);
                    setVisibleReviewsCount(9);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ position: 'relative', width: '100%', maxWidth: '420px' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8',
                }}
              />
              <input
                type="text"
                className="sh-input"
                style={{ paddingLeft: '40px', background: '#ffffff' }}
                placeholder="Search testimonials by name, teacher, Phonics, Abacus..."
                value={reviewSearch}
                onChange={(e) => {
                  setReviewSearch(e.target.value);
                  setVisibleReviewsCount(9);
                }}
              />
            </div>
          </div>

          <div className="sh-reviews-grid">
            {displayedTestimonials.map((rev) => (
              <Tilt3DCard key={rev.id} maxTilt={5} className="sh-review-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '50%',
                          background:
                            rev.source === 'website_feedback'
                              ? 'linear-gradient(135deg, #57b847, #2e7d32)'
                              : 'linear-gradient(135deg, #e11d48, #4f46e5)',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                          flexShrink: 0,
                        }}
                      >
                        {rev.reviewerName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}>
                          {rev.reviewerName}
                        </div>
                        <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                          {rev.badge || 'Learner'} • {rev.timeAgo}
                        </div>
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        padding: '4px 8px',
                        borderRadius: '999px',
                        background: rev.source === 'website_feedback' ? '#dcfce7' : '#eff6ff',
                        color: rev.source === 'website_feedback' ? '#166534' : '#1d4ed8',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {rev.course}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '10px' }}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} size={14} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>

                  <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: '#334155' }}>
                    “{rev.comment}”
                  </p>

                  {rev.translation && (
                    <p
                      style={{
                        marginTop: '8px',
                        fontSize: '0.8rem',
                        color: '#64748b',
                        background: '#f8fafc',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        borderLeft: '3px solid #2e86de',
                      }}
                    >
                      <strong>English:</strong> {rev.translation}
                    </p>
                  )}
                </div>

                {rev.ownerReply && (
                  <div
                    style={{
                      fontSize: '0.76rem',
                      color: '#475569',
                      background: '#fff1f2',
                      padding: '8px 10px',
                      borderRadius: '10px',
                    }}
                  >
                    <strong style={{ color: '#be123c' }}>Speak Hub Academy:</strong> {rev.ownerReply}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', color: '#94a3b8' }}>
                  <span>{rev.source === 'website_feedback' ? 'Live Website Testimonial' : 'Verified Parent / Student'}</span>
                  {rev.likes ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#e11d48', fontWeight: 700 }}>
                      <Heart size={12} fill="#e11d48" /> {rev.likes}
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <ThumbsUp size={12} /> Verified
                    </span>
                  )}
                </div>
              </Tilt3DCard>
            ))}
          </div>

          {allTestimonials.length > visibleReviewsCount && (
            <div style={{ textAlign: 'center', marginTop: '28px' }}>
              <button
                type="button"
                className="sh-btn-ghost"
                style={{ padding: '12px 26px', fontSize: '0.9rem' }}
                onClick={() => setVisibleReviewsCount((c) => c + 12)}
              >
                Load More Testimonials ({allTestimonials.length - visibleReviewsCount} more)
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: GREEN FULL-WIDTH BANNER WITH CLASSROOM PHOTO BACKGROUND */}
      <section className="sh-green-banner">
        <div
          className="sh-green-bg-photo"
          style={{ backgroundImage: `url(${classroomPhoto})` }}
        />
        <div className="sh-green-bg-overlay" />
        <div className="sh-container" style={{ maxWidth: '820px', position: 'relative', zIndex: 2 }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.76rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              background: 'rgba(255,255,255,0.2)',
              padding: '6px 14px',
              borderRadius: '999px',
              marginBottom: '14px',
            }}
          >
            ONLINE &amp; OFFLINE BATCHES IN WARJE, PUNE
          </span>
          <h2 style={{ fontSize: 'clamp(1.9rem, 3.4vw, 2.7rem)', fontWeight: 900, marginBottom: '14px' }}>
            Your Kids &amp; Career Are Our Future
          </h2>
          <p style={{ fontSize: '1.02rem', lineHeight: 1.65, opacity: 0.96, marginBottom: '24px' }}>
            From 5-year-old Phonics &amp; Abacus learners to corporate interview aspirants, our
            daily conversation sessions, Saturday activities, and structured notes build fearless
            communicators.
          </p>
          <button
            type="button"
            onClick={() => scrollToSection('contact-demo')}
            style={{
              padding: '13px 28px',
              borderRadius: '999px',
              background: '#f5b82e',
              color: '#0f172a',
              fontWeight: 800,
              fontSize: '0.95rem',
              boxShadow: '0 12px 28px rgba(0,0,0,0.2)',
            }}
          >
            Reserve Your Free Demo Seat →
          </button>
        </div>
      </section>

      {/* SECTION 6: COLORFUL STUDENT MOSAIC GRID + YOUTUBE MASTERCLASSES */}
      <section className="sh-section">
        <div className="sh-container">
          <div className="sh-bento-grid">
            <Tilt3DCard maxTilt={6} className="sh-bento-card sh-bento-yellow">
              <div>
                <Users size={30} style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '10px' }}>
                  Training is Everything
                </h3>
                <p style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>
                  Every Saturday activity games, quizzes, debates, group discussions, and 20-minute
                  live speaking practice make English effortless and joyful.
                </p>
              </div>
              <div style={{ marginTop: '18px', fontWeight: 800, fontSize: '0.84rem' }}>
                Weekly Saturday Activity Club
              </div>
            </Tilt3DCard>

            <Tilt3DCard maxTilt={6} className="sh-bento-card sh-bento-photo-card">
              <img src={classroomPhoto} alt="Happy students smiling in Speak Hub classroom" />
            </Tilt3DCard>

            <Tilt3DCard maxTilt={6} className="sh-bento-card sh-bento-blue">
              <div>
                <BookOpen size={30} style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '10px' }}>
                  Education is the Key to Success
                </h3>
                <p style={{ fontSize: '0.92rem', lineHeight: 1.6, opacity: 0.95 }}>
                  Easy bilingual Marathi + English worksheets so even complete beginners understand
                  grammar &amp; tenses within a week.
                </p>
              </div>
              <div style={{ marginTop: '18px', fontWeight: 800, fontSize: '0.84rem' }}>
                Personal 1-on-1 Guidance
              </div>
            </Tilt3DCard>

            <Tilt3DCard maxTilt={5} className="sh-bento-card sh-bento-red">
              <div>
                <PlayCircle size={30} style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '1.45rem', fontWeight: 900, marginBottom: '10px' }}>
                  Personal Assessment &amp; YouTube Masterclasses
                </h3>
                <p style={{ fontSize: '0.92rem', lineHeight: 1.6, opacity: 0.95, marginBottom: '16px' }}>
                  Regular oral &amp; written exams, pronunciation coaching, and free sample video
                  lessons on <strong>{ACADEMY_INFO.youtubeHandle}</strong>.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                  {ACADEMY_INFO.youtubeVideos.map((vid) => (
                    <a
                      key={vid.id}
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        background: 'rgba(255,255,255,0.16)',
                        border: '1px solid rgba(255,255,255,0.28)',
                        borderRadius: '12px',
                        padding: '10px 12px',
                        color: '#ffffff',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <PlayCircle size={16} style={{ flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {vid.title}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </Tilt3DCard>

            <Tilt3DCard maxTilt={6} className="sh-bento-card sh-bento-photo-card">
              <img src={readingClassPhoto} alt="Students reading English books in class" />
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* SECTION 7: GOLD SIGN UP / BOOK DEMO & CONTACT US (Configured with Firebase) */}
      <section id="contact-demo" className="sh-demo-section">
        <div className="sh-demo-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: '#9f1239',
                  marginBottom: '6px',
                }}
              >
                SIGN UP FOR A CLASS
              </span>
              <h2 style={{ fontSize: '2.1rem', fontWeight: 900, lineHeight: 1.15, marginBottom: '10px' }}>
                Book a Free Demo or Contact Us
              </h2>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: '#1e293b' }}>
                Pick your preferred demo date and slot below. All inquiries go straight to our
                counseling team for quick confirmation!
              </p>
            </div>

            <Tilt3DCard maxTilt={4} className="sh-calendar-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{monthLabel}</strong>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#e11d48' }}>
                  Select Demo Date
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8' }}>
                <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
              </div>

              <div className="sh-calendar-days">
                {calendarDays.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDay(d)}
                    className={`sh-cal-day ${selectedDay === d ? 'selected' : ''}`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 800, marginBottom: '10px', color: '#334155' }}>
                  <Clock size={14} color="#e11d48" />
                  <span>Available Demo Time Slots:</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {DEMO_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`sh-slot-pill ${selectedSlot === slot ? 'selected' : ''}`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </Tilt3DCard>

            <div
              style={{
                background: 'rgba(255,255,255,0.94)',
                borderRadius: '20px',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                boxShadow: '0 14px 30px rgba(15,23,42,0.1)',
              }}
            >
              <img
                src={smilingStudentPhoto}
                alt="Happy Speak Hub Academy student"
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '16px',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
              <div style={{ display: 'grid', gap: '6px' }}>
                <a
                  href={`tel:+${ACADEMY_INFO.phoneRaw}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.92rem', color: '#0f172a' }}
                >
                  <Phone size={15} color="#e11d48" />
                  <span>{ACADEMY_INFO.phone}</span>
                </a>
                <a
                  href={`mailto:${ACADEMY_INFO.email}`}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.86rem', color: '#0f172a' }}
                >
                  <Mail size={15} color="#2e86de" />
                  <span>{ACADEMY_INFO.email}</span>
                </a>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.82rem', color: '#475569' }}>
                  <MapPin size={15} color="#48a942" />
                  <span>{ACADEMY_INFO.location}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="sh-form-card">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                background: '#f1f5f9',
                padding: '6px',
                borderRadius: '14px',
                marginBottom: '20px',
              }}
            >
              <button
                type="button"
                onClick={() => setInquiryModeTab('demo')}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  background: inquiryModeTab === 'demo' ? '#e11d48' : 'transparent',
                  color: inquiryModeTab === 'demo' ? '#ffffff' : '#475569',
                  transition: 'all 0.2s ease',
                }}
              >
                Book Free Demo
              </button>
              <button
                type="button"
                onClick={() => setInquiryModeTab('contact')}
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  background: inquiryModeTab === 'contact' ? '#1e1b4b' : 'transparent',
                  color: inquiryModeTab === 'contact' ? '#ffffff' : '#475569',
                  transition: 'all 0.2s ease',
                }}
              >
                Contact Us / Inquiry
              </button>
            </div>

            {inquirySuccessMsg && (
              <div
                style={{
                  background: '#dcfce7',
                  border: '1px solid #86efac',
                  color: '#166534',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  marginBottom: '16px',
                }}
              >
                {inquirySuccessMsg}
              </div>
            )}

            {inquiryErrorMsg && (
              <div
                style={{
                  background: '#fee2e2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  marginBottom: '16px',
                }}
              >
                {inquiryErrorMsg}
              </div>
            )}

            <form onSubmit={handleInquirySubmit} style={{ display: 'grid', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                    Student / Learner Name *
                  </label>
                  <input
                    type="text"
                    className="sh-input"
                    placeholder="Enter full name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                    Parent / Guardian Name (if child)
                  </label>
                  <input
                    type="text"
                    className="sh-input"
                    placeholder="Optional for adults"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    className="sh-input"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    className="sh-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                  Select Course *
                </label>
                <select
                  className="sh-input"
                  value={selectedCourseName}
                  onChange={(e) => setSelectedCourseName(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c.slug} value={c.courseName}>
                      {c.shortTitle} — {c.courseName} ({c.duration})
                    </option>
                  ))}
                  <option value="General Spoken English & Counseling">
                    Not sure yet — Help me choose!
                  </option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                  Preferred Class Mode
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setPreferredLearningMode('offline')}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '12px',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      background: preferredLearningMode === 'offline' ? '#fffbeb' : '#f8fafc',
                      border:
                        preferredLearningMode === 'offline'
                          ? '2px solid #d97706'
                          : '1px solid #cbd5e1',
                      color: preferredLearningMode === 'offline' ? '#b45309' : '#475569',
                    }}
                  >
                    <Building2 size={15} />
                    <span>Offline (Warje, Pune)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredLearningMode('online')}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '12px',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      background: preferredLearningMode === 'online' ? '#eff6ff' : '#f8fafc',
                      border:
                        preferredLearningMode === 'online'
                          ? '2px solid #2563eb'
                          : '1px solid #cbd5e1',
                      color: preferredLearningMode === 'online' ? '#1d4ed8' : '#475569',
                    }}
                  >
                    <Globe size={15} />
                    <span>Online Live Batch</span>
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>
                  Message / Goals (Optional)
                </label>
                <textarea
                  className="sh-input"
                  rows={3}
                  placeholder={
                    inquiryModeTab === 'demo'
                      ? 'Any specific timing, age of child, or speaking goal?'
                      : 'Write your question about fees, batches, or syllabus...'
                  }
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="sh-btn-red"
                style={{ width: '100%', padding: '14px' }}
                disabled={isSubmittingInquiry}
              >
                <Send size={16} />
                <span>
                  {isSubmittingInquiry
                    ? 'Submitting to Speak Hub...'
                    : inquiryModeTab === 'demo'
                      ? `Confirm Free Demo (${selectedDay} ${today.toLocaleString('en-US', { month: 'short' })} • ${selectedSlot})`
                      : 'Send Contact Message'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* PROPER MULTI-COLUMN ACADEMY FOOTER (NO PUBLIC ADMIN/LOGIN LINKS) */}
      <footer className="sh-footer">
        <div className="sh-footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <img
                src={logo}
                alt="Speak Hub Academy Logo"
                style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#fff', padding: '3px', objectFit: 'contain' }}
              />
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.1rem', color: '#ffffff' }}>
                  {ACADEMY_INFO.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#fbbf24', fontWeight: 700 }}>
                  {ACADEMY_INFO.subtitle}
                </div>
              </div>
            </div>
            <p style={{ fontSize: '0.86rem', lineHeight: 1.65, color: '#94a3b8', marginBottom: '14px' }}>
              Empowering students, kids, and professionals across Pune &amp; online to overcome
              hesitation and speak English with fluency and confidence.
            </p>
            <div style={{ fontSize: '0.82rem', color: '#e2e8f0', fontWeight: 600 }}>
              Founder: {ACADEMY_INFO.founderName}
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                {ACADEMY_INFO.founderCredentials}
              </div>
            </div>
          </div>

          <div>
            <h4 className="sh-footer-heading">Our Courses</h4>
            <div className="sh-footer-list">
              {courses.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  className="sh-footer-link"
                  onClick={() => handleBookCourse(c)}
                >
                  <ChevronRight size={14} color="#e11d48" />
                  <span>{c.courseName}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="sh-footer-heading">Quick Links</h4>
            <div className="sh-footer-list">
              <button type="button" className="sh-footer-link" onClick={() => scrollToSection('about')}>
                About Academy
              </button>
              <button type="button" className="sh-footer-link" onClick={() => scrollToSection('journey')}>
                Learning Steps
              </button>
              <button type="button" className="sh-footer-link" onClick={() => scrollToSection('courses')}>
                All Courses
              </button>
              <button type="button" className="sh-footer-link" onClick={() => scrollToSection('testimonials')}>
                Testimonials
              </button>
              <button type="button" className="sh-footer-link" onClick={() => { setInquiryModeTab('demo'); scrollToSection('contact-demo'); }}>
                Book a Free Demo
              </button>
              <Link to="/privacy" className="sh-footer-link">
                Privacy Policy &amp; Terms
              </Link>
            </div>
          </div>

          <div>
            <h4 className="sh-footer-heading">Contact &amp; Timings</h4>
            <div className="sh-footer-list">
              <a href={`tel:+${ACADEMY_INFO.phoneRaw}`} className="sh-footer-link">
                <Phone size={15} color="#fbbf24" />
                <span>{ACADEMY_INFO.phone}</span>
              </a>
              <a href={`mailto:${ACADEMY_INFO.email}`} className="sh-footer-link">
                <Mail size={15} color="#38bdf8" />
                <span>{ACADEMY_INFO.email}</span>
              </a>
              <div className="sh-footer-link" style={{ cursor: 'default', alignItems: 'flex-start' }}>
                <MapPin size={15} color="#4ade80" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>{ACADEMY_INFO.location}</span>
              </div>
              <div className="sh-footer-link" style={{ cursor: 'default', alignItems: 'flex-start' }}>
                <Clock size={15} color="#f43f5e" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>Mon – Sat: 8:00 AM – 8:00 PM (Saturday Activity Batches)</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px', flexWrap: 'wrap' }}>
                <a
                  href={ACADEMY_INFO.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '6px 12px',
                    borderRadius: '999px',
                    background: 'rgba(225, 29, 72, 0.2)',
                    color: '#fda4af',
                    border: '1px solid rgba(225, 29, 72, 0.4)',
                  }}
                >
                  YouTube Channel
                </a>
                <a
                  href={ACADEMY_INFO.googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '6px 12px',
                    borderRadius: '999px',
                    background: 'rgba(251, 191, 36, 0.16)',
                    color: '#fde68a',
                    border: '1px solid rgba(251, 191, 36, 0.35)',
                  }}
                >
                  Google Reviews (4.9 ★)
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="sh-footer-bottom">
          <span>
            © {new Date().getFullYear()} Speak Hub Academy. All rights reserved.
          </span>
          <span>
            Spoken English • Phonics • Abacus • Junior Spoken • Advance English &amp; Interview Prep
          </span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
