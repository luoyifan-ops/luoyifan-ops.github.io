document.addEventListener('DOMContentLoaded', function () {
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var colors = { Anxiety:'#a84a43', Depression:'#456a78', Lonely:'#b5883e', MentalHealth:'#68825a', SuicideWatch:'#7a5f84' };
  function showLoadError(target) { if (target) target.innerHTML = '<p class="demo-error">Demo data could not be loaded.</p>'; }

  var reveals = Array.from(document.querySelectorAll('.case-reveal'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('visible'); });
    var workflow = document.querySelector('.workflow'); if (workflow) workflow.style.setProperty('--flow-progress', '100%');
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        if (entry.target.classList.contains('workflow')) entry.target.style.setProperty('--flow-progress', '100%');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold:.12, rootMargin:'0px 0px -6% 0px' });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  document.querySelectorAll('.disclosure').forEach(function (button) {
    button.addEventListener('click', function () {
      var panel=button.nextElementSibling, open=button.getAttribute('aria-expanded')==='true';
      button.setAttribute('aria-expanded',String(!open));
      button.childNodes[0].nodeValue=open?'View SQL ':'Hide SQL ';
      button.querySelector('span').textContent=open?'+':'−'; panel.hidden=open;
    });
  });

  var tabs=Array.from(document.querySelectorAll('.demo-tabs [role="tab"]'));
  function selectTab(index){tabs.forEach(function(button,i){var selected=i===index;button.setAttribute('aria-selected',String(selected));button.setAttribute('tabindex',selected?'0':'-1');document.getElementById(button.getAttribute('aria-controls')).hidden=!selected;});}
  tabs.forEach(function(button,index){button.addEventListener('click',function(){selectTab(index);});button.addEventListener('keydown',function(event){if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;event.preventDefault();var next=event.key==='ArrowRight'?(index+1)%tabs.length:(index-1+tabs.length)%tabs.length;selectTab(next);tabs[next].focus();});}); selectTab(0);

  var searchTarget=document.getElementById('search-result'), chipTarget=document.getElementById('keyword-chips');
  fetch('data/python_search_demo.json').then(function(response){if(!response.ok)throw new Error();return response.json();}).then(function(data){var keywords=Object.keys(data);keywords.forEach(function(keyword,index){var button=document.createElement('button');button.type='button';button.textContent=keyword;button.dataset.keyword=keyword;button.addEventListener('click',function(){renderSearch(keyword,data);});chipTarget.appendChild(button);if(index===0)button.classList.add('active');});renderSearch(keywords[0],data);}).catch(function(){showLoadError(searchTarget);});
  function renderSearch(keyword,data){var item=data[keyword];if(!item){searchTarget.innerHTML='<p>This demo includes only the suggested precomputed searches.</p>';return;}document.querySelectorAll('#keyword-chips button').forEach(function(button){button.classList.toggle('active',button.dataset.keyword===keyword);});var bars=Object.keys(item.community_distribution).map(function(community){var share=item.community_distribution[community];return '<span><em>'+community+'</em><i style="--share:'+share+'%;--community:'+colors[community]+'"></i><b>'+share.toFixed(1)+'%</b></span>';}).join('');searchTarget.innerHTML='<div class="search-kpis"><span>Matching posts<strong>'+item.matches.toLocaleString('en-US')+'</strong></span><span>Top community<strong>'+item.top_community+'</strong></span><span>Average / median score<strong>'+item.avg_reddit_score.toFixed(2)+' / '+item.median_reddit_score.toFixed(2)+'</strong></span></div><div class="distribution">'+bars+'</div>';}

  var select=document.getElementById('community-select'), summaryTarget=document.getElementById('summary-metrics');
  fetch('data/community_summary.csv').then(function(response){if(!response.ok)throw new Error();return response.text();}).then(function(text){var lines=text.trim().split(/\r?\n/),headers=lines.shift().split(',');var data=lines.map(function(line){var values=line.split(',');return headers.reduce(function(row,header,i){row[header]=values[i];return row;},{});});data.forEach(function(row){var option=document.createElement('option');option.value=row.subreddit;option.textContent=row.subreddit;select.appendChild(option);});function renderSummary(){var row=data.find(function(item){return item.subreddit===select.value;})||data[0];summaryTarget.style.setProperty('--community',colors[row.subreddit]);summaryTarget.innerHTML='<span>Post count<strong>'+Number(row.total_posts).toLocaleString('en-US')+'</strong></span><span>Average Reddit score<strong>'+Number(row.avg_reddit_score).toFixed(2)+'</strong></span><span>Average sentiment<strong>'+Number(row.avg_sentiment).toFixed(3)+'</strong></span><span>Negative posts<strong>'+Number(row.pct_negative).toFixed(1)+'%</strong></span>';}select.addEventListener('change',renderSummary);renderSummary();}).catch(function(){showLoadError(summaryTarget);});

  var networkFiles={shared_users:'data/network_shared_users.json',shared_keywords:'data/network_shared_keywords.json'},networkData={};
  Promise.all(Object.keys(networkFiles).map(function(mode){return fetch(networkFiles[mode]).then(function(response){if(!response.ok)throw new Error();return response.json();}).then(function(data){networkData[mode]=data;});})).then(function(){renderNetwork('shared_users');}).catch(function(){showLoadError(document.getElementById('network-viz'));});
  document.querySelectorAll('.network-controls button').forEach(function(button){button.addEventListener('click',function(){renderNetwork(button.dataset.network);});});
  function renderNetwork(mode){var data=networkData[mode];if(!data)return;document.querySelectorAll('.network-controls button').forEach(function(button){button.classList.toggle('active',button.dataset.network===mode);});var positions={Anxiety:[75,52],Depression:[225,42],Lonely:[150,115],MentalHealth:[58,185],SuicideWatch:[242,185]},maxWeight=Math.max.apply(null,data.edges.map(function(edge){return edge.weight;}));var edges=data.edges.map(function(edge,index){var a=positions[edge.source],b=positions[edge.target];return '<line tabindex="0" data-edge="'+index+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke-width="'+(1+edge.weight/maxWeight*4)+'"></line>';}).join('');var nodes=data.nodes.map(function(node){var p=positions[node.id];return '<g tabindex="0" data-node="'+node.id+'"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="12" fill="'+colors[node.id]+'"></circle><text x="'+p[0]+'" y="'+(p[1]+25)+'" text-anchor="middle">'+node.id+'</text></g>';}).join('');var target=document.getElementById('network-viz');target.innerHTML='<svg viewBox="0 0 300 225" role="img" aria-label="'+(mode==='shared_users'?'Shared user':'Shared keyword')+' overlap network">'+edges+nodes+'</svg><div class="network-detail">Select a node or edge for details.</div>';document.getElementById('network-metric').innerHTML='Network density <strong>'+data.density.toFixed(2)+'</strong> · '+data.edges.length+' connections';document.getElementById('network-note').textContent=data.method;var detail=target.querySelector('.network-detail');target.querySelectorAll('[data-edge]').forEach(function(line){function describe(){var edge=data.edges[Number(line.dataset.edge)];detail.textContent=edge.source+' ↔ '+edge.target+': '+edge.overlap.toLocaleString('en-US')+' shared '+(mode==='shared_users'?'authors':'unique tokens')+'; Jaccard '+edge.weight.toFixed(3)+'.';}line.addEventListener('mouseenter',describe);line.addEventListener('focus',describe);line.addEventListener('click',describe);});target.querySelectorAll('[data-node]').forEach(function(node){function choose(){var id=node.dataset.node;target.querySelectorAll('[data-node]').forEach(function(other){var connected=data.edges.some(function(e){return(e.source===id&&e.target===other.dataset.node)||(e.target===id&&e.source===other.dataset.node);});other.classList.toggle('faded',other.dataset.node!==id&&!connected);});detail.textContent=id+': degree centrality '+data.centrality[id].toFixed(2)+'.';}node.addEventListener('click',choose);node.addEventListener('focus',choose);});}

  var sections=Array.from(document.querySelectorAll('.case-observed[id]')),links=Array.from(document.querySelectorAll('.case-rail a')),rail=document.querySelector('.case-rail'),queued=false;
  function updateRail(){queued=false;var midpoint=window.scrollY+window.innerHeight*.45,active=0;sections.forEach(function(section,index){if(section.offsetTop<=midpoint)active=index;});links.forEach(function(link,index){link.classList.toggle('active',index===active);link.classList.toggle('complete',index<active);if(index===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});if(rail&&links.length>1)rail.style.setProperty('--case-progress',(active/(links.length-1)*100)+'%');}
  function queueRail(){if(!queued){queued=true;requestAnimationFrame(updateRail);}}updateRail();window.addEventListener('scroll',queueRail,{passive:true});window.addEventListener('resize',queueRail);
});
