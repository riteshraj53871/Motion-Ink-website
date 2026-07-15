// ==========================================================================
// Motion Ink Creatives — Shared Site Script
// ==========================================================================

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    var touchStartX = 0;
    var touchEndX = 0;

    navToggle.addEventListener('click', function () {
      navLinks.classList.toggle('open');
      var expanded = navLinks.classList.contains('open');
      navToggle.setAttribute('aria-expanded', expanded);
    });

    // close menu when a link is clicked (mobile)
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', false);
      });
    });

    // close menu on swipe right-to-left (closing gesture)
    navLinks.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    navLinks.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      var swipeDistance = touchStartX - touchEndX;
      if (swipeDistance > 50) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', false);
      }
    }, { passive: true });

    // close menu when clicking outside
    document.addEventListener('click', function (e) {
      var isClickOnNav = navLinks.contains(e.target);
      var isClickOnToggle = navToggle.contains(e.target);
      if (!isClickOnNav && !isClickOnToggle && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', false);
      }
    });
  }

  /* ---------- Sticky header shadow on scroll (throttled) ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var lastScrollY = 0;
    window.addEventListener('scroll', function () {
      var currentScrollY = window.scrollY;
      if (Math.abs(currentScrollY - lastScrollY) > 8) {
        header.classList.toggle('scrolled', currentScrollY > 8);
        lastScrollY = currentScrollY;
      }
    }, { passive: true });
  }

  /* ---------- Highlight active nav link ---------- */
  var current = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Animated stat counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var counted = new WeakSet();
    var countIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !counted.has(entry.target)) {
          counted.add(entry.target);
          animateCount(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countIo.observe(el); });
  }
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1200;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    if (!q) return;
    q.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (i) { i.classList.remove('open'); });
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---------- Form handling (front-end only demo) ---------- */
  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var successEl = form.querySelector('.form-success');
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        setTimeout(function () {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          if (successEl) {
            successEl.classList.add('show');
            successEl.setAttribute('aria-live', 'polite');
          }
          form.reset();
        }, 700);
      }
    });
  });

  /* ---------- Language toggle ---------- */
  var langButton = document.querySelector('.lang-toggle');
  function getStoredLanguage() {
    try {
      return localStorage.getItem('siteLang') || 'en';
    } catch (e) {
      return 'en';
    }
  }
  function saveStoredLanguage(lang) {
    try {
      localStorage.setItem('siteLang', lang);
    } catch (e) {
      // Ignore storage failures in private or restricted browsing modes.
    }
  }
  var storedLang = getStoredLanguage();

  if (langButton) {
    langButton.addEventListener('click', function () {
      var nextLang = (document.documentElement.lang === 'hi' || document.body.getAttribute('data-lang') === 'hi') ? 'en' : 'hi';
      setSiteLanguage(nextLang);
    });
  }

  setSiteLanguage(storedLang);

  function setSiteLanguage(lang) {
    var targetLang = lang === 'hi' ? 'hi' : 'en';
    var translations = {
      en: {
        'nav-home': 'Home',
        'nav-services': 'Services',
        'nav-packages': 'Special Packages',
        'nav-about': 'About',
        'nav-contact': 'Contact',
        'get-a-quote': 'Get a Quote',
        'home-hero-eyebrow': 'हमारी मेहनत, आपका विश्वास',
        'home-hero-title': 'Elevating Your Brand to New Heights',
        'home-hero-lead': 'At Motion Ink Creatives, we bridge the gap between traditional advertising and modern global standards — empowering businesses in Muzaffarpur with high-impact creative strategy and effective media planning.',
        'home-services': 'View Our Services',
        'home-contact': 'Connect with Us',
        'about-hero-eyebrow': 'About Motion Ink Creatives',
        'about-hero-title': 'Bridging local advertising with global standards',
        'about-hero-lead': 'Motion Ink Creatives is a unit of Urban Prime Business — a house of complete advertisement and branding, built to give Muzaffarpur\'s businesses and public figures a real competitive edge.',
        'contact-hero-eyebrow': 'Let\'s Talk',
        'contact-hero-title': 'Get Your Custom Quote Today',
        'contact-hero-lead': 'Share a few details about your project and our Muzaffarpur team will respond within one business day.',
        'services-hero-eyebrow': 'What We Do',
        'services-hero-title': 'Comprehensive Services, One Team',
        'services-hero-lead': 'From the first sketch to the final print run, we manage every layer of your brand\'s presence — digital, physical, and everything between.',
        'featured-title': 'Election Branding Packages, 2026',
        'featured-desc': 'Tiered campaign packages for candidates — from Panchayat level to full State campaigns. Posters, social media, video ads, and ground PR, all under one roof.',
        'featured-button': 'Explore Packages',
        'gallery-button': 'View Full Gallery',
        'gallery-title': 'Recent Work',
        'gallery-subtitle': 'A look at real campaigns, real print runs, real results.',
        'packages-hero-eyebrow': 'Exclusive Election 2026 Offer',
        'packages-hero-button': 'Explore Packages',
        'packages-hero-title': 'Election Branding <span class="accent">Packages</span>',
        'packages-hero-subtitle': 'आपका जीत, हमारी ज़िम्मेदारी',
        'packages-gallery-button': 'View Our Success Portfolio',
        'contact-form-submit': 'Send Message',
        'about-contact-button': 'Get in Touch',
        'about-services-button': 'Our Services',
        'package-contact-button': 'Book Consultation',
        'lang-toggle': 'हिंदी',
        // New Services
        'service-av-van-title': 'Audio Visual Mobile Van',
        'service-av-van-desc': 'Fully equipped vehicles for road shows, elections, corporate promotions, awareness campaigns & more.',
        'service-led-title': 'LED Display Options',
        'service-led-desc': '65" 4K TV, 75" 4K TV, 85" 4K TV, and 10\' LED Display setups.',
        'service-video-prod-title': 'Client Feature Video Production',
        'service-video-prod-desc': '(5 to 15 Minutes) including Panchayat profiles, Candidate Profile, Works, Achievements, Future Plans, Statements, VVIP & public bytes, Drone shots and much more.',
        'service-drone-title': 'Drone & Cinematic Shoot',
        'service-drone-desc': 'High quality aerial shots for powerful visual impact.',
        'service-pa-title': 'PA Sound System',
        'service-pa-desc': 'Powerful Sound System with 2 Wireless Microphones.',
        'service-streaming-title': 'Live Streaming',
        'service-streaming-desc': 'Digital camera setup for live streaming on social media platforms.',
        'service-power-title': 'Power & Support',
        'service-power-desc': 'Inverter + Battery / Small Generator with Fuel, Driver & Operator.',
        'service-printing-title': 'Printing & Branding Services',
        'service-printing-desc': 'Leaflets | Posters | Stickers | Flex Banners | Caps | T-Shirt | Symbol Badges | Sky Balloons & Many More...',
        'service-special-title': 'Special Services',
        'service-special-desc': 'Nomination & Winning Ceremony Events Arrangements.'
      },
      hi: {
        'nav-home': 'होम',
        'nav-services': 'सेवाएँ',
        'nav-packages': 'पैकेज',
        'nav-about': 'हमारे बारे में',
        'nav-contact': 'संपर्क',
        'get-a-quote': 'कोट प्राप्त करें',
        'home-hero-eyebrow': 'हमारी मेहनत, आपका विश्वास',
        'home-hero-title': 'आपके ब्रांड को नई ऊँचाइयों तक पहुंचाना',
        'home-hero-lead': 'Motion Ink Creatives पारंपरिक विज्ञापन और आधुनिक वैश्विक मानकों के बीच की दूरी को पाटता है — मुजफ्फरपुर के व्यवसायों को उच्च-प्रभाव रचनात्मक रणनीति और प्रभावी मीडिया योजना के साथ सक्षम बनाता है।',
        'home-services': 'हमारी सेवाएँ देखें',
        'home-contact': 'हमसे जुड़ें',
        'about-hero-eyebrow': 'Motion Ink Creatives के बारे में',
        'about-hero-title': 'स्थानीय विज्ञापन को वैश्विक मानकों से जोड़ना',
        'about-hero-lead': 'Motion Ink Creatives Urban Prime Business की एक इकाई है — पूर्ण विज्ञापन और ब्रांडिंग का एक घर, जो मुजफ्फरपुर के व्यवसायों और सार्वजनिक हस्तियों को असली प्रतिस्पर्धी बढ़त देने के लिए बना है।',
        'contact-hero-eyebrow': 'आइए बात करें',
        'contact-hero-title': 'आज ही अपनी कस्टम कोट प्राप्त करें',
        'contact-hero-lead': 'अपने प्रोजेक्ट के बारे में कुछ विवरण साझा करें और हमारी मुजफ्फरपुर टीम एक कार्य दिवस के भीतर प्रतिक्रिया देगी।',
        'services-hero-eyebrow': 'हम क्या करते हैं',
        'services-hero-title': 'व्यापक सेवाएँ, एक टीम',
        'services-hero-lead': 'पहली रूपरेखा से अंतिम प्रिंट रन तक, हम आपके ब्रांड की उपस्थिति की हर परत को संभालते हैं — डिजिटल, भौतिक, और सब कुछ बीच में।',
        'large-campaign-head': 'आपका अभियान, हमारी प्रतिबद्धता!',
        'featured-title': '2026 के चुनाव ब्रांडिंग पैकेज',
        'featured-desc': 'पंचायत स्तर से राज्य अभियान तक उम्मीदवारों के लिए स्तरित अभियान पैकेज। पोस्टर, सोशल मीडिया, वीडियो विज्ञापन और ग्राउंड पीआर, सब एक ही छत के नीचे।',
        'featured-button': 'पैकेज देखें',
        'gallery-button': 'हमारी सफलता पोर्टफोलियो देखें',
        'gallery-title': 'हाल का काम',
        'gallery-subtitle': 'वास्तविक अभियानों, वास्तविक प्रिंट रन और वास्तविक परिणामों की एक झलक।',
        'packages-hero-button': 'पैकेज देखें',
        'packages-hero-title': 'चुनाव ब्रांडिंग पैकेज',
        'packages-hero-subtitle': 'आपका जीत, हमारी ज़िम्मेदारी',
        'packages-gallery-button': 'हमारी सफलता पोर्टफोलियो देखें',
        'packages-hero-eyebrow': 'एक्सक्लूसिव चुनाव 2026 ऑफर',
        'contact-form-submit': 'संदेश भेजें',
        'about-contact-button': 'हमसे संपर्क करें',
        'about-services-button': 'हमारी सेवाएँ',
        'package-contact-button': 'सलाह बुक करें',
        'lang-toggle': 'EN',
        // New Services (Hindi)
        'service-av-van-title': 'ऑडियो विजुअल मोबाइल वैन',
        'service-av-van-desc': 'रोड शो, चुनाव, कॉर्पोरेट प्रचार, जागरूकता अभियानों और अन्य के लिए पूरी तरह से सुसज्जित वाहन।',
        'service-led-title': 'एलईडी डिस्प्ले विकल्प',
        'service-led-desc': '65" 4K टीवी, 75" 4K टीवी, 85" 4K टीवी और 10\' एलईडी डिस्प्ले सेटअप।',
        'service-video-prod-title': 'क्लाइंट फीचर वीडियो प्रोडक्शन',
        'service-video-prod-desc': '(5 से 15 मिनट) जिसमें पंचायत प्रोफाइल, उम्मीदवार प्रोफाइल, कार्य, उपलब्धियां, भविष्य की योजनाएं, वक्तव्य, वीवीआईपी और सार्वजनिक बाइट्स, ड्रोन शॉट्स और बहुत कुछ शामिल हैं।',
        'service-drone-title': 'ड्रोन और सिनेमैटिक शूट',
        'service-drone-desc': 'शक्तिशाली दृश्य प्रभाव के लिए उच्च गुणवत्ता वाले हवाई शॉट्स।',
        'service-pa-title': 'पीए साउंड सिस्टम',
        'service-pa-desc': '2 वायरलेस माइक्रोफोन के साथ शक्तिशाली साउंड सिस्टम।',
        'service-streaming-title': 'लाइव स्ट्रीमिंग',
        'service-streaming-desc': 'सोशल मीडिया प्लेटफॉर्म पर लाइव स्ट्रीमिंग के लिए डिजिटल कैमरा सेटअप।',
        'service-power-title': 'पावर और सपोर्ट',
        'service-power-desc': 'ईंधन, ड्राइवर और ऑपरेटर के साथ इन्वर्टर + बैटरी / छोटा जनरेटर।',
        'service-printing-title': 'प्रिंटिंग और ब्रांडिंग सेवाएं',
        'service-printing-desc': 'लीफलेट्स | पोस्टर्स | स्टिकर्स | फ्लेक्स बैनर्स | कैप्स | टी-शर्ट | सिंबल बैज | स्काई बलून्स और बहुत कुछ...',
        'service-special-title': 'विशेष सेवाएं',
        'service-special-desc': 'नामांकन और विजय समारोह कार्यक्रमों की व्यवस्था।'
      }
    };

    document.documentElement.lang = targetLang;
    document.body.setAttribute('data-lang', targetLang);
    saveStoredLanguage(targetLang);

    document.querySelectorAll('[data-i18n-key]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-key');
      var translation = translations[targetLang] && translations[targetLang][key];
      if (!translation) return;

      if (el.getAttribute('data-i18n-html') === 'true') {
        el.innerHTML = translation;
      } else {
        el.textContent = translation;
      }
    });

    if (langButton) {
      langButton.textContent = translations[targetLang]['lang-toggle'] || (targetLang === 'hi' ? 'EN' : 'हिंदी');
      langButton.setAttribute('aria-label', targetLang === 'hi' ? 'Switch to English' : 'Switch language');
    }

    document.body.classList.toggle('lang-hi', targetLang === 'hi');
  }

  /* ---------- Theme toggle (Dark Mode) ---------- */
  var themeToggle = document.querySelector('.theme-toggle');
  var storedTheme = localStorage.getItem('siteTheme') || 'light';

  function setTheme(theme) {
    try {
      document.body.setAttribute('data-theme', theme);
      localStorage.setItem('siteTheme', theme);
    } catch (e) {
      document.body.setAttribute('data-theme', theme);
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var currentTheme = document.body.getAttribute('data-theme') || 'light';
      var nextTheme = currentTheme === 'light' ? 'dark' : 'light';
      setTheme(nextTheme);
    });
  }

  // Apply stored theme on page load
  setTheme(storedTheme);
});
