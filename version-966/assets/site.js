function initMoviePlayer(source) {
  var video = document.getElementById('moviePlayer');
  var overlay = document.getElementById('playOverlay');
  if (!video || !overlay || !source) {
    return;
  }
  var initialized = false;
  var hlsInstance = null;
  function attachSource() {
    if (initialized) {
      return;
    }
    initialized = true;
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
    } else if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new window.Hls({ enableWorker: true });
      hlsInstance.loadSource(source);
      hlsInstance.attachMedia(video);
    } else {
      video.src = source;
    }
  }
  function startPlayback() {
    attachSource();
    overlay.classList.add('is-hidden');
    video.controls = true;
    var playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        overlay.classList.remove('is-hidden');
      });
    }
  }
  overlay.addEventListener('click', startPlayback);
  video.addEventListener('click', function () {
    if (video.paused) {
      startPlayback();
    }
  });
  video.addEventListener('play', function () {
    overlay.classList.add('is-hidden');
  });
  video.addEventListener('pause', function () {
    if (!video.ended) {
      overlay.classList.remove('is-hidden');
    }
  });
  window.addEventListener('beforeunload', function () {
    if (hlsInstance) {
      hlsInstance.destroy();
    }
  });
}

document.addEventListener('DOMContentLoaded', function () {
  var menuButton = document.querySelector('.mobile-menu-button');
  var menuPanel = document.querySelector('.mobile-menu-panel');
  if (menuButton && menuPanel) {
    menuButton.addEventListener('click', function () {
      var expanded = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      menuPanel.hidden = expanded;
    });
  }

  var hero = document.querySelector('.hero-carousel');
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('.hero-dot'));
    var previous = hero.querySelector('.hero-prev');
    var next = hero.querySelector('.hero-next');
    var current = 0;
    var timer = null;
    function showSlide(index) {
      if (!slides.length) {
        return;
      }
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }
    function startTimer() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        showSlide(current + 1);
      }, 5200);
    }
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showSlide(Number(dot.getAttribute('data-hero-target')) || 0);
        startTimer();
      });
    });
    if (previous) {
      previous.addEventListener('click', function () {
        showSlide(current - 1);
        startTimer();
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        showSlide(current + 1);
        startTimer();
      });
    }
    showSlide(0);
    startTimer();
  }

  var listingSearch = document.querySelector('.listing-search-input');
  var listingGrid = document.querySelector('.listing-grid');
  var listingEmpty = document.querySelector('.listing-empty');
  if (listingSearch && listingGrid) {
    var cards = Array.prototype.slice.call(listingGrid.querySelectorAll('.movie-card'));
    listingSearch.addEventListener('input', function () {
      var keyword = listingSearch.value.trim().toLowerCase();
      var visibleCount = 0;
      cards.forEach(function (card) {
        var text = card.textContent.toLowerCase() + ' ' + Array.prototype.map.call(card.attributes, function (attr) {
          return attr.value;
        }).join(' ').toLowerCase();
        var matched = !keyword || text.indexOf(keyword) !== -1;
        card.hidden = !matched;
        if (matched) {
          visibleCount += 1;
        }
      });
      if (listingEmpty) {
        listingEmpty.hidden = visibleCount !== 0;
      }
    });
  }

  var searchResults = document.querySelector('.search-results');
  var searchStatus = document.querySelector('.search-status');
  var searchEmpty = document.querySelector('.search-empty');
  var searchForm = document.querySelector('.search-page-form');
  if (searchResults && window.MOVIE_SEARCH_DATA) {
    var params = new URLSearchParams(window.location.search);
    var query = (params.get('q') || '').trim();
    var searchInput = searchForm ? searchForm.querySelector('input[name="q"]') : null;
    if (searchInput) {
      searchInput.value = query;
    }
    if (query) {
      renderSearchResults(query);
    }
  }
  function safeText(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }
  function renderSearchResults(keyword) {
    var lowerKeyword = keyword.toLowerCase();
    var matches = window.MOVIE_SEARCH_DATA.filter(function (item) {
      return [item.title, item.year, item.region, item.type, item.genre, item.tags, item.oneLine, item.category].join(' ').toLowerCase().indexOf(lowerKeyword) !== -1;
    }).slice(0, 96);
    if (searchStatus) {
      searchStatus.innerHTML = '<h2 class="text-2xl font-bold text-gray-800 mb-2">搜索结果</h2><p class="text-gray-600">关键词：' + safeText(keyword) + '</p>';
    }
    searchResults.innerHTML = matches.map(function (item) {
      return '<article class="movie-card group block rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-white">' +
        '<a class="movie-card-link" href="' + safeText(item.url) + '">' +
        '<div class="relative overflow-hidden movie-card-cover"><img class="w-full object-cover transition-transform duration-500 group-hover:scale-110" src="' + safeText(item.cover) + '" alt="' + safeText(item.title) + '" loading="lazy"><span class="absolute top-2 left-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full">' + safeText(item.type) + '</span></div>' +
        '<div class="p-4"><h2 class="font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors">' + safeText(item.title) + '</h2><p class="text-sm text-gray-600 line-clamp-2 mb-2">' + safeText(item.oneLine) + '</p><p class="text-xs text-gray-500">' + safeText(item.year) + ' · ' + safeText(item.region) + ' · ' + safeText(item.genre) + '</p></div>' +
        '</a></article>';
    }).join('');
    if (searchEmpty) {
      searchEmpty.hidden = matches.length !== 0;
    }
  }
});
