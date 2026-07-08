/* ==========================================================================
   LANDING PAGE MUNDIAL 2026 & PARLEY.COM.VE
   LÓGICA DEL MOTOR JAVASCRIPT (INDEX.JS)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // ── CONSTANTES Y VARIABLES GLOBAL ──
  // Las bases de datos se importan de knockout_data.js y trivia_data.js
  const knockoutMatchesData = typeof KNOCKOUT_SEED_DATA !== "undefined" ? KNOCKOUT_SEED_DATA : [];
  const triviaData = typeof WORLD_CUP_TRIVIA !== "undefined" ? WORLD_CUP_TRIVIA : [];

  // Función para determinar el día inicial de carga (hoy o inicio de octavos)
  function getInitialDate() {
    // 1. Priorizar deep-links para evitar saltos visuales bruscos
    const params = new URLSearchParams(window.location.search);
    if (params.has("match")) {
      const matchId = params.get("match");
      const matched = knockoutMatchesData.find(m => String(m.match_no) === String(matchId));
      if (matched && matched.match_date) {
        return matched.match_date; // Devuelve la fecha del partido "YYYY-MM-DD"
      }
    }

    // 2. Si no hay deep-link, calcular la fecha de hoy en Venezuela (GMT-4)
    try {
      const options = { timeZone: "America/Caracas", year: "numeric", month: "2-digit", day: "2-digit" };
      const formatter = new Intl.DateTimeFormat("en-US", options);
      const parts = formatter.formatToParts(new Date());
      let month = "", day = "", year = "";
      for (const part of parts) {
        if (part.type === "month") month = part.value;
        else if (part.type === "day") day = part.value;
        else if (part.type === "year") year = part.value;
      }
      const currentDateStr = `${year}-${month}-${day}`; // Formato YYYY-MM-DD

      // Si hoy está en las fechas del knockout, usar hoy
      const uniqueDates = typeof KNOCKOUT_DATES !== "undefined" ? KNOCKOUT_DATES : [];
      if (uniqueDates.includes(currentDateStr)) {
        return currentDateStr;
      }

      // Si no, buscar la fecha más cercana en la lista de fechas del knockout
      if (uniqueDates.length > 0) {
        let closestDateStr = uniqueDates[0];
        let minDiff = Infinity;
        const currentMs = new Date(`${currentDateStr}T12:00:00-04:00`).getTime();
        for (const dStr of uniqueDates) {
          const dMs = new Date(`${dStr}T12:00:00-04:00`).getTime();
          const diff = Math.abs(currentMs - dMs);
          if (diff < minDiff) {
            minDiff = diff;
            closestDateStr = dStr;
          }
        }
        return closestDateStr;
      }
    } catch (e) {
      console.error("Error al determinar la fecha actual en Venezuela:", e);
    }

    // 3. Fallback absoluto: Fecha de inicio de octavos
    return "2026-06-28";
  }

  // Estado del navegador de fechas
  let activeDateString = getInitialDate();

  // ── INICIALIZACIÓN DIRECTA (FASE 5: SIN WELCOME SCREEN) ──
  initializeResponsiveLinks();
  // Nota: initCountdown() y renderizado de partidos/carrusel son gestionados por knockout_bracket.js
  renderRandomTrivia();
  initScrollEffects();
  initSharingModule();
  initQrModal();
  
  // Procesar deep-links con pequeño retraso para permitir carga visual del DOM
  setTimeout(handleDeepLinks, 800);

  // Helper para verificar el tipo de dispositivo
  function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
  }

  // Inicializar hipervínculos dinámicos en base al tipo de dispositivo del cliente
  function initializeResponsiveLinks() {
    const isMobile = isMobileDevice();
    const homeUrl = isMobile ? "https://m.parley.la/" : "https://parley.la/";
    
    // 1. Logo en la cabecera
    const heroLogo = document.getElementById("hero-logo-link-id");
    if (heroLogo) heroLogo.href = homeUrl;
    
    // 2. Botón CTA en Sección Promocional "Mundial de Ganadores"
    const promoBtn = document.querySelector(".btn-promo-action");
    if (promoBtn) promoBtn.href = homeUrl;
    
    // 3. Botón CTA en sección de registro inferior
    const ctaBtn = document.getElementById("btn-cta-register-id");
    if (ctaBtn) ctaBtn.href = homeUrl;

    // 4. Enlaces dinámicos del pie de página (Footer)
    document.querySelectorAll("footer a").forEach(link => {
      const text = link.innerText.trim().toLowerCase();
      if (text === "inicio parley") {
        link.href = homeUrl;
      } else if (text === "términos y condiciones" || text === "terminos y condiciones") {
        link.href = isMobile
          ? "https://m.parley.la/noticias/parley/la-quiniela-del-millon-en-parleycomve"
          : "https://parley.la/noticias/parley/la-quiniela-del-millon-en-parleycomve";
      }
      // NOTA: "Aviso de Privacidad" y "Soporte Técnico" se mantienen intactos apuntando a parley.com.ve
    });
  }

  // Las funciones de grupos e initCountdown han sido reemplazadas por el motor del bracket knockout_bracket.js

  // Helper para obtener el código ISO 2-letter de FlagCDN con normalización robusta de acentos en español
  function getFlagCode(countryName) {
    if (!countryName) return "un";
    
    const normalized = countryName
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s.\/]/g, "");

    const mapping = {
      "alemania": "de",
      "arabia saudita": "sa",
      "argelia": "dz",
      "argentina": "ar",
      "australia": "au",
      "austria": "at",
      "bosnia/herzeg.": "ba",
      "bosnia herzegovina": "ba",
      "bosnia": "ba",
      "brasil": "br",
      "belgica": "be",
      "cabo verde": "cv",
      "canada": "ca",
      "checa": "cz",
      "republica checa": "cz",
      "colombia": "co",
      "costa de marfil": "ci",
      "croacia": "hr",
      "curazao": "cw",
      "curacao": "cw",
      "ee.uu.": "us",
      "eeuu": "us",
      "usa": "us",
      "estados unidos": "us",
      "ecuador": "ec",
      "egipto": "eg",
      "escocia": "gb-sct",
      "espana": "es",
      "francia": "fr",
      "ghana": "gh",
      "haiti": "ht",
      "ir iran": "ir",
      "iran": "ir",
      "inglaterra": "gb-eng",
      "iraq": "iq",
      "japon": "jp",
      "jordan": "jo",
      "marruecos": "ma",
      "mexico": "mx",
      "noruega": "no",
      "nueva zelanda": "nz",
      "panama": "pa",
      "paraguay": "py",
      "paises bajos": "nl",
      "portugal": "pt",
      "qatar": "qa",
      "rd congo": "cd",
      "congo": "cd",
      "rep. de corea": "kr",
      "corea del sur": "kr",
      "corea": "kr",
      "senegal": "sn",
      "sudafrica": "za",
      "suecia": "se",
      "suiza": "ch",
      "turquia": "tr",
      "tunez": "tn",
      "uruguay": "uy",
      "uzbekistan": "uz"
    };

    return mapping[normalized] || "un";
  }

  // Helper para extraer el Grupo en base a los códigos (ej. A1 y A2 -> A)
  function getGroupFromCodes(code1, code2) {
    if (code1 && code1.length > 0) return code1[0];
    if (code2 && code2.length > 0) return code2[0];
    return "N/A";
  }

  // Helper para obtener las iniciales de 3 letras o iniciales de un país
  function getInitials(countryName) {
    const mapping = {
      "mexico": "MEX", "south africa": "RSA", "rep. of korea": "KOR", "czech rep.": "CZE",
      "canada": "CAN", "bosnia/herzeg.": "BIH", "usa": "USA", "paraguay": "PAR",
      "haiti": "HAI", "scotland": "SCO", "australia": "AUS", "turkey": "TUR",
      "brazil": "BRA", "morocco": "MAR", "qatar": "QAT", "switzerland": "SUI",
      "ivory coast": "CIV", "ecuador": "ECU", "germany": "GER", "curaçao": "CUW",
      "netherlands": "NED", "japan": "JPN", "sweden": "SWE", "tunisia": "TUN",
      "saudi arabia": "KSA", "uruguay": "URU", "spain": "ESP", "cameroon": "CMR",
      "panama": "PAN", "chile": "CHI", "colombia": "COL", "cuba": "CUB",
      "argentina": "ARG", "portugal": "POR", "uzbekistan": "UZB", "dr congo": "COD"
    };
    
    const key = countryName.toLowerCase().trim();
    if (mapping[key]) {
      return mapping[key];
    }
    
    return countryName.replace(/\s+/g, "").substring(0, 3).toUpperCase();
  }

  // Helper para formatear la hora en formato 12H (AM/PM) Aprobado
  function formatTimeOnly(dateTimeStr) {
    if (!dateTimeStr) return "--:--";
    const parts = dateTimeStr.split(" ");
    let timeStr = parts.length > 1 ? parts[1] : dateTimeStr;
    const timeParts = timeStr.split(":");
    if (timeParts.length >= 2) {
      let hours = parseInt(timeParts[0]);
      const minutes = timeParts[1];
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12; // la hora '0' debe ser '12'
      return `${hours}:${minutes} ${ampm}`;
    }
    return dateTimeStr;
  }

  // ── 5. MOTOR DE TRIVIA Y DATOS MUNDIALISTAS ALEATORIOS ──
  function renderRandomTrivia() {
    const grid = document.getElementById("trivia-grid");
    if (!grid || triviaData.length === 0) return;

    grid.innerHTML = "";

    // Verificar si hay un deep-link de trivia activo para forzar su aparición
    const params = new URLSearchParams(window.location.search);
    const sharedTriviaIndex = params.has("trivia") ? parseInt(params.get("trivia")) : null;

    const shuffled = [];
    
    // Si hay una compartida por deep link, colocarla de primera
    if (sharedTriviaIndex !== null && sharedTriviaIndex >= 0 && sharedTriviaIndex < triviaData.length) {
      shuffled.push(triviaData[sharedTriviaIndex]);
    }

    // Filtrar para no repetir la trivia compartida
    const pool = triviaData.filter((_, idx) => idx !== sharedTriviaIndex);
    
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    shuffled.push(...pool);
    const selectedTrivia = shuffled.slice(0, 3);

    selectedTrivia.forEach((trivia, index) => {
      // Buscar índice original
      const originalIndex = triviaData.findIndex(t => t.title === trivia.title);
      
      const card = document.createElement("div");
      card.className = "trivia-card reveal-on-scroll";
      card.setAttribute("data-index", originalIndex);
      card.style.transitionDelay = `${index * 0.1}s`;

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div class="trivia-icon-box">
            <i class="fa-solid ${trivia.icon || 'fa-info-circle'}"></i>
          </div>
          <button class="trivia-share-btn" data-index="${originalIndex}" title="Compartir dato curioso"><i class="fa-solid fa-share-nodes"></i></button>
        </div>
        <h3 class="trivia-title">${trivia.title}</h3>
        <p class="trivia-text">${trivia.content}</p>
      `;

      grid.appendChild(card);
    });
  }

  // ── 6. ANIMACIONES Y EFECTOS DE SCROLL (REVEAL) ──
  function initScrollEffects() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("revealed");
        }
      });
    }, { threshold: 0.05 });

    document.querySelectorAll(".reveal-on-scroll").forEach(el => observer.observe(el));
  }

  // ── 7. SISTEMA DE COMPARTIDO VIRAL DE ALTO IMPACTO (DEEP-LINKING) ──
  function initSharingModule() {
    const floatingBtn = document.getElementById("floating-share-id");

    // Compartido General
    if (floatingBtn) {
      floatingBtn.addEventListener("click", () => {
        const shareData = {
          title: "Copa Mundial 2026 - PaRLey.com.ve",
          text: "🏆 ¡La Fase Final del Mundial 2026 ya llegó y tienes tu lugar asegurado en el \"Mundial de Ganadores\" de PaRLey.com.ve! ⚽\n\nConsulta el bracket interactivo en vivo, responde trivias mundialistas y participa por bonificaciones especiales, camisas oficiales de selecciones y premios diarios.\n\n¡Ingresa y juega con ventajas exclusivas aquí! 👇",
          url: `${window.location.origin}${window.location.pathname}`
        };

        if (navigator.share) {
          navigator.share(shareData).catch(err => console.log(err));
        } else {
          copyToClipboard(shareData.url, "¡Enlace de Parley copiado al portapapeles! 🏆");
        }
      });
    }

    // Compartir Partido y Trivia por Event Delegation
    document.addEventListener("click", (e) => {
      const matchBtn = e.target.closest(".match-share-btn");
      if (matchBtn) {
        e.stopPropagation();
        const matchId = parseInt(matchBtn.getAttribute("data-id"));
        const match = typeof KnockoutBracket !== "undefined" ? KnockoutBracket.getMatch(matchId) : null;
        const shareUrl = `${window.location.origin}${window.location.pathname}?match=${matchId}`;
        
        let shareText = `🏆 Copa Mundial 2026 en PaRLey.com.ve 🏆\n\n🔥 ¡Un partidazo de la Fase Final! `;
        if (match) {
          const t1 = match.team1_name || "Por definir";
          const t2 = match.team2_name || "Por definir";
          shareText += `${t1} vs ${t2} en la sede de ${match.venue || "TBD"} (${match.round_label}).`;
        } else {
          shareText += `¡Vive la emoción de la eliminación directa!`;
        }
        shareText += `\n\n¿Cuál es tu pronóstico? Haz tu parley en nuestro "Mundial de Ganadores" con cuotas mejoradas y premios todos los días aquí: 👇`;

        const shareData = {
          title: "Partido en PaRLey.com.ve",
          text: shareText,
          url: shareUrl
        };

        if (navigator.share) {
          navigator.share(shareData).catch(err => console.log(err));
        } else {
          copyToClipboard(shareUrl, "¡Enlace del partido copiado al portapapeles! Compártelo con tus amigos ⚽");
        }
      }

      const triviaBtn = e.target.closest(".trivia-share-btn");
      if (triviaBtn) {
        e.stopPropagation();
        const triviaIndex = parseInt(triviaBtn.getAttribute("data-index"));
        const triviaItem = triviaData[triviaIndex];
        const shareUrl = `${window.location.origin}${window.location.pathname}?trivia=${triviaIndex}`;

        let shareText = `🏆 PaRLey.com.ve 🏆\n\n💡 ¿SABÍAS QUE...?\n`;
        if (triviaItem) {
          shareText += `"${triviaItem.title}": ${triviaItem.content}`;
        } else {
          shareText += `¡Descubre increíbles datos y curiosidades mundialistas!`;
        }
        shareText += `\n\n¡Únete a la campaña "Mundial de Ganadores" para ganar premios todos los días, bonos especiales y camisas oficiales aquí! 👇`;

        const shareData = {
          title: "Dato Mundialista - PaRLey.com.ve",
          text: shareText,
          url: shareUrl
        };

        if (navigator.share) {
          navigator.share(shareData).catch(err => console.log(err));
        } else {
          copyToClipboard(shareUrl, "¡Dato curioso copiado al portapapeles! Enlace generado con éxito 💡");
        }
      }
    });
  }

  function copyToClipboard(text, message) {
    navigator.clipboard.writeText(text).then(() => {
      showToastNotification(message);
    }).catch(err => {
      // Fallback manual para navegadores restrictivos
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        showToastNotification(message);
      } catch (err) {
        console.error('Fallo al copiar enlace: ', err);
      }
      document.body.removeChild(textArea);
    });
  }

  function showToastNotification(message) {
    const toast = document.getElementById("premium-toast-id");
    const toastText = document.getElementById("toast-message-text");
    if (!toast || !toastText) return;

    toastText.innerText = message;
    toast.classList.add("visible");

    setTimeout(() => {
      toast.classList.remove("visible");
    }, 3500);
  }

  function handleDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    
    // Compartido de Partido
    if (params.has("match")) {
      const matchId = parseInt(params.get("match"));
      const match = typeof KnockoutBracket !== "undefined" ? KnockoutBracket.getMatch(matchId) : null;
      if (match) {
        const dateStr = match.match_date;
        
        // Activar la fecha del partido en el carrusel
        const dateBtn = document.querySelector(`.ko-date-btn[data-date="${dateStr}"]`);
        if (dateBtn) {
          dateBtn.click();
          
          // Esperar renderizado
          setTimeout(() => {
            const card = document.querySelector(`.bk-match[data-match="${matchId}"]`);
            if (card) {
              card.scrollIntoView({ behavior: "smooth", block: "center" });
              card.classList.add("shared-highlight");
              showToastNotification("¡PARTIDO COMPARTIDO ENCONTRADO! ⚽️");
            }
          }, 600);
        }
      }
    }

    // Compartido de Trivia
    if (params.has("trivia")) {
      const triviaIndex = params.get("trivia");
      const triviaSection = document.getElementById("trivia-section-id");
      if (triviaSection) {
        triviaSection.scrollIntoView({ behavior: "smooth", block: "center" });
        
        setTimeout(() => {
          const targetCard = triviaSection.querySelector(`.trivia-card[data-index="${triviaIndex}"]`);
          if (targetCard) {
            targetCard.classList.add("shared-highlight");
            showToastNotification("¡DATO CURIOSO COMPARTIDO ENCONTRADO! 💡");
          }
        }, 600);
      }
    }
  }

  // ── 8. GESTIÓN DEL MODAL PREMIUM PARA CÓDIGOS QR (EMERGENTE) ──
  function initQrModal() {
    const qrModal = document.getElementById("qr-modal-id");
    const qrModalImg = document.getElementById("qr-modal-image");
    const qrModalTitle = document.getElementById("qr-modal-title");
    const qrModalIcon = document.getElementById("qr-modal-icon");
    const qrModalIconContainer = document.getElementById("qr-modal-icon-container-id");
    const qrModalClose = document.getElementById("qr-modal-close-id");

    if (!qrModal || !qrModalClose || !qrModalImg || !qrModalTitle || !qrModalIcon || !qrModalIconContainer) return;

    // Registrar clics en las tarjetas sociales
    document.querySelectorAll(".social-card").forEach(card => {
      const qrBox = card.querySelector(".qr-reveal-box");
      const title = card.querySelector("h5").innerText;
      const img = card.querySelector(".qr-image").getAttribute("src");
      const iconClass = card.querySelector(".social-icon i").className;

      function openModal(e) {
        e.preventDefault();
        e.stopPropagation();

        qrModalImg.src = img;
        qrModalTitle.innerText = `CÓDIGO QR - ${title}`;
        qrModalIcon.className = iconClass;

        // Limpiar y aplicar clases temáticas al contenedor del icono y zoom de QR
        qrModalIconContainer.className = "qr-modal-icon-container";
        qrModalImg.className = "qr-modal-img-zoom";
        if (card.classList.contains("instagram-card")) {
          qrModalIconContainer.classList.add("instagram-card-active");
        } else if (card.classList.contains("telegram-card")) {
          qrModalIconContainer.classList.add("telegram-card-active");
        } else if (card.classList.contains("whatsapp-card")) {
          qrModalIconContainer.classList.add("whatsapp-card-active");
        }

        qrModal.classList.add("open");
      }

      // Al hacer clic en el botón inferior "AMPLIAR QR" o en el recuadro del QR
      if (qrBox) {
        qrBox.style.cursor = "pointer";
        qrBox.addEventListener("click", openModal);
      }
    });

    // Cerrar modal
    qrModalClose.addEventListener("click", () => {
      qrModal.classList.remove("open");
    });

    qrModal.addEventListener("click", (e) => {
      if (e.target === qrModal) {
        qrModal.classList.remove("open");
      }
    });
  }

});
