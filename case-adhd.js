(function () {
  'use strict';

  document.body.classList.add('adhd-js');

  var DATA = {
    source: {
      analysis: 'adhd_nsduh_portfolio_analysis.Rmd / model_results.csv',
      codebook: '2023 NSDUH Public Use File Codebook v2, AGE3 p.8 (PDF p.46)',
      dag: 'FINAL (1).pdf, Figure 2, manuscript p.21'
    },
    hero: { analyticN: 56609, interactionP: 0.0042187009175598 },
    age3: [
      {code:1,label:'12–13',noUse:2.88338660053406,use:2.02738991270619},
      {code:2,label:'14–15',noUse:3.19240375097582,use:3.17856326207424},
      {code:3,label:'16–17',noUse:3.05809894784803,use:3.83952807512663},
      {code:4,label:'18–20',noUse:4.10865592595762,use:6.8983077853808},
      {code:5,label:'21–23',noUse:4.49020947031913,use:8.89536300618309},
      {code:6,label:'24–25',noUse:2.93148787486448,use:5.91914249092301},
      {code:7,label:'26–29',noUse:5.8939135901145,use:13.6406872566848},
      {code:8,label:'30–34',noUse:7.64327531881971,use:13.9447113040253},
      {code:9,label:'35–49',noUse:22.3702165149208,use:28.307910362411},
      {code:10,label:'50–64',noUse:22.345309373178,use:9.35161668483641},
      {code:11,label:'65+',noUse:21.0830426324677,use:3.99677985964858}
    ],
    models: [
      {name:'Current smoking',n:56609,crude:{est:1.99535751562766,lo:1.72479377198512,hi:2.30836386346029},adjusted:{est:2.07572379167943,lo:1.78051168740105,hi:2.41988260444006},p:3.10232744286669e-10},
      {name:'Nicotine dependence',n:56660,crude:{est:1.66787241322792,lo:1.37048863250437,hi:2.02978581567903},adjusted:{est:1.7754866063458,lo:1.44534931706519,hi:2.18103170776337},p:6.88675018723401e-6},
      {name:'Ever-smokers only',n:24293,crude:{est:1.44684546739156,lo:1.23974024350371,hi:1.68854872420316},adjusted:{est:1.46400851251853,lo:1.23942876437219,hi:1.72928125144197},p:0.000105423333618332},
      {name:'Ages 12–25',n:25104,crude:{est:3.41659618620258,lo:2.85027902173674,hi:4.09543395946595},adjusted:{est:2.85125878566994,lo:2.33894869254765,hi:3.47578238409538},p:4.57848942626836e-12}
    ],
    ages: [
      {band:'12–17',n:11543,est:3.0920098181037,lo:1.74925997461446,hi:5.46546817168031,note:'The interval indicates substantial uncertainty around this estimate.'},
      {band:'18–25',n:13561,est:3.12095371216411,lo:2.50234343337463,hi:3.892492111019,note:'The estimate is elevated, with a comparatively tighter interval on the log-OR scale.'},
      {band:'26–34',n:9164,est:1.73683266255531,lo:1.314951581408,hi:2.29406750816553,note:'The association is smaller than in the two youngest groups.'},
      {band:'35–49',n:12337,est:1.98028039969181,lo:1.53938166687127,hi:2.54745820727737,note:'The estimate remains above the null in this age band.'},
      {band:'50+',n:10004,est:2.11316602466487,lo:1.33888502541974,hi:3.33521591698884,note:'The interval indicates substantial uncertainty around this estimate.'}
    ],
    exploratory: {
      ageFirst:[{label:'No past-year use',n:22156,q1:14,median:16,q3:18},{label:'Past-year use',n:2137,q1:13,median:16,q3:18}],
      intensity:[{label:'No past-year use',n:6032,median:10.5},{label:'Past-year use',n:789,median:10.5}]
    }
  };

  window.ADHD_CASE_DATA = DATA;
  var fmt = function (v) { return Number(v).toFixed(2); };
  var pct = function (v, min, max) { return ((Math.log(v)-Math.log(min))/(Math.log(max)-Math.log(min))*100); };

  function renderAge3() {
    var host = document.getElementById('age3-chart');
    if (!host) return;
    var oldNo = DATA.age3.slice(8).reduce(function(s,d){return s+d.noUse;},0);
    var oldUse = DATA.age3.slice(8).reduce(function(s,d){return s+d.use;},0);
    var bars = DATA.age3.map(function(d){
      return '<div class="age3-group" tabindex="0" aria-label="'+d.label+', AGE3 '+d.code+': no past-year use '+d.noUse.toFixed(1)+' percent; past-year use '+d.use.toFixed(1)+' percent" data-tooltip="'+d.label+' · AGE3 '+d.code+' · No use '+d.noUse.toFixed(1)+'% · Past-year use '+d.use.toFixed(1)+'%"><i class="age3-bar" style="--v:'+d.noUse+'"></i><i class="age3-bar exposed" style="--v:'+d.use+'"></i></div>';
    }).join('');
    var labels = DATA.age3.map(function(d){return '<span>'+d.label+'<br><b>'+d.code+'</b></span>';}).join('');
    var rows = DATA.age3.map(function(d){return '<tr><td>'+d.label+' (AGE3 '+d.code+')</td><td>'+d.noUse.toFixed(1)+'%</td><td>'+d.use.toFixed(1)+'%</td></tr>';}).join('');
    host.innerHTML = '<div class="age3-scroll" role="group" aria-label="Weighted age distribution within each exposure group; scroll horizontally on small screens"><div class="age3-chart"><div class="age3-older"><b>35+ · '+oldNo.toFixed(1)+'% vs '+oldUse.toFixed(1)+'%</b></div><div class="age3-bars">'+bars+'</div><div class="age3-labels">'+labels+'</div></div></div><div class="chart-legend"><span><i class="legend-swatch"></i>No past-year use</span><span><i class="legend-swatch exposed"></i>Past-year use</span></div><p class="fine-note">Y-axis: weighted % within each exposure group. Labels show age band and AGE3 code. Shaded region marks ages 35+ (codes 9–11).</p><details><summary>View accessible data table</summary><div class="data-table-wrap"><table class="compact-data"><thead><tr><th>Age band</th><th>No past-year use</th><th>Past-year use</th></tr></thead><tbody>'+rows+'</tbody></table></div></details>';
  }

  function renderForest(state) {
    var host = document.getElementById('forest-chart');
    if (!host) return;
    var min=0.8,max=5.6,nullPos=pct(1,min,max),ticks=[1,2,3,4,5];
    var rows=DATA.models.map(function(d){var x=d[state];return '<div class="forest-row-new"><span class="forest-name">'+d.name+'</span><div class="forest-plot-area"><i class="forest-grid" style="--null:'+nullPos+'%"></i><i class="forest-ci-new" style="--lo:'+pct(x.lo,min,max)+'%;--hi:'+pct(x.hi,min,max)+'%"></i><i class="forest-dot-new" style="--est:'+pct(x.est,min,max)+'%"></i></div><span class="forest-text">'+(state==='adjusted'?'aOR ':'OR ')+fmt(x.est)+' ('+fmt(x.lo)+'–'+fmt(x.hi)+')</span></div>';}).join('');
    var tickHtml=ticks.map(function(t){return '<span style="left:'+pct(t,min,max)+'%">'+t+'</span>';}).join('');
    host.innerHTML='<div class="forest-responsive" role="img" aria-label="'+(state==='adjusted'?'Adjusted':'Crude')+' odds ratios and 95 percent confidence intervals on a log scale"><div class="forest-chart">'+rows+'<div class="forest-axis-new"><span></span><div><div class="forest-ticks-new">'+tickHtml+'</div><div class="forest-axis-title">'+(state==='adjusted'?'Adjusted odds ratio':'Crude odds ratio')+' · log scale</div></div><span></span></div></div></div>';
  }

  function renderModelTable() {
    var body=document.querySelector('#model-results-table tbody');
    if (!body) return;
    body.innerHTML=DATA.models.map(function(d){return '<tr><td>'+d.name+'</td><td class="num">'+fmt(d.crude.est)+' ('+fmt(d.crude.lo)+'–'+fmt(d.crude.hi)+')</td><td class="num">'+fmt(d.adjusted.est)+' ('+fmt(d.adjusted.lo)+'–'+fmt(d.adjusted.hi)+')</td><td class="num">&lt;.001</td></tr>';}).join('');
  }

  var pinnedAge=null;
  function renderAgeDetail(d) {
    var detail=document.getElementById('age-detail'); if(!detail)return;
    detail.innerHTML='<span class="abstract-label">Age '+d.band+'</span><strong>aOR '+fmt(d.est)+'</strong><p>95% CI '+fmt(d.lo)+'–'+fmt(d.hi)+'</p><p>'+d.note+'</p><p>Unweighted analytic n: '+d.n.toLocaleString('en-US')+'. The joint interaction test does not establish pairwise differences between age bands.</p>';
  }
  function renderAges() {
    var host=document.getElementById('age-interaction-chart');if(!host)return;
    var min=.8,max=6,nullPos=pct(1,min,max);
    host.innerHTML=DATA.ages.map(function(d,i){return '<button class="age-hit '+(i<2?'youth':'')+'" data-age="'+i+'" aria-pressed="false"><span>'+d.band+'</span><span class="age-mini-track" style="--null:'+nullPos+'%"><i class="age-mini-ci" style="--lo:'+pct(d.lo,min,max)+'%;--hi:'+pct(d.hi,min,max)+'%"></i><i class="age-mini-dot" style="--est:'+pct(d.est,min,max)+'%"></i></span><span>aOR '+fmt(d.est)+' ('+fmt(d.lo)+'–'+fmt(d.hi)+')</span></button>';}).join('')+'<p class="fine-note">Adjusted OR, log scale; vertical reference marks OR=1. Hover/focus previews; click/tap pins.</p>';
    var buttons=[].slice.call(host.querySelectorAll('.age-hit'));
    buttons.forEach(function(btn){var d=DATA.ages[Number(btn.dataset.age)];btn.addEventListener('mouseenter',function(){if(pinnedAge===null)renderAgeDetail(d);});btn.addEventListener('focus',function(){if(pinnedAge===null)renderAgeDetail(d);});btn.addEventListener('click',function(){var i=Number(btn.dataset.age);pinnedAge=pinnedAge===i?null:i;buttons.forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.dataset.age)===pinnedAge));});renderAgeDetail(pinnedAge===null?DATA.ages[0]:DATA.ages[pinnedAge]);});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pinnedAge!==null){pinnedAge=null;buttons.forEach(function(b){b.setAttribute('aria-pressed','false');});renderAgeDetail(DATA.ages[0]);}});
    renderAgeDetail(DATA.ages[0]);
  }

  function renderExploratory() {
    var ageHost=document.getElementById('age-first-glyph');
    if(ageHost){var min=10,max=20;var rows=DATA.exploratory.ageFirst.map(function(d){var p=function(v){return((v-min)/(max-min)*100)};return '<div class="iqr-row"><span>'+d.label+'</span><div class="iqr-axis"><i class="iqr-range" style="--lo:'+p(d.q1)+'%;--hi:'+p(d.q3)+'%"></i><i class="iqr-median" style="--med:'+p(d.median)+'%"></i></div></div>';}).join('');ageHost.innerHTML='<div class="iqr-glyph">'+rows+'<div class="iqr-scale"><span>10</span><span>15</span><span>20 years</span></div><p class="fine-note">Line: interquartile range (25th–75th percentile); dot: weighted median. Ever-smokers with valid imputation-revised initiation age; unweighted n=22,156 and 2,137.</p></div>';}
    var intensity=document.getElementById('intensity-glyph');if(intensity){intensity.innerHTML='<div class="median-only"><span>No past-year use</span><div class="median-track"><i class="median-dot"></i></div><span>Past-year use</span><div class="median-track"><i class="median-dot"></i></div></div><p class="fine-note">Same observed weighted median: 10.5 cigarettes per smoking day. Current smokers with valid CIGAVGD; unweighted n=6,032 and 789. No IQR is shown because it was not retained for this display.</p>';}
  }

  function initTabs() {
    var tabs=[].slice.call(document.querySelectorAll('.analysis-toggle [role=tab]'));
    tabs.forEach(function(tab,i){tab.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length].click();tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length].focus();}});});
  }

  function initDag() {
    var buttons=[].slice.call(document.querySelectorAll('[data-dag-mode]'));var copy=document.getElementById('dag-copy');
    var messages={core:'Core relationship shown. The arrow represents the study’s conceptual exposure-to-outcome hypothesis, not a demonstrated causal effect.',adjustment:'Adds the measured adjustment set from the manuscript DAG: age, sex, race/ethnicity and education.',residual:'Adds unmeasured or incompletely measured constructs from the manuscript DAG: ADHD_true, mental health and SES.'};
    buttons.forEach(function(btn){btn.addEventListener('click',function(){var mode=btn.dataset.dagMode;buttons.forEach(function(b){b.setAttribute('aria-pressed',String(b===btn));});document.querySelectorAll('[data-dag-layer]').forEach(function(el){var layer=el.dataset.dagLayer;el.hidden=mode==='core'?layer!=='core':mode==='adjustment'?layer==='residual':false;});copy.textContent=messages[mode];});});
  }

  document.addEventListener('DOMContentLoaded',function(){
    renderAge3();renderForest('adjusted');renderModelTable();renderAges();renderExploratory();initTabs();initDag();
    var forestButtons=[].slice.call(document.querySelectorAll('[data-forest-mode]'));
    forestButtons.forEach(function(btn){btn.addEventListener('click',function(){forestButtons.forEach(function(b){b.setAttribute('aria-pressed',String(b===btn));});renderForest(btn.dataset.forestMode);});});
    var p=document.querySelector('[data-bind=interaction-p]');if(p)p.textContent='p = '+DATA.hero.interactionP.toFixed(4).replace(/^0/,'');
  });
})();
