document.addEventListener("DOMContentLoaded", () => {
  // 1. Sidebar Mobile Toggle
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const openSidebarBtn = document.getElementById("openSidebar");
  const closeSidebarBtn = document.getElementById("closeSidebar");
  const navLinks = document.querySelectorAll(".nav-link");

  function toggleSidebar(open) {
    sidebar.classList.toggle("open", open);
    sidebarOverlay.classList.toggle("active", open);
  }

  openSidebarBtn?.addEventListener("click", () => toggleSidebar(true));
  closeSidebarBtn?.addEventListener("click", () => toggleSidebar(false));
  sidebarOverlay?.addEventListener("click", () => toggleSidebar(false));

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
      if (window.innerWidth <= 992) toggleSidebar(false);
    });
  });

  // 2. Dark Mode Switcher
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const savedTheme = localStorage.getItem("ws-theme") || "light";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("ws-theme", theme);
    if (theme === "dark") {
      themeIcon.className = "fa-solid fa-sun";
    } else {
      themeIcon.className = "fa-solid fa-moon";
    }
  }

  applyTheme(savedTheme);

  themeToggle?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
    updateLanguage(currentLang);
  });

  // 3. Copy to Clipboard with Toast Feedback
  const copyToast = document.getElementById("copyToast");
  const toastMessage = document.getElementById("toastMessage");
  let toastTimeout;

  function showToast(msg) {
    toastMessage.textContent = msg;
    copyToast.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      copyToast.classList.remove("show");
    }, 2800);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const textToCopy = btn.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(textToCopy);
        const copiedLabel = translations[currentLang].copiedToast;
        showToast(`${copiedLabel} : ${textToCopy}`);
      } catch {
        showToast(textToCopy);
      }
    });
  });

  // 4. Payment Tabs (MonCash, NatCash, Zelle)
  const payTabs = document.querySelectorAll(".pay-tab");
  const payPanels = document.querySelectorAll(".pay-panel");

  payTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      payTabs.forEach((t) => t.classList.remove("active"));
      payPanels.forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      const target = document.getElementById(tab.getAttribute("data-target"));
      if (target) target.classList.add("active");
    });
  });

  // 5. Format Selection & Donation Redirect
  const whatsappOrderLink = document.getElementById("whatsappOrderLink");
  const emailOrderLink = document.getElementById("emailOrderLink");

  function updateOrderLinks(selectionDescription) {
    const waText = encodeURIComponent(
      `Bonjour Waulney Saintilien, je vous envoie la photo/capture d'écran de mon paiement pour confirmer ma commande : ${selectionDescription}.`
    );
    const mailSubj = encodeURIComponent(`Confirmation - ${selectionDescription}`);
    const mailBody = encodeURIComponent(
      `Bonjour Waulney Saintilien,\n\nVeuillez trouver ci-joint la photo ou capture d'écran de mon paiement.\nDescription du choix : ${selectionDescription}\n\nCordialement.`
    );

    whatsappOrderLink.href = `https://wa.me/50934137165?text=${waText}`;
    emailOrderLink.href = `mailto:waulneysaintilien@gmail.com?subject=${mailSubj}&body=${mailBody}`;
  }

  document.querySelectorAll(".select-format-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const format = btn.getAttribute("data-format");
      updateOrderLinks(format);
      document.getElementById("paiement-comptes").scrollIntoView({ behavior: "smooth" });
      showToast(`${translations[currentLang].selectedToast} : ${format}`);
    });
  });

  // Donations Chips & Custom Input
  const donateChips = document.querySelectorAll(".donate-chip");
  const customDonationInput = document.getElementById("customDonationInput");
  const donateProceedBtn = document.getElementById("donateProceedBtn");
  let selectedDonation = "10";

  donateChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      donateChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      selectedDonation = chip.getAttribute("data-amount");
      customDonationInput.value = "";
    });
  });

  customDonationInput?.addEventListener("input", () => {
    donateChips.forEach((c) => c.classList.remove("active"));
    if (customDonationInput.value && Number(customDonationInput.value) >= 10) {
      selectedDonation = customDonationInput.value;
    }
  });

  donateProceedBtn?.addEventListener("click", () => {
    const amount = customDonationInput.value && Number(customDonationInput.value) >= 10
      ? customDonationInput.value
      : selectedDonation;
    updateOrderLinks(`Don de $${amount} USD pour les projets musicaux en Haïti`);
    showToast(`Don de $${amount} USD — MonCash, NatCash & Zelle`);
  });

  // 6. Interactive PDF Preview Modal (First & Last Pages)
  const pdfModal = document.getElementById("pdfModal");
  const pdfViewerSheet = document.getElementById("pdfViewerSheet");
  const pdfPageIndicator = document.getElementById("pdfPageIndicator");
  const prevPdfPageBtn = document.getElementById("prevPdfPage");
  const nextPdfPageBtn = document.getElementById("nextPdfPage");
  let currentPdfPage = 0;

  const pdfPagesContent = [
    {
      badge: "Page 1 — Première page (Couverture officielle)",
      title: "Guide d’apprentissage du piano",
      subtitle: "Pour les niveaux : Débutant et Intermédiaire • Format 8.5 × 11 pouces",
      body: `
        <p style="margin:1rem 0;"><strong>Auteur :</strong> Waulney Saintilien</p>
        <p><strong>Historique de l’édition :</strong></p>
        <ul style="margin:0.5rem 0 1rem 1.4rem;">
          <li>Première apparition : 2018</li>
          <li>Publication officielle : Septembre 2024</li>
          <li>Version revue et corrigée : <strong>Décembre 2026</strong></li>
        </ul>
        <p style="background:#ebf0f8;padding:0.9rem;border-left:4px solid #0c234d;border-radius:6px;">
          Accompagnement audio disponible sur <strong>Clé USB sur commande</strong> et édition imprimée en dur sur commande.
        </p>
      `
    },
    {
      badge: "Page 2 — Introduction & Structure pédagogique",
      title: "Bienvenue dans votre parcours pianistique",
      subtitle: "Extrait des premières pages",
      body: `
        <p style="margin:1rem 0;">Ce guide a été conçu pour offrir aux musiciens un outil d’apprentissage structuré, accessible et progressif.</p>
        <p><strong>Aperçu des chapitres initiaux :</strong></p>
        <ol style="margin:0.5rem 0 1rem 1.4rem;">
          <li>Posture au clavier, position des mains et doigtés fondamentaux</li>
          <li>Lecture du solfège en clé de Sol et clé de Fa</li>
          <li>Gammes majeures, mineures et construction des accords</li>
          <li>Indépendance des deux mains et exercices rythmiques progressifs</li>
        </ol>
      `
    },
    {
      badge: "Avant-dernière page — Application & Répertoire",
      title: "Pièces musicales et conseils de pratique",
      subtitle: "Extrait des dernières pages",
      body: `
        <p style="margin:1rem 0;">Dans la dernière section de l’ouvrage, vous mettez en pratique l’ensemble des notions acquises à travers des pièces musicales complètes.</p>
        <p><strong>Conseils de l’auteur pour réussir :</strong></p>
        <ul style="margin:0.5rem 0 1rem 1.4rem;">
          <li>Pratiquez lentement avec régularité avant d’augmenter le tempo.</li>
          <li>Utilisez les pistes audio de la Clé USB pour vérifier votre justesse rythmique.</li>
          <li>Appliquez cette méthode transversale pour explorer d’autres instruments.</li>
        </ul>
      `
    },
    {
      badge: "Dernière page — Droits d’auteur & Contact",
      title: "Mentions légales et Copyright",
      subtitle: "Tous droits réservés dans tous les pays",
      body: `
        <p style="margin:1rem 0;">© 2018 – 2026 <strong>Waulney Saintilien</strong>. Tous les droits de copyright afférents à cette œuvre sont entièrement réservés dans tous les pays.</p>
        <p style="margin-bottom:1rem;">Toute reproduction, distribution ou utilisation non autorisée de ce livre est strictement interdite et sera poursuivie conformément aux lois en vigueur.</p>
        <p style="background:#ebf0f8;padding:0.9rem;border-radius:6px;">
          <strong>Contact officiel :</strong><br/>
          WhatsApp : +509 34 13 7165<br/>
          Email : waulneysaintilien@gmail.com
        </p>
      `
    }
  ];

  function renderPdfPage(index) {
    currentPdfPage = index;
    const page = pdfPagesContent[index];
    pdfViewerSheet.innerHTML = `
      <span style="display:inline-block;font-size:0.78rem;font-weight:700;color:#1a56db;text-transform:uppercase;margin-bottom:0.4rem;">${page.badge}</span>
      <h2 style="color:#0c234d;margin-bottom:0.3rem;">${page.title}</h2>
      <p style="color:#475569;font-size:0.9rem;border-bottom:1px solid #e2e8f0;padding-bottom:0.8rem;">${page.subtitle}</p>
      <div style="margin-top:1rem;font-size:0.95rem;line-height:1.7;">${page.body}</div>
    `;
    pdfPageIndicator.textContent = `${index + 1} / ${pdfPagesContent.length}`;
    prevPdfPageBtn.disabled = index === 0;
    nextPdfPageBtn.disabled = index === pdfPagesContent.length - 1;
  }

  function openPdfModal(startIndex = 0) {
    renderPdfPage(startIndex);
    pdfModal.classList.add("open");
    pdfModal.setAttribute("aria-hidden", "false");
  }

  function closePdfModal() {
    pdfModal.classList.remove("open");
    pdfModal.setAttribute("aria-hidden", "true");
  }

  document.getElementById("openPdfPreviewBtn")?.addEventListener("click", () => openPdfModal(0));
  document.getElementById("openPdfModalBtn2")?.addEventListener("click", () => openPdfModal(0));
  document.getElementById("closePdfModal")?.addEventListener("click", closePdfModal);
  pdfModal?.addEventListener("click", (e) => {
    if (e.target === pdfModal) closePdfModal();
  });

  document.querySelectorAll(".pdf-thumb").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const idx = Number(thumb.getAttribute("data-page")) || 0;
      openPdfModal(idx);
    });
  });

  prevPdfPageBtn?.addEventListener("click", () => {
    if (currentPdfPage > 0) renderPdfPage(currentPdfPage - 1);
  });

  nextPdfPageBtn?.addEventListener("click", () => {
    if (currentPdfPage < pdfPagesContent.length - 1) renderPdfPage(currentPdfPage + 1);
  });

  // 7. Trilingual Translations (FR, EN, ES)
  const translations = {
    fr: {
      brandSubtitle: "Édition Musicale",
      navHome: "Accueil & Aperçu 3D",
      navPub: "Infos & Aperçu PDF",
      navOrder: "Tarifs & Paiement",
      navAuthor: "À propos de l’auteur",
      navProjects: "Projets futurs (Haïti)",
      navDonate: "Faire un don",
      navEvents: "Événements",
      navContact: "Contact",
      themeLabel: "Mode Nuit",
      themeLightLabel: "Mode Clair",
      headerBadge: "Édition revue et corrigée — Décembre 2026",
      headerCta: "Commander le livre",
      heroFormat: "Format 8.5 × 11 pouces • Clé USB Audio disponible",
      heroTitle: "Guide d’apprentissage du piano",
      heroSubtitle: "Pour débutants et intermédiaires — Une méthode claire, progressive et pratique conçue pour maîtriser le piano à votre rythme.",
      byAuthor: "Par",
      tFirstLabel: "1re apparition :",
      tPubLabel: "Publication :",
      tPubDate: "Septembre 2024",
      tRevLabel: "Édition revue & corrigée :",
      tRevDate: "Décembre 2026",
      btnOrderNow: "Commander maintenant",
      btnPreviewPdf: "Aperçu PDF gratuit",
      mockupCaption: "Édition 8.5 × 11 po — Vue aérienne",
      pubTag: "L'Ouvrage",
      pubTitle: "Informations sur la publication",
      specUsb: "Clé USB sur commande",
      specPrint: "Imprimé sur commande",
      kp1Title: "Approche pédagogique progressive :",
      kp1Text: "Conçu pour les pianistes débutants et intermédiaires afin de développer conjointement technique, solfège et pratique musicale.",
      kp2Title: "Contenu riche et structuré :",
      kp2Text: "Inclut des exercices ciblés, des pièces musicales complètes et des conseils pratiques pour progresser en autonomie.",
      kp3Title: "Supports flexibles :",
      kp3Text: "Disponible en format numérique PDF, en version imprimée en dur sur commande, et avec accompagnement audio via Clé USB sur commande.",
      kp4Title: "Droits d’auteur protégés :",
      kp4Text: "Tous droits réservés dans tous les pays. Toute reproduction, distribution ou utilisation non autorisée est strictement interdite et passible de poursuites légales.",
      pdfBoxTitle: "Extrait PDF — Premières et dernières pages",
      pdfBoxSub: "Consultez gratuitement l’introduction, le sommaire et la conclusion de l’édition revue (Décembre 2026).",
      pdfOpenBtn: "Lire l’extrait PDF",
      orderTag: "Acquisition",
      orderTitle: "Tarifs & Modes de paiement",
      orderIntro: "Choisissez votre format puis effectuez le transfert via MonCash, NatCash ou Zelle.",
      pdfFormatTitle: "Format Numérique (PDF)",
      pdfFeat1: "Livraison rapide par Email ou WhatsApp",
      pdfFeat2: "Format haute définition (8.5 × 11 po)",
      pdfFeat3: "Édition revue & corrigée Décembre 2026",
      popularBadge: "Édition Complète",
      printFormatTitle: "Format Imprimé en Dur",
      printFeat1: "Version imprimée en dur sur commande",
      printFeat2: "Option version audio via Clé USB sur commande",
      printFeat3: "Impression grand format 8.5 × 11 pouces",
      selectBtn: "Sélectionner ce format",
      payMethodsTitle: "Comptes de paiement officiels",
      payMethodsNote: "Cliquez sur un mode de paiement pour afficher les coordonnées et copier le numéro en un clic.",
      transferDirect: "Transfert direct",
      accountNameLabel: "Nom du compte :",
      accountNumLabel: "Numéro :",
      copyBtn: "Copier",
      confirmTitle: "Confirmation obligatoire de votre commande",
      confirmMsg: "Après votre paiement via MonCash, NatCash ou Zelle, veuillez impérativement envoyer une photo du reçu ou une capture d’écran de la transaction accompagnée de la description de votre choix (Format PDF, Imprimé en dur, ou Clé USB audio) afin de valider et recevoir votre commande.",
      sendWhatsappBtn: "Envoyer la capture sur WhatsApp",
      sendEmailBtn: "Envoyer par Email",
      authorTag: "Parcours & Expertise",
      authorTitle: "À propos de l’auteur",
      authorRole: "Pianiste, Multi-instrumentiste & Auteur",
      authorBio1: "Initié très tôt aux cours de piano, Waulney Saintilien a transformé ses bases d’enfance en une véritable maîtrise autodidacte, enrichie par une formation rigoureuse en solfège et piano performance à l’Académie de Musique de Montréal.",
      authorBio2: "Animé par une passion profonde pour la pédagogie musicale, il a étendu cette méthode d’apprentissage à de nombreux autres instruments. Ce guide soigneusement structuré est le fruit de son expérience personnelle : une feuille de route claire et éprouvée conçue pour permettre à chaque élève de réussir là où il a lui-même tracé son chemin.",
      authBadge1: "Académie de Musique de Montréal",
      authBadge2: "Multi-instrumentiste",
      projTag: "Vision & Engagement",
      projTitle: "Projets futurs pour Haïti",
      projSub: "Chaque acquisition du livre et chaque don contribuent au développement d’infrastructures musicales durables en Haïti.",
      proj1Title: "Académie de musique",
      proj1Desc: "Création d’un établissement d’enseignement musical structuré offrant des formations en solfège, piano et pratique instrumentale pour la jeunesse haïtienne.",
      proj2Title: "Vente et réparation d’instruments",
      proj2Desc: "Mise en place d’un centre spécialisé dans la distribution d’instruments de qualité ainsi qu’un atelier professionnel d’accordage, d’entretien et de lutherie.",
      proj3Title: "Salle de concert moderne",
      proj3Desc: "Construction d’un auditorium moderne respectant les normes acoustiques et scéniques internationales pour accueillir récitals, orchestres et événements culturels.",
      donateTag: "Soutenir la culture musicale",
      donateTitle: "Faire un don pour soutenir ces projets",
      donateDesc: "Votre générosité accélère la création de l’Académie de musique, de l’atelier d’instruments et de la salle de concert en Haïti. Contribuez librement à partir de $10 USD jusqu’au montant de votre choix.",
      donateBtn: "Continuer vers MonCash, NatCash & Zelle",
      eventsTag: "Agenda",
      eventsTitle: "Événements à venir",
      eventsEmptyTitle: "Rien à afficher pour ce moment",
      eventsEmptyDesc: "Les événements à venir s’afficheront ici.",
      footerTagline: "Guide d’apprentissage du piano",
      footerDesc: "Ouvrage pédagogique de référence (8.5 × 11 po) pour débutants et intermédiaires. Édition revue et corrigée — Décembre 2026.",
      footerContactTitle: "Contact direct de l’auteur",
      footerPayTitle: "Comptes de transfert",
      footerRights: "Tous droits réservés dans tous les pays.",
      modalTitle: "Aperçu PDF — Premières et dernières pages",
      prevPage: "Page précédente",
      nextPage: "Page suivante",
      copiedToast: "Copié",
      selectedToast: "Choix sélectionné"
    },
    en: {
      brandSubtitle: "Music Publishing",
      navHome: "Home & 3D Preview",
      navPub: "Book Info & PDF",
      navOrder: "Pricing & Payment",
      navAuthor: "About the Author",
      navProjects: "Future Projects (Haiti)",
      navDonate: "Donate",
      navEvents: "Events",
      navContact: "Contact",
      themeLabel: "Dark Mode",
      themeLightLabel: "Light Mode",
      headerBadge: "Revised & Corrected Edition — December 2026",
      headerCta: "Order the Book",
      heroFormat: "8.5 × 11 inch Format • Audio USB Drive Available",
      heroTitle: "Piano Learning Guide",
      heroSubtitle: "For Beginners and Intermediates — A clear, progressive, and practical method designed to master the piano at your own pace.",
      byAuthor: "By",
      tFirstLabel: "First appearance:",
      tPubLabel: "Published:",
      tPubDate: "September 2024",
      tRevLabel: "Revised & corrected:",
      tRevDate: "December 2026",
      btnOrderNow: "Order Now",
      btnPreviewPdf: "Free PDF Preview",
      mockupCaption: "8.5 × 11 in Edition — Overhead View",
      pubTag: "The Book",
      pubTitle: "Publication Information",
      specUsb: "USB Drive on order",
      specPrint: "Hardcopy printed on order",
      kp1Title: "Progressive teaching approach:",
      kp1Text: "Designed for beginner and intermediate pianists to develop technique, music theory, and practical playing together.",
      kp2Title: "Rich and structured content:",
      kp2Text: "Includes targeted exercises, full musical pieces, and practical tips for independent progress.",
      kp3Title: "Flexible formats:",
      kp3Text: "Available as a digital PDF, printed hardcover on order, and with audio accompaniment via USB flash drive on order.",
      kp4Title: "Protected copyright:",
      kp4Text: "All rights reserved worldwide. Any unauthorized reproduction, distribution, or use is strictly prohibited and subject to legal prosecution.",
      pdfBoxTitle: "PDF Excerpt — First and Last Pages",
      pdfBoxSub: "Read the introduction, table of contents, and closing pages of the revised edition (December 2026) for free.",
      pdfOpenBtn: "Read PDF Excerpt",
      orderTag: "Purchase",
      orderTitle: "Pricing & Payment Methods",
      orderIntro: "Choose your format and complete your transfer via MonCash, NatCash, or Zelle.",
      pdfFormatTitle: "Digital Format (PDF)",
      pdfFeat1: "Fast delivery via Email or WhatsApp",
      pdfFeat2: "High-resolution 8.5 × 11 in layout",
      pdfFeat3: "Revised & corrected December 2026 edition",
      popularBadge: "Complete Edition",
      printFormatTitle: "Printed Hardcopy Format",
      printFeat1: "Printed hardcover edition on order",
      printFeat2: "Optional audio version via USB drive on order",
      printFeat3: "Large 8.5 × 11 inch print format",
      selectBtn: "Select this format",
      payMethodsTitle: "Official Payment Accounts",
      payMethodsNote: "Click a payment method to view account details and copy the number with one click.",
      transferDirect: "Direct Transfer",
      accountNameLabel: "Account Name:",
      accountNumLabel: "Account Number:",
      copyBtn: "Copy",
      confirmTitle: "Mandatory Order Confirmation",
      confirmMsg: "After paying via MonCash, NatCash, or Zelle, please send a photo of your receipt or a screenshot of the transaction along with a description of your choice (PDF format, Hardcover print, or Audio USB drive) to confirm and receive your order.",
      sendWhatsappBtn: "Send Screenshot via WhatsApp",
      sendEmailBtn: "Send via Email",
      authorTag: "Background & Expertise",
      authorTitle: "About the Author",
      authorRole: "Pianist, Multi-Instrumentalist & Author",
      authorBio1: "Introduced to piano lessons in early childhood, Waulney Saintilien turned his early foundation into true self-taught mastery, enriched by formal training in music theory and piano performance at the Montreal Academy of Music.",
      authorBio2: "Driven by a deep passion for music education, he applied this learning methodology across many other instruments. This carefully crafted guide is the product of his personal journey—a clear, proven roadmap built so every student can succeed where he paved the way.",
      authBadge1: "Montreal Academy of Music",
      authBadge2: "Multi-Instrumentalist",
      projTag: "Vision & Impact",
      projTitle: "Future Projects for Haiti",
      projSub: "Every book purchase and donation helps build sustainable musical infrastructure in Haiti.",
      proj1Title: "Music Academy",
      proj1Desc: "Establishing a structured music school offering training in theory, piano, and instrumental performance for Haitian youth.",
      proj2Title: "Instrument Sales & Repair",
      proj2Desc: "Launching a specialized center for quality musical instruments alongside a professional tuning, maintenance, and luthier workshop.",
      proj3Title: "Modern Concert Hall",
      proj3Desc: "Building a state-of-the-art auditorium meeting international acoustic and stage standards for recitals, orchestras, and cultural events.",
      donateTag: "Support Musical Culture",
      donateTitle: "Make a Donation to Support These Projects",
      donateDesc: "Your generosity accelerates the creation of the Music Academy, instrument workshop, and concert hall in Haiti. Contribute any amount starting from $10 USD.",
      donateBtn: "Proceed to MonCash, NatCash & Zelle",
      eventsTag: "Schedule",
      eventsTitle: "Upcoming Events",
      eventsEmptyTitle: "Nothing to display at the moment",
      eventsEmptyDesc: "Upcoming events will appear here.",
      footerTagline: "Piano Learning Guide",
      footerDesc: "Educational reference guide (8.5 × 11 in) for beginners and intermediates. Revised & corrected edition — December 2026.",
      footerContactTitle: "Direct Author Contact",
      footerPayTitle: "Transfer Accounts",
      footerRights: "All rights reserved in all countries.",
      modalTitle: "PDF Preview — First and Last Pages",
      prevPage: "Previous Page",
      nextPage: "Next Page",
      copiedToast: "Copied",
      selectedToast: "Format selected"
    },
    es: {
      brandSubtitle: "Edición Musical",
      navHome: "Inicio y Vista 3D",
      navPub: "Info y Vista PDF",
      navOrder: "Precios y Pago",
      navAuthor: "Sobre el Autor",
      navProjects: "Proyectos Futuros (Haití)",
      navDonate: "Hacer una Donación",
      navEvents: "Eventos",
      navContact: "Contacto",
      themeLabel: "Modo Noche",
      themeLightLabel: "Modo Claro",
      headerBadge: "Edición revisada y corregida — Diciembre 2026",
      headerCta: "Pedir el libro",
      heroFormat: "Formato 8.5 × 11 pulgadas • Memoria USB de audio disponible",
      heroTitle: "Guía de aprendizaje de piano",
      heroSubtitle: "Para principiantes e intermedios — Un método claro, progresivo y práctico diseñado para dominar el piano a tu propio ritmo.",
      byAuthor: "Por",
      tFirstLabel: "1.ª aparición:",
      tPubLabel: "Publicación:",
      tPubDate: "Septiembre 2024",
      tRevLabel: "Edición revisada y corregida:",
      tRevDate: "Diciembre 2026",
      btnOrderNow: "Pedir ahora",
      btnPreviewPdf: "Vista previa PDF gratis",
      mockupCaption: "Edición 8.5 × 11 pulg. — Vista aérea",
      pubTag: "La Obra",
      pubTitle: "Información sobre la publicación",
      specUsb: "Memoria USB bajo pedido",
      specPrint: "Impreso bajo pedido",
      kp1Title: "Enfoque pedagógico progresivo:",
      kp1Text: "Diseñado para pianistas principiantes e intermedios para desarrollar conjuntamente técnica, solfeo y práctica musical.",
      kp2Title: "Contenido rico y estructurado:",
      kp2Text: "Incluye ejercicios específicos, piezas musicales completas y consejos prácticos para avanzar de forma autónoma.",
      kp3Title: "Formatos flexibles:",
      kp3Text: "Disponible en formato digital PDF, versión impresa en tapa dura bajo pedido y con acompañamiento de audio vía memoria USB bajo pedido.",
      kp4Title: "Derechos de autor protegidos:",
      kp4Text: "Todos los derechos reservados en todos los países. Queda estrictamente prohibida cualquier reproducción, distribución o uso no autorizado.",
      pdfBoxTitle: "Extracto PDF — Primeras y últimas páginas",
      pdfBoxSub: "Consulta gratuitamente la introducción, el índice y las páginas finales de la edición revisada (Diciembre 2026).",
      pdfOpenBtn: "Leer extracto PDF",
      orderTag: "Adquisición",
      orderTitle: "Precios y Métodos de Pago",
      orderIntro: "Elige tu formato y realiza la transferencia mediante MonCash, NatCash o Zelle.",
      pdfFormatTitle: "Formato Digital (PDF)",
      pdfFeat1: "Entrega rápida por correo electrónico o WhatsApp",
      pdfFeat2: "Formato de alta definición (8.5 × 11 pulg.)",
      pdfFeat3: "Edición revisada y corregida Diciembre 2026",
      popularBadge: "Edición Completa",
      printFormatTitle: "Formato Impreso en Tapa Dura",
      printFeat1: "Versión impresa en tapa dura bajo pedido",
      printFeat2: "Opción de versión de audio vía USB bajo pedido",
      printFeat3: "Impresión de gran formato 8.5 × 11 pulgadas",
      selectBtn: "Seleccionar este formato",
      payMethodsTitle: "Cuentas de pago oficiales",
      payMethodsNote: "Haz clic en un método de pago para ver los datos y copiar el número con un clic.",
      transferDirect: "Transferencia directa",
      accountNameLabel: "Nombre de la cuenta:",
      accountNumLabel: "Número:",
      copyBtn: "Copiar",
      confirmTitle: "Confirmación obligatoria de tu pedido",
      confirmMsg: "Después de realizar tu pago por MonCash, NatCash o Zelle, envía obligatoriamente una foto del recibo o una captura de pantalla de la transacción junto con la descripción de tu elección (Formato PDF, Impreso o Memoria USB de audio) para validar y recibir tu pedido.",
      sendWhatsappBtn: "Enviar captura por WhatsApp",
      sendEmailBtn: "Enviar por Correo",
      authorTag: "Trayectoria y Experiencia",
      authorTitle: "Sobre el autor",
      authorRole: "Pianista, Multiinstrumentista y Autor",
      authorBio1: "Iniciado desde niño en las clases de piano, Waulney Saintilien transformó sus bases tempranas en un sólido dominio autodidacta, enriquecido por estudios formales de solfeo y ejecución pianística en la Academia de Música de Montreal.",
      authorBio2: "Impulsado por su pasión por la enseñanza musical, extendió este método de aprendizaje a muchos otros instrumentos. Esta guía cuidadosamente preparada es fruto de su experiencia: una ruta clara y comprobada para que cada estudiante triunfe donde él mismo abrió camino.",
      authBadge1: "Academia de Música de Montreal",
      authBadge2: "Multiinstrumentista",
      projTag: "Visión y Compromiso",
      projTitle: "Proyectos futuros para Haití",
      projSub: "Cada compra del libro y cada donación contribuyen al desarrollo de infraestructuras musicales duraderas en Haití.",
      proj1Title: "Academia de música",
      proj1Desc: "Creación de una institución de enseñanza musical estructurada con formación en solfeo, piano e instrumentos para la juventud haitiana.",
      proj2Title: "Venta y reparación de instrumentos",
      proj2Desc: "Apertura de un centro especializado en la venta de instrumentos de calidad junto con un taller profesional de afinación, mantenimiento y lutería.",
      proj3Title: "Sala de conciertos moderna",
      proj3Desc: "Construcción de un auditorio moderno bajo normas acústicas y escénicas internacionales para recitales, orquestas y eventos culturales.",
      donateTag: "Apoya la cultura musical",
      donateTitle: "Haz una donación para apoyar estos proyectos",
      donateDesc: "Tu generosidad impulsa la creación de la Academia de música, el taller de instrumentos y la sala de conciertos en Haití. Contribuye desde $10 USD hasta el monto que desees.",
      donateBtn: "Continuar hacia MonCash, NatCash y Zelle",
      eventsTag: "Agenda",
      eventsTitle: "Próximos eventos",
      eventsEmptyTitle: "Nada que mostrar por el momento",
      eventsEmptyDesc: "Los próximos eventos aparecerán aquí.",
      footerTagline: "Guía de aprendizaje de piano",
      footerDesc: "Obra pedagógica de referencia (8.5 × 11 pulg.) para principiantes e intermedios. Edición revisada y corregida — Diciembre 2026.",
      footerContactTitle: "Contacto directo del autor",
      footerPayTitle: "Cuentas de transferencia",
      footerRights: "Todos los derechos reservados en todos los países.",
      modalTitle: "Vista previa PDF — Primeras y últimas páginas",
      prevPage: "Página anterior",
      nextPage: "Página siguiente",
      copiedToast: "Copiado",
      selectedToast: "Opción seleccionada"
    }
  };

  let currentLang = "fr";

  function updateLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    const dict = translations[lang];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key === "themeLabel") {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        el.textContent = isDark ? dict.themeLightLabel : dict.themeLabel;
      } else if (dict[key]) {
        el.textContent = dict[key];
      }
    });
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".lang-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      updateLanguage(btn.getAttribute("data-lang"));
    });
  });

  updateLanguage("fr");
});