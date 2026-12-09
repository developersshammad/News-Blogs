/* News & Blogs — enhancement layer */
$(function () {
  'use strict';
  var NB = window.NB; if (!NB) return;
  var A = NB.articles, params = new URLSearchParams(location.search);
  var cat = params.get('cat'), id = params.get('id'), isHome = !cat && !id;
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };

  /* theme */
  var theme = localStorage.getItem('nb_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  var setTheme = function (t) { theme = t; document.documentElement.setAttribute('data-theme', t); localStorage.setItem('nb_theme', t); $('#nb-theme').html('<i class="fa-solid fa-' + (t === 'dark' ? 'sun' : 'moon') + '"></i>'); };

  /* progress bar */
  $('body').prepend('<div id="nb-progress"></div>');
  $(window).on('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    $('#nb-progress').css('transform', 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')');
  });

  /* breaking ticker */
  var items = A.slice(0, 8).map(function (a) { return '<a href="article.html?id=' + a.id + '">' + esc(a.title) + '</a>'; }).join('');
  $('body').prepend('<div class="nb-ticker" aria-label="Latest headlines"><span class="label"><i class="fa-solid fa-circle"></i>Latest</span><div class="track">' + items + items + '</div></div>');

  /* navbar tools + active link */
  $('#navbarNav .navbar-nav').after('<div class="nb-tools"><button id="nb-theme" type="button" aria-label="Toggle dark mode"></button></div>');
  setTheme(theme);
  $('#nb-theme').on('click', function () { setTheme(theme === 'dark' ? 'light' : 'dark'); });
  $('.navbar-nav .nav-link').each(function () {
    var h = $(this).attr('href'); if ((cat && h.indexOf('cat=' + cat) > -1) || (isHome && h === 'index.html')) $(this).addClass('active');
  });
  if (!$('link[href*="font-awesome"]').length) $('head').append('<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">');
  $('head').append('<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">');

  /* home: hero + chips */
  if (isHome) {
    var f = A[0], s = A.slice(1, 3);
    var tile = function (a, cls) { return '<a class="' + cls + '" href="article.html?id=' + a.id + '"><img src="' + a.image + '" alt="" loading="eager" onerror="this.remove()"><div class="cap"><span class="cat-badge cat-' + a.category + '">' + a.category + '</span><h2>' + esc(a.title) + '</h2>' + (cls === 'main' ? '<p>' + esc(a.excerpt) + '</p>' : '') + '</div></a>'; };
    $('.container.my-5 > h1').first().text('Latest Stories').before('<div class="nb-hero rv">' + tile(f, 'main') + tile(s[0], 'side') + tile(s[1], 'side') + '</div>');
    var chips = ['all', 'technology', 'sports', 'health', 'travel', 'saved'];
    var label = { all: 'All', technology: 'Technology', sports: 'Sports', health: 'Health', travel: 'Travel', saved: '★ Saved' };
    $('.search-container').after('<div class="nb-chips" role="tablist">' + chips.map(function (c, i) { return '<button type="button" data-c="' + c + '" class="' + (i ? '' : 'on') + '">' + label[c] + '</button>'; }).join('') + '</div>');
    var apply = function (c) {
      $('.nb-chips button').removeClass('on').filter('[data-c="' + c + '"]').addClass('on');
      var saved = JSON.parse(localStorage.getItem('nb_saved') || '[]');
      NB.filter(c === 'all' ? null : c === 'saved' ? function (a) { return saved.indexOf(a.id) > -1; } : function (a) { return a.category === c; });
      if (c === 'saved' && !saved.length) $('#articles').html('<p class="text-center text-muted py-5">Nothing saved yet. Tap the bookmark on any story.</p>');
    };
    $('.nb-chips').on('click', 'button', function () { apply($(this).data('c')); });
    $(document).on('nb:saved', function () { if ($('.nb-chips .on').data('c') === 'saved') apply('saved'); });
    $('#search-input').after('<span class="nb-kbd">/</span>');
    $(document).on('keydown', function (e) { if (e.key === '/' && !$(e.target).is('input,textarea')) { e.preventDefault(); $('#search-input').focus(); } });
  }

  /* article page: reading time, share, related */
  if (id) {
    var a = A.filter(function (x) { return x.id == id; })[0];
    if (a) {
      var mins = Math.max(2, Math.round(a.content.split(/\s+/).length / 40));
      $('#article-date').after(' | <i class="fa-regular fa-clock"></i> ' + mins + ' min read');
      $('article .text-muted').first().html('By <strong>' + esc(a.author) + '</strong> | ' + a.date + ' | ' + '<span class="cat-badge cat-' + a.category + '">' + a.category + '</span> | <i class="fa-regular fa-clock"></i> ' + mins + ' min read');
      var url = encodeURIComponent(location.href), t = encodeURIComponent(a.title);
      $('#article-content').after('<div class="nb-share"><span class="text-muted">Share:</span><a target="_blank" rel="noopener" href="https://wa.me/?text=' + t + '%20' + url + '"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a><a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + t + '&url=' + url + '"><i class="fa-brands fa-x-twitter"></i> Post</a><button type="button" id="nb-copy"><i class="fa-regular fa-copy"></i> Copy link</button></div>');
      $(document).on('click', '#nb-copy', function () { navigator.clipboard && navigator.clipboard.writeText(location.href); $(this).html('<i class="fa-solid fa-check"></i> Copied'); });
      var rel = A.filter(function (x) { return x.id !== a.id && x.category === a.category; }).concat(A.filter(function (x) { return x.id !== a.id && x.category !== a.category; })).slice(0, 3);
      $('article').after('<section class="nb-related"><h3>Keep reading</h3><div class="row">' + rel.map(function (r) {
        return '<div class="col-md-4 mb-4"><a href="article.html?id=' + r.id + '" class="card h-100 text-decoration-none"><div class="card-media"><img class="card-img-top" loading="lazy" src="' + r.image + '" alt="" onerror="this.removeAttribute(\'src\')"><span class="cat-badge cat-' + r.category + '">' + r.category + '</span></div><div class="card-body"><h5 class="card-title">' + esc(r.title) + '</h5><p class="card-text">' + esc(r.excerpt) + '</p></div></a></div>';
      }).join('') + '</div></section>');
    }
  }

  /* footer + newsletter */
  $('body').append('<footer class="nb-footer"><div class="container"><div class="row g-4"><div class="col-md-5"><h4>News &amp; Blogs</h4><p>Stories on technology, sports, health and travel, told clearly.</p></div><div class="col-md-3"><h4>Sections</h4><a href="category.html?cat=technology">Technology</a><a href="category.html?cat=sports">Sports</a><a href="category.html?cat=health">Health</a><a href="category.html?cat=travel">Travel</a></div><div class="col-md-4"><h4>Weekly digest</h4><form class="nb-news" id="nb-news"><input type="email" required placeholder="you@example.com" aria-label="Email"><button type="submit">Subscribe</button></form><div class="nb-note" id="nb-note" role="status"></div></div></div><div class="nb-copy"><span>&copy; ' + new Date().getFullYear() + ' News &amp; Blogs</span><span>Made with care</span></div></div></footer>');
  $('#nb-news').on('submit', function (e) { e.preventDefault(); localStorage.setItem('nb_sub', $(this).find('input').val()); $('#nb-note').text('Thanks! You are on the list.'); this.reset(); });

  /* reveal */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .1 });
    $('.rv,.nb-related,.nb-footer .col-md-5,.nb-footer .col-md-3,.nb-footer .col-md-4').addClass('rv').each(function () { io.observe(this); });
  }
});

/* image fallback */
document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&!t.dataset.fb){t.dataset.fb='1';t.src='img/fallback.svg';}},true);
