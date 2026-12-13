/* ==========================================================================
   Sania Sarwar — Executive Portfolio Interactive Engine (script.js)
   Handles: Spotlight Tracking, Reveal Animations, 8-Project Filter System,
            Demo Dossier Modals, Copywriting Sample Modals, & Dispatch
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic Footer Year
  const yearSpan = document.getElementById('yearSpan');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 2. Cursor-Tracking Border Spotlight on Luxury Cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // 3. Scroll Reveal Intersection Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal-item').forEach((el) => {
    revealObserver.observe(el);
  });

  // 4. Category Filter Logic for the 8 Concept Demo Projects
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // Update active button state
      filterButtons.forEach((b) => {
        b.classList.remove('active', 'border-champagne', 'bg-champagne/15', 'text-champagne');
        b.classList.add('border-white/10', 'bg-charcoal', 'text-silver');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('active', 'border-champagne', 'bg-champagne/15', 'text-champagne');
      btn.classList.remove('border-white/10', 'bg-charcoal', 'text-silver');
      btn.setAttribute('aria-selected', 'true');

      // Filter project cards cleanly
      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.classList.remove('is-filtered-out');
          card.style.display = '';
        } else {
          card.classList.add('is-filtered-out');
          card.style.display = 'none';
        }
      });
    });
  });
});

// 5. Full Demo Dossier Data (8 Concept Demo Projects)
const caseStudies = {
  pulsemetrics: {
    badge: 'Python & SaaS Analytics · Concept Demo 01',
    title: 'PulseMetrics AI — Automated Website SEO & Business Data Engine',
    liveUrl: 'https://pulsemetrics-ai.vercel.app/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: e-commerce brands and marketing agencies waste hours manually cleaning messy CSV data and auditing websites for technical SEO and conversion gaps — this demo imagines a tool that does that work automatically.'
      },
      {
        label: 'Solution',
        text: 'Engineered a dual-mode intelligence platform combining a Python Pandas/BeautifulSoup4 audit pipeline with real-time client-side CSV parsing, interactive Chart.js visualizations, and direct-response copy diagnostics.'
      },
      {
        label: 'What This Demo Shows',
        text: 'A working SEO & CSV audit flow: paste a live URL or upload a CSV and get exportable JSON/CSV reports in seconds — the exact kind of data tool I can build for a client’s business.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Python (Pandas & BeautifulSoup4), Chart.js data visualization engine, JavaScript ES6 client-side CSV parser, and direct-response SaaS conversion copywriting.'
      }
    ]
  },
  '2bvision': {
    badge: 'Enterprise B2B & Tech · Concept Demo 02',
    title: '2B Vision Technologies — Global Enterprise B2B Software & LIS Portal',
    liveUrl: 'https://2b-vision-technologies-one.vercel.app/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: a growing software house needs an authoritative global web presence that turns US and international visitors into qualified technical consultations, instead of a dated, static brochure site.'
      },
      {
        label: 'Solution',
        text: 'Architected a Midnight Obsidian & Sovereign Gold B2B portal featuring executive positioning, sample endorsement sections written as demo content, and an interactive Project & Team Scope Configurator with direct WhatsApp enquiry routing.'
      },
      {
        label: 'What This Demo Shows',
        text: 'An interactive solution-scoping experience that asks visitors about budget and timeline before the first call — a pattern any B2B firm can use to pre-qualify enquiries instead of relying on static service pages.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Enterprise UX architecture, B2B conversion copywriting, interactive Project & Team Scope Estimator, semantic HTML5, CSS3, and modular JavaScript.'
      }
    ]
  },
  smartrealestate: {
    badge: 'Luxury Real Estate & FinTech UI · Concept Demo 03',
    title: 'Smart Real Estate Lahore — Luxury Property & Overseas Investment Portal',
    liveUrl: 'https://smart-real-estate-lahore.vercel.app/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: overseas Pakistani investors (UK, USA, UAE) researching DHA Lahore property need currency clarity in PKR/USD/AED and a way to model projected returns before committing.'
      },
      {
        label: 'Solution',
        text: 'Built an architectural limestone-and-bronze luxury property portal featuring a live PKR/USD/AED currency switcher, multi-parameter asset filtering, HD YouTube site walkthrough integration, and an interactive 1–5 year Capital Appreciation & Rental Yield Simulator.'
      },
      {
        label: 'What This Demo Shows',
        text: 'A working multi-currency switcher and an interactive 1–5 year Capital Appreciation & Rental Yield Simulator, with WhatsApp advisory contact built in — the features a real agency website would ship with.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Live PKR/USD/AED multi-currency conversion engine, 1–5 year ROI & Rental Yield Simulator, investor-focused copywriting, and responsive frontend architecture.'
      }
    ]
  },
  dreamsmile: {
    badge: 'Healthcare & Local Conversion · Concept Demo 04',
    title: 'Dream Smile Dental Clinic — Boutique Clinical Wellness & Cosmetic Dentistry',
    liveUrl: 'https://dream-smile-clinic-five.vercel.app/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: dental patients searching on mobile often cannot quickly find clear procedure details or an easy way to book a consultation with the lead clinician.'
      },
      {
        label: 'Solution',
        text: 'Designed a calm Botanical Emerald & Alabaster clinical wellness experience spotlighting the lead clinician, with filterable cosmetic/restorative treatments, a sample patient-reviews section written as demo content, and 2-click WhatsApp slot reservation.'
      },
      {
        label: 'What This Demo Shows',
        text: 'Transparent treatment positioning and instant mobile appointment routing via WhatsApp — showing how a real clinic website removes booking friction for patients.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Patient-first conversion copywriting, mobile-first responsive UI, 2-click WhatsApp slot routing, and local search optimization.'
      }
    ]
  },
  saadia: {
    badge: 'Luxury Bridal & Editorial · Concept Demo 05',
    title: 'Saadia’s Studio & Salon — Haute Couture Bridal Atelier',
    liveUrl: 'https://saadia-studio-salon.vercel.app/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: a Johar Town bridal studio needs a website that reflects bespoke couture artistry rather than a generic salon template.'
      },
      {
        label: 'Solution',
        text: 'Crafted a dark-velvet and rose-champagne editorial experience featuring an asymmetric atelier story, filterable couture service menu, curated bridal lookbook, and a custom bridal date reservation modal.'
      },
      {
        label: 'What This Demo Shows',
        text: 'A luxury editorial layout, a filterable service menu and bridal lookbook, and a custom date reservation modal — the standard of presentation a high-end salon website can be built to.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Editorial luxury UI design, atelier brand storytelling, interactive bridal lookbook filtering, and custom WhatsApp concierge reservation modal.'
      }
    ]
  },
  techvault: {
    badge: 'Product Discovery & Affiliate UX · Concept Demo 06',
    title: 'TechVault AI — Curated AI Tools & Tech Hardware Discovery Platform',
    liveUrl: 'https://saniatech-ui.github.io/techvault-ai/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: creators and remote founders struggle to compare AI software and creator hardware without sifting through cluttered review blogs.'
      },
      {
        label: 'Solution',
        text: 'Built a fast, category-filtered discovery directory with real-time search, scannable benefit-led product breakdowns, and streamlined buyer action flows.'
      },
      {
        label: 'What This Demo Shows',
        text: 'A live, category-filtered product directory with real-time search and benefit-led product breakdowns — my own running project, built and updated by hand.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Real-time JavaScript search and category filtering, benefit-driven product copywriting, responsive card grid, and conversion-focused affiliate UX.'
      }
    ]
  },
  nevermiss: {
    badge: 'AI Automation & Python · Concept Demo 07',
    title: 'Never-Miss System — AI Enquiry Assistant for Clinics & Salons',
    liveUrl: 'https://saniasarwar.vercel.app/never-miss/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: 37% of salon & spa calls go unanswered, and 82% of those misses happen during business hours (Zenoti, 2025) — and patients say so in public reviews: "never answer the phone", "no one called back". Every missed call is a booking that quietly goes to a competitor.'
      },
      {
        label: 'Solution',
        text: 'A system I set up for clinics and salons: when a call or message is missed, the customer instantly gets a WhatsApp/text reply, an AI assistant answers common questions (timings, prices, services) and helps them book, unanswered enquiries get automatic follow-ups, and the owner receives a simple morning report of every enquiry and booking request.'
      },
      {
        label: 'What This Demo Shows',
        text: 'A concept demo page with a full sample booking conversation and a sample morning report — exactly how the system would work for your clinic or salon. Sample data only; not a live client system.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Python automation, WhatsApp messaging flows, AI chat assistant, follow-up sequences, and plain-language daily reporting — set up and written by me, no app for your team to learn.'
      }
    ]
  },
  ayzal: {
    badge: 'AI Chatbot & Booking Assistant · Concept Demo 08',
    title: 'AI Salon Booking & FAQ Chatbot',
    liveUrl: 'https://saniasarwar.vercel.app/ayzal-salon-chatbot/',
    sections: [
      {
        label: 'The Challenge (Concept Brief)',
        text: 'Concept brief: salon staff answer the same questions all day — prices, timings, location — and appointment details get missed when the salon is busy or closed. Customers in Pakistan also ask in Roman Urdu, which most chatbots do not handle.'
      },
      {
        label: 'Solution',
        text: 'A working chatbot demo that replies in the customer\'s own language (Roman Urdu or English), answers services, sample prices, opening hours and location questions instantly from the salon\'s own information, and collects appointment requests step by step — service, date, time, name and phone — asking one question at a time.'
      },
      {
        label: 'What This Demo Shows',
        text: 'Two live versions to try: a full-page demo and a website-widget version with a chat bubble in the corner. Sample salon data only; requests stay pending until staff confirm them — the demo never claims a fake booking or a sent alert.'
      },
      {
        label: 'Architecture & Stack',
        text: 'Self-contained HTML, CSS and JavaScript with a grounded answer engine over the salon\'s service data, Asia/Karachi opening-hours logic, phone validation, and saved requests on the device — ready to connect to a calendar, WhatsApp alerts and an AI model for a real client.'
      }
    ]
  }
};

// 6. Complete Independent Copywriting Samples Data
const writingSamples = {
  dental: {
    badge: 'Conversion Copy Sample · Sample 01',
    title: 'Dental Clinic Landing Page Copy',
    content: `
      <div class="space-y-4">
        <div class="p-4 rounded-xl bg-obsidian border border-white/10 space-y-2">
          <p class="font-mono text-[11px] text-champagne uppercase">Hero Headline &amp; Subheadline</p>
          <h4 class="font-serif text-2xl text-cream">Healthy, Confident Smiles—Without the Stress of Guesswork.</h4>
          <p class="text-xs sm:text-sm text-silver">From gentle routine checkups to precision smile restorations, our dental specialists explain every option clearly before treatment begins—so you stay comfortable, informed, and in control.</p>
        </div>
        <div class="space-y-2 text-xs sm:text-sm">
          <p class="font-mono text-[11px] text-champagne uppercase">Value Pillars</p>
          <p><strong class="text-cream">1. Transparent Treatment Plans:</strong> Clear timelines and honest guidance with zero hidden surprises.</p>
          <p><strong class="text-cream">2. Modern Comfort-First Care:</strong> Gentle techniques designed to put anxious patients and families at ease.</p>
          <p><strong class="text-cream">3. Convenient Scheduling:</strong> Direct WhatsApp appointment booking with fast confirmation from our front desk.</p>
        </div>
        <div class="p-3.5 rounded-xl bg-champagne/10 border border-champagne/30 text-xs text-cream">
          <strong>Call to Action:</strong> Book Your Consultation on WhatsApp Today →
        </div>
      </div>
    `
  },
  salon: {
    badge: 'Conversion Copy Sample · Sample 02',
    title: 'Beauty Salon Website Copy',
    content: `
      <div class="space-y-4">
        <div class="p-4 rounded-xl bg-obsidian border border-white/10 space-y-2">
          <p class="font-mono text-[11px] text-champagne uppercase">Hero Headline &amp; Subheadline</p>
          <h4 class="font-serif text-2xl text-cream">Refined Beauty Tailored to Your Most Unforgettable Moments.</h4>
          <p class="text-xs sm:text-sm text-silver">Whether preparing for your bridal day or restoring your natural glow, our senior stylists pair personalized skin prep with timeless, camera-ready finishes.</p>
        </div>
        <div class="space-y-2 text-xs sm:text-sm">
          <p class="font-mono text-[11px] text-champagne uppercase">Signature Experiences</p>
          <p><strong class="text-cream">Bridal &amp; Event Artistry:</strong> Custom-blended looks crafted to complement your features, outfit, and lighting.</p>
          <p><strong class="text-cream">Targeted Skin &amp; Hair Rituals:</strong> Restorative treatments designed for lasting glow and healthy texture.</p>
          <p><strong class="text-cream">Private Consultations:</strong> One-on-one pre-event trials so you walk into your occasion with complete confidence.</p>
        </div>
        <div class="p-3.5 rounded-xl bg-champagne/10 border border-champagne/30 text-xs text-cream">
          <strong>Call to Action:</strong> Reserve Your Bridal or Salon Appointment →
        </div>
      </div>
    `
  },
  saas: {
    badge: 'Conversion Copy Sample · Sample 03',
    title: 'SaaS Product Landing Page Copy',
    content: `
      <div class="space-y-4">
        <div class="p-4 rounded-xl bg-obsidian border border-white/10 space-y-2">
          <p class="font-mono text-[11px] text-champagne uppercase">Hero Headline &amp; Subheadline</p>
          <h4 class="font-serif text-2xl text-cream">Stop Losing Client Momentum Across Five Disconnected Tools.</h4>
          <p class="text-xs sm:text-sm text-silver">Bring project milestones, client approvals, and daily team priorities into one calm workspace—so deadlines stay visible and nothing slips through the cracks.</p>
        </div>
        <div class="space-y-2 text-xs sm:text-sm">
          <p class="font-mono text-[11px] text-champagne uppercase">Core Product Outcomes</p>
          <p><strong class="text-cream">Instant Project Clarity:</strong> See who owns every deliverable and what ships next in a single glance.</p>
          <p><strong class="text-cream">Frictionless Client Approvals:</strong> Share live progress links without endless email threads.</p>
          <p><strong class="text-cream">5-Minute Setup:</strong> Import your active tasks and invite your team without complex onboarding.</p>
        </div>
        <div class="p-3.5 rounded-xl bg-champagne/10 border border-champagne/30 text-xs text-cream">
          <strong>Call to Action:</strong> Start Your Free Workspace — No Credit Card Required →
        </div>
      </div>
    `
  }
};

// 7. Modal Controls
const modal = document.getElementById('detailModal');
const modalBadge = document.getElementById('modalBadge');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalFooter = document.getElementById('modalFooter');

function openCaseStudyModal(key) {
  const data = caseStudies[key];
  if (!data || !modal) return;

  modalBadge.textContent = data.badge;
  modalTitle.textContent = data.title;

  modalBody.innerHTML = data.sections
    .map(
      (sec) => `
      <div class="p-4 rounded-xl bg-obsidian/80 border border-white/[0.07] space-y-1.5">
        <p class="font-mono text-[11px] text-champagne uppercase tracking-wider">${sec.label}</p>
        <p class="text-xs sm:text-sm text-cream/90 leading-relaxed">${sec.text}</p>
      </div>
    `
    )
    .join('');

  modalFooter.innerHTML = `
    <a href="${data.liveUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-champagne text-obsidian font-semibold text-xs hover:bg-champagneLight transition-all">
      <span>View Live Demo ↗</span>
    </a>
    <button type="button" onclick="closeDetailModal()" class="px-4 py-2.5 rounded-xl border border-white/15 text-xs font-mono text-silver hover:text-cream transition-colors">Close</button>
  `;

  modal.hidden = false;
  modal.removeAttribute('aria-hidden');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function openWritingModal(key) {
  const data = writingSamples[key];
  if (!data || !modal) return;

  modalBadge.textContent = data.badge;
  modalTitle.textContent = data.title;
  modalBody.innerHTML = data.content;

  modalFooter.innerHTML = `
    <span class="text-[11px] font-mono text-silver">Written by Sania Sarwar · Conversion Copy Sample</span>
    <button type="button" onclick="closeDetailModal()" class="px-4 py-2 rounded-xl border border-white/15 text-xs font-mono text-cream hover:border-champagne transition-colors">Close Sample</button>
  `;

  modal.hidden = false;
  modal.removeAttribute('aria-hidden');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeDetailModal() {
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  modal.style.display = 'none';
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeDetailModal();
    }
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal && !modal.hidden) {
    closeDetailModal();
  }
});

// 8. Quick Copy Email Helper
function copyEmailQuick() {
  const email = 'saniadigitalhubs@gmail.com';
  const tag = document.getElementById('copyStatusTag');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email).then(() => {
      if (tag) {
        tag.textContent = 'COPIED';
        setTimeout(() => {
          tag.textContent = 'COPY';
        }, 2200);
      }
    });
  }
}

// 9. Form Dispatch via Email (Mailto) or WhatsApp
function handleInquirySubmit(e) {
  e.preventDefault();
  const name = document.getElementById('senderName').value.trim();
  const scope = document.getElementById('inquiryType').value;
  const brief = document.getElementById('projectBrief').value.trim();

  const subject = encodeURIComponent(`${scope} Inquiry from ${name}`);
  const body = encodeURIComponent(
    `Hello Sania,\n\nName/Company: ${name}\nProject Scope: ${scope}\n\nDetails:\n${brief}\n\nSent via Sania Sarwar Portfolio`
  );
  window.location.href = `mailto:saniadigitalhubs@gmail.com?subject=${subject}&body=${body}`;
}

function dispatchViaWhatsApp() {
  const name = document.getElementById('senderName').value.trim() || 'Prospective Client';
  const scope = document.getElementById('inquiryType').value;
  const brief =
    document.getElementById('projectBrief').value.trim() ||
    'I would like to discuss a website, automation, or copywriting project.';

  const text = encodeURIComponent(
    `Hello Sania,\n\nName/Company: ${name}\nProject Scope: ${scope}\nDetails: ${brief}`
  );
  window.open(`https://wa.me/923280715545?text=${text}`, '_blank', 'noopener,noreferrer');
}