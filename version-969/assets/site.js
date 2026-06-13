(function() {
  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function normalize(text) {
    return String(text || "").toLowerCase().trim();
  }

  function createText(tag, className, text) {
    var element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    element.textContent = text;
    return element;
  }

  onReady(function() {
    var header = document.querySelector(".site-header");
    var menuButton = document.querySelector(".menu-button");
    var mobileNav = document.querySelector(".mobile-nav");
    var base = document.body.getAttribute("data-base") || "./";

    function updateHeader() {
      if (!header) {
        return;
      }
      if (window.scrollY > 16) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    }

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    if (menuButton && mobileNav) {
      menuButton.addEventListener("click", function() {
        var opened = mobileNav.hasAttribute("hidden");
        if (opened) {
          mobileNav.removeAttribute("hidden");
        } else {
          mobileNav.setAttribute("hidden", "");
        }
        menuButton.setAttribute("aria-expanded", String(opened));
      });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));
    var current = 0;
    var timer = null;

    function showSlide(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function(slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
      dots.forEach(function(dot, i) {
        dot.classList.toggle("is-active", i === current);
      });
    }

    function startHero() {
      if (timer) {
        window.clearInterval(timer);
      }
      if (slides.length > 1) {
        timer = window.setInterval(function() {
          showSlide(current + 1);
        }, 5200);
      }
    }

    dots.forEach(function(dot, i) {
      dot.addEventListener("click", function() {
        showSlide(i);
        startHero();
      });
    });

    var previous = document.querySelector(".hero-prev");
    var next = document.querySelector(".hero-next");
    if (previous) {
      previous.addEventListener("click", function() {
        showSlide(current - 1);
        startHero();
      });
    }
    if (next) {
      next.addEventListener("click", function() {
        showSlide(current + 1);
        startHero();
      });
    }
    startHero();

    Array.prototype.slice.call(document.querySelectorAll(".global-search-input")).forEach(function(input) {
      var shell = input.closest(".search-shell");
      var panel = shell ? shell.querySelector(".global-search-results") : null;
      if (!panel) {
        return;
      }

      input.addEventListener("input", function() {
        var keyword = normalize(input.value);
        panel.innerHTML = "";
        if (!keyword) {
          panel.setAttribute("hidden", "");
          return;
        }

        var source = Array.isArray(window.searchIndex) ? window.searchIndex : [];
        var results = source.filter(function(item) {
          return normalize(item.text).indexOf(keyword) !== -1;
        }).slice(0, 8);

        if (!results.length) {
          panel.appendChild(createText("div", "empty-search", "没有找到相关影片"));
          panel.removeAttribute("hidden");
          return;
        }

        results.forEach(function(item) {
          var link = document.createElement("a");
          link.className = "search-result-item";
          link.href = base + item.url;

          var img = document.createElement("img");
          img.src = base + item.image;
          img.alt = item.title;
          link.appendChild(img);

          var text = document.createElement("span");
          text.appendChild(createText("strong", "", item.title));
          text.appendChild(createText("small", "", item.meta));
          link.appendChild(text);

          panel.appendChild(link);
        });
        panel.removeAttribute("hidden");
      });

      document.addEventListener("click", function(event) {
        if (!shell.contains(event.target)) {
          panel.setAttribute("hidden", "");
        }
      });
    });

    Array.prototype.slice.call(document.querySelectorAll(".local-filter-input")).forEach(function(input) {
      var section = input.closest(".page-hero");
      var grid = document.querySelector(".js-filter-grid");
      var chips = section ? Array.prototype.slice.call(section.querySelectorAll(".filter-chip")) : [];
      var activeFilter = "all";

      function matchCard(card) {
        var query = normalize(input.value);
        var haystack = normalize([
          card.getAttribute("data-title"),
          card.getAttribute("data-genre"),
          card.getAttribute("data-region"),
          card.getAttribute("data-year"),
          card.getAttribute("data-type")
        ].join(" "));
        var filterText = normalize(activeFilter);
        var passesQuery = !query || haystack.indexOf(query) !== -1;
        var passesFilter = activeFilter === "all" || haystack.indexOf(filterText) !== -1;
        return passesQuery && passesFilter;
      }

      function applyFilters() {
        if (!grid) {
          return;
        }
        Array.prototype.slice.call(grid.querySelectorAll(".movie-card")).forEach(function(card) {
          card.hidden = !matchCard(card);
        });
      }

      input.addEventListener("input", applyFilters);
      chips.forEach(function(chip) {
        chip.addEventListener("click", function() {
          chips.forEach(function(item) {
            item.classList.remove("is-active");
          });
          chip.classList.add("is-active");
          activeFilter = chip.getAttribute("data-filter") || "all";
          applyFilters();
        });
      });
    });
  });
}());
