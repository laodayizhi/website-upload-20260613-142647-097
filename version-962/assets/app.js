(function () {
  function ready(fn) {
    if (document.readyState !== "loading") {
      fn();
    } else {
      document.addEventListener("DOMContentLoaded", fn);
    }
  }

  function initMenu() {
    var button = document.querySelector(".menu-toggle");
    var panel = document.querySelector(".mobile-panel");
    if (!button || !panel) {
      return;
    }
    button.addEventListener("click", function () {
      var open = panel.classList.toggle("open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
      button.textContent = open ? "×" : "☰";
    });
  }

  function initHero() {
    var slider = document.querySelector(".hero-slider");
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll(".hero-dot"));
    var prev = slider.querySelector(".hero-prev");
    var next = slider.querySelector(".hero-next");
    var current = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("active", i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5000);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-slide")) || 0);
        start();
      });
    });

    if (prev) {
      prev.addEventListener("click", function () {
        show(current - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        show(current + 1);
        start();
      });
    }

    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll(".js-player"));
    players.forEach(function (root) {
      var video = root.querySelector("video");
      var overlay = root.querySelector(".player-overlay");
      if (!video || !overlay) {
        return;
      }
      var stream = video.getAttribute("data-stream");
      var attached = false;
      var hls = null;

      function attach() {
        if (attached || !stream) {
          return;
        }
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
        } else if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({ enableWorker: true });
          hls.loadSource(stream);
          hls.attachMedia(video);
        } else {
          video.src = stream;
        }
        attached = true;
      }

      function play() {
        attach();
        root.classList.add("is-playing");
        video.setAttribute("controls", "controls");
        var attempt = video.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(function () {
            root.classList.remove("is-playing");
          });
        }
      }

      overlay.addEventListener("click", play);
      video.addEventListener("click", function () {
        if (video.paused) {
          play();
        }
      });
      window.addEventListener("pagehide", function () {
        if (hls) {
          hls.destroy();
          hls = null;
        }
      });
    });
  }

  function makeCard(movie) {
    var title = escapeHtml(movie.title);
    var line = escapeHtml(movie.oneLine || movie.summary || "");
    var category = escapeHtml(movie.category || "");
    var region = escapeHtml(movie.region || "");
    var year = escapeHtml(movie.year || "");
    return [
      '<article class="movie-card movie-card-medium">',
      '<a class="card-link" href="./' + movie.url + '" aria-label="' + title + '">',
      '<div class="card-cover">',
      '<img src="' + movie.cover + '" alt="' + title + '" loading="lazy">',
      '<span class="play-hover">▶</span>',
      '<span class="year-badge">' + year + '</span>',
      '</div>',
      '<div class="card-body">',
      '<h3>' + title + '</h3>',
      '<p>' + line + '</p>',
      '<div class="meta-line"><span>' + category + '</span><span>' + region + '</span><span>' + year + '</span></div>',
      '</div>',
      '</a>',
      '</article>'
    ].join("");
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function initSearch() {
    var panel = document.getElementById("searchPanel");
    var input = document.getElementById("searchInput");
    var select = document.getElementById("categorySelect");
    var results = document.getElementById("searchResults");
    var summary = document.getElementById("searchSummary");
    if (!panel || !input || !select || !results || !summary || !window.MOVIE_INDEX) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    input.value = params.get("q") || "";
    select.value = params.get("category") || "";

    function apply() {
      var keyword = input.value.trim().toLowerCase();
      var category = select.value;
      var matches = window.MOVIE_INDEX.filter(function (movie) {
        var bucket = [movie.title, movie.region, movie.year, movie.genre, movie.category, movie.tags].join(" ").toLowerCase();
        var okKeyword = !keyword || bucket.indexOf(keyword) !== -1;
        var okCategory = !category || movie.category === category;
        return okKeyword && okCategory;
      }).slice(0, 120);
      results.innerHTML = matches.map(makeCard).join("");
      summary.textContent = matches.length ? "已找到相关影片，点击卡片进入详情观看。" : "暂无匹配结果，可尝试更换关键词或分类。";
    }

    panel.addEventListener("submit", function (event) {
      event.preventDefault();
      apply();
    });
    input.addEventListener("input", apply);
    select.addEventListener("change", apply);
    apply();
  }

  ready(function () {
    initMenu();
    initHero();
    initPlayers();
    initSearch();
  });
})();
