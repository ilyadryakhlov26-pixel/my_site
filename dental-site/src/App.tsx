import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';
import { BeforeAfterSection } from './components/BeforeAfterSection';
import { InstallmentCalculator } from './components/InstallmentCalculator';
import { AboutClinicSection } from './components/AboutClinicSection';
import { DoctorsSection } from './components/DoctorsSection';
import { TreatmentTimeline } from './components/TreatmentTimeline';
import { ReviewsSection } from './components/ReviewsSection';
import { BookingSection, type BookingContextNote } from './components/BookingSection';
import { Footer } from './components/Footer';

export default function App() {
  const [bookingContext, setBookingContext] = useState<BookingContextNote | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [quotaBannerDismissed, setQuotaBannerDismissed] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setMapsQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const scrollToBooking = useCallback((note?: BookingContextNote) => {
    if (note) {
      setBookingContext(note);
    }
    const target = document.getElementById('booking');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 500);
  }, []);

  return (
    <div className="unified-site-canvas relative min-h-screen overflow-x-clip text-graphite">
      {mapsQuotaExceeded && !quotaBannerDismissed && (
        <div className="sticky top-0 z-50 flex items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={() => setQuotaBannerDismissed(true)}
            aria-label="Скрыть уведомление"
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-amber-900 hover:bg-amber-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <Header onBookClick={() => scrollToBooking()} />

      <main className="relative z-10">
        <Hero onBookClick={() => scrollToBooking()} />

        <ServicesSection
          onSelectService={(title) =>
            scrollToBooking({ label: 'Направление', value: title })
          }
          onBookConsultation={() => scrollToBooking()}
        />

        <WhyChooseUsSection />

        <BeforeAfterSection
          onBookSimilar={(title) =>
            scrollToBooking({ label: 'Интересует работа', value: title })
          }
        />

        <InstallmentCalculator
          onApplyCalculation={(summary) =>
            scrollToBooking({ label: 'Расчёт', value: summary })
          }
        />

        <AboutClinicSection />

        <DoctorsSection
          onSelectDoctor={(doctorName) =>
            scrollToBooking({ label: 'Врач', value: doctorName })
          }
        />

        <TreatmentTimeline />

        <ReviewsSection />

        <BookingSection
          contextNote={bookingContext}
          onClearContext={() => setBookingContext(null)}
          nameInputRef={nameInputRef}
        />
      </main>

      <Footer mapsQuotaExceeded={mapsQuotaExceeded} />
    </div>
  );
}
