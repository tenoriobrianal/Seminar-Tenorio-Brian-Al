
(function () {
  "use strict";

  
  var bar = document.querySelector(".topbar");
  var menuBtn = document.querySelector(".menu-btn");

  function setMenu(open) {
    bar.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector(".menu-btn-text").textContent = open ? "Close" : "Menu";
    var menuTip = menuBtn.querySelector(".tip");
    if (menuTip) menuTip.textContent = open ? "Close menu" : "Open menu";
  }

  if (bar && menuBtn) {
    menuBtn.addEventListener("click", function () {
      setMenu(!bar.classList.contains("is-open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && bar.classList.contains("is-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    var wide = window.matchMedia("(min-width: 1024px)");
    var onWide = function (e) { if (e.matches) setMenu(false); };
    if (wide.addEventListener) wide.addEventListener("change", onWide);
    else if (wide.addListener) wide.addListener(onWide);
  }

  
  var sub = document.querySelector(".has-sub");
  var subBtn = document.querySelector(".sub-toggle");

  if (sub && subBtn) {
    var hovering = false;   
    var pinned = false;     
    var muted = false;      
    var leaveTimer = null;

    var render = function () {
      var open = pinned || (hovering && !muted);
      sub.classList.toggle("is-open", open);
      subBtn.setAttribute("aria-expanded", String(open));
    };

    sub.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(leaveTimer);
      hovering = true;
      render();
    });
    sub.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(function () {   
        hovering = false;
        muted = false;
        render();
      }, 200);
    });

    subBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = sub.classList.contains("is-open");
      pinned = !open;
      muted = open && hovering;
      render();
    });

    
    sub.addEventListener("focusout", function (e) {
      if (!sub.contains(e.relatedTarget)) { pinned = false; render(); }
    });
    document.addEventListener("click", function (e) {
      if (!sub.contains(e.target)) { pinned = false; render(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sub.classList.contains("is-open")) {
        pinned = false;
        muted = hovering;
        render();
        subBtn.focus();
      }
    });
  }

  
  var root = document.documentElement;
  var themeBtn = document.querySelector(".theme-btn");
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  var currentTheme = function () {
    var chosen = root.getAttribute("data-theme");
    if (chosen === "dark" || chosen === "light") return chosen;
    return systemDark.matches ? "dark" : "light";
  };
  var themeColors = document.querySelectorAll('meta[name="theme-color"]');
  var syncThemeBtn = function () {
    var dark = currentTheme() === "dark";
    var themeLabel = dark ? "Switch to light mode" : "Switch to dark mode";
    themeBtn.setAttribute("aria-label", themeLabel);
    var themeTip = themeBtn.querySelector(".tip");
    if (themeTip) themeTip.textContent = themeLabel;
    
    for (var i = 0; i < themeColors.length; i++) {
      themeColors[i].setAttribute("content", dark ? "#0f1216" : "#ffffff");
    }
  };

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {  }
      syncThemeBtn();
    });
    if (systemDark.addEventListener) systemDark.addEventListener("change", syncThemeBtn);
    else if (systemDark.addListener) systemDark.addListener(syncThemeBtn);
    syncThemeBtn();
  }

  var toTop = document.querySelector(".to-top");
  if (toTop) {
    var syncToTop = function () {
      toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.75);
    };
    window.addEventListener("scroll", syncToTop, { passive: true });
    syncToTop();
  }

  var reader = document.getElementById("reader");
  var docLinks = Array.prototype.slice.call(document.querySelectorAll("a[data-doc]"));
  if (reader && docLinks.length && typeof reader.showModal === "function") {
    var readerTitle = reader.querySelector(".reader-title");
    var readerMeta = reader.querySelector(".reader-meta");
    var readerPdf = reader.querySelector(".reader-pdf");
    var readerPages = reader.querySelector(".reader-pages");
    var readerClose = reader.querySelector(".reader-close");
    var readerOpener = null;

    var openDoc = function (link) {
      var total = parseInt(link.getAttribute("data-pages"), 10) || 1;
      var pattern = link.getAttribute("data-doc");
      var title = link.textContent;
      var card = link.closest ? link.closest(".doc") : null;
      var info = card ? card.querySelector(".doc-meta") : null;
      readerTitle.textContent = title;
      readerMeta.textContent = info ? info.textContent : total + " pages";
      readerPdf.href = link.getAttribute("href");
      readerPages.textContent = "";
      for (var i = 1; i <= total; i++) {
        var page = document.createElement("figure");
        page.className = "reader-page";
        var pic = document.createElement("img");
        pic.width = parseInt(link.getAttribute("data-w"), 10);
        pic.height = parseInt(link.getAttribute("data-h"), 10);
        pic.alt = title + ", page " + i + " of " + total;
        pic.decoding = "async";
        if (i > 2) pic.loading = "lazy";
        pic.src = pattern.replace("{n}", i);
        var label = document.createElement("figcaption");
        label.setAttribute("aria-hidden", "true");
        label.textContent = "Page " + i + " of " + total;
        page.appendChild(pic);
        page.appendChild(label);
        readerPages.appendChild(page);
      }
      readerOpener = link;
      reader.showModal();
      reader.scrollTop = 0;
      readerPages.focus({ preventScroll: true });
    };

    docLinks.forEach(function (link) {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        openDoc(link);
      });
    });
    readerClose.addEventListener("click", function () { reader.close(); });
    reader.addEventListener("click", function (e) {
      if (e.target === reader || e.target === readerPages) reader.close();
    });
    reader.addEventListener("close", function () {
      if (reader.open) return;
      readerPages.textContent = "";
      if (readerOpener) readerOpener.focus();
    });
  }


  var dialog = document.getElementById("lightbox");
  var links = Array.prototype.slice.call(document.querySelectorAll("a[data-gallery]"));
  if (!dialog || !links.length || typeof dialog.showModal !== "function") return;

  var img = dialog.querySelector(".lb-img");
  var caption = dialog.querySelector(".lb-caption");
  var count = dialog.querySelector(".lb-count");
  var prevBtn = dialog.querySelector(".lb-prev");
  var nextBtn = dialog.querySelector(".lb-next");
  var closeBtn = dialog.querySelector(".lb-close");
  var group = [];
  var index = 0;
  var opener = null;

  function show(i) {
    index = (i + group.length) % group.length;
    var link = group[index];
    var thumb = link.querySelector("img");
    img.src = link.getAttribute("href");
    img.alt = thumb ? thumb.alt : "";
    caption.textContent = link.getAttribute("data-caption") || "";
    var single = group.length < 2;
    prevBtn.hidden = single;
    nextBtn.hidden = single;
    count.hidden = single;
    count.textContent = (index + 1) + " of " + group.length;
  }

  links.forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      var name = link.getAttribute("data-gallery");
      group = links.filter(function (l) { return l.getAttribute("data-gallery") === name; });
      opener = link;
      show(group.indexOf(link));
      dialog.showModal();
      closeBtn.focus();
    });
  });

  prevBtn.addEventListener("click", function () { show(index - 1); });
  nextBtn.addEventListener("click", function () { show(index + 1); });
  closeBtn.addEventListener("click", function () { dialog.close(); });

  dialog.addEventListener("keydown", function (e) {
    if (group.length < 2) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
  });

  
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog || e.target.classList.contains("lb-stage")) dialog.close();
  });

  dialog.addEventListener("close", function () {
    img.removeAttribute("src");
    if (opener) opener.focus();
  });

  
  var startX = null;
  dialog.addEventListener("touchstart", function (e) {
    startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  dialog.addEventListener("touchend", function (e) {
    if (startX === null || group.length < 2) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
