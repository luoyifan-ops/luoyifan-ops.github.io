document.addEventListener('DOMContentLoaded', function () {
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = Array.from(document.querySelectorAll('.case-reveal'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  document.querySelectorAll('.disclosure').forEach(function (button) {
    button.addEventListener('click', function () {
      var panel = button.nextElementSibling;
      var open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      button.querySelector('span').textContent = open ? '+' : '−';
      panel.hidden = open;
    });
  });

  var tabButtons = Array.from(document.querySelectorAll('.demo-tabs [role="tab"]'));
  tabButtons.forEach(function (button, index) {
    button.addEventListener('click', function () { selectTab(index); });
    button.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      var next = event.key === 'ArrowRight' ? (index + 1) % tabButtons.length : (index - 1 + tabButtons.length) % tabButtons.length;
      selectTab(next);
      tabButtons[next].focus();
    });
  });
  function selectTab(index) {
    tabButtons.forEach(function (button, i) {
      var selected = i === index;
      button.setAttribute('aria-selected', String(selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    });
  }

  var select = document.getElementById('community-select');
  var summaryTarget = document.getElementById('summary-metrics');
  fetch('scheme-b-d3/data/community_summary.csv').then(function (response) {
    if (!response.ok) throw new Error('Summary data unavailable');
    return response.text();
  }).then(function (text) {
    var lines = text.trim().split(/\r?\n/);
    var headers = lines.shift().split(',');
    var data = lines.map(function (line) {
      var values = line.split(',');
      return headers.reduce(function (row, header, i) { row[header] = values[i]; return row; }, {});
    });
    data.forEach(function (row) {
      var option = document.createElement('option');
      option.value = row.subreddit;
      option.textContent = row.subreddit;
      select.appendChild(option);
    });
    function renderSummary() {
      var row = data.find(function (item) { return item.subreddit === select.value; }) || data[0];
      summaryTarget.innerHTML =
        '<span>Post count<strong>' + Number(row.total_posts).toLocaleString('en-US') + '</strong></span>' +
        '<span>Average Reddit score<strong>' + Number(row.avg_reddit_score).toFixed(2) + '</strong></span>' +
        '<span>Average sentiment<strong>' + Number(row.avg_sentiment).toFixed(3) + '</strong></span>' +
        '<span>Negative posts<strong>' + Number(row.pct_negative).toFixed(1) + '%</strong></span>';
    }
    select.addEventListener('change', renderSummary);
    renderSummary();
  }).catch(function () {
    summaryTarget.textContent = 'Summary data could not be loaded.';
  });

  var sections = Array.from(document.querySelectorAll('.case-observed[id]'));
  var links = Array.from(document.querySelectorAll('.case-rail a'));
  var rail = document.querySelector('.case-rail');
  var queued = false;
  function updateRail() {
    queued = false;
    var midpoint = window.scrollY + window.innerHeight * .45;
    var active = 0;
    sections.forEach(function (section, index) { if (section.offsetTop <= midpoint) active = index; });
    links.forEach(function (link, index) {
      link.classList.toggle('active', index === active);
      link.classList.toggle('complete', index < active);
      if (index === active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
    if (rail && links.length > 1) rail.style.setProperty('--case-progress', (active / (links.length - 1) * 100) + '%');
  }
  function queueRail() { if (!queued) { queued = true; requestAnimationFrame(updateRail); } }
  updateRail();
  window.addEventListener('scroll', queueRail, { passive: true });
  window.addEventListener('resize', queueRail);
});
