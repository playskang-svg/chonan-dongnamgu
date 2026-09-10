// Mobile navigation toggle
var btn = document.getElementById('menuToggle');
var nav = document.getElementById('navLinks');
if (btn && nav) {
  btn.addEventListener('click', function(){
    var open = nav.getAttribute('data-open') === 'true';
    nav.setAttribute('data-open', String(!open));
    btn.setAttribute('aria-expanded', String(!open));
  });
  nav.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){
      nav.setAttribute('data-open', 'false');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Tree 구조 (액자식 구성) 동네별 동적 렌더러
(function initDongTree() {
  var frame = document.getElementById('dongTreeFrame');
  if (!frame) return; // dong.html이 아니면 종료

  function getQueryDong() {
    var params = new URLSearchParams(window.location.search);
    return params.get('name') || params.get('dong') || '신방동';
  }

  function renderDong(dongName) {
    if (!window.CHEONAN_DONG_DATA) return;

    var name = dongName ? dongName.trim() : getQueryDong();
    var data = window.CHEONAN_DONG_DATA[name] || window.CHEONAN_DONG_DATA['신방동'];
    if (!data) return;

    // 브레드크럼 업데이트
    var bcDistrict = document.getElementById('bcDistrict');
    var bcDong = document.getElementById('bcDong');
    if (bcDistrict) bcDistrict.textContent = data.district;
    if (bcDong) bcDong.textContent = data.name;

    // 외부 액자 헤더 업데이트
    var dongBadge = document.getElementById('dongBadge');
    var dongTitle = document.getElementById('dongTitle');
    var dongTagline = document.getElementById('dongTagline');
    var dongKeywords = document.getElementById('dongKeywords');

    if (dongBadge) {
      dongBadge.textContent = data.district + ' ' + (data.district === '서북구' ? '핫플·상권' : '도심·명소');
      dongBadge.className = 'dong-district-badge ' + (data.district === '서북구' ? 'seobuk' : 'dongnam');
    }
    if (dongTitle) dongTitle.textContent = data.name;
    if (dongTagline) dongTagline.textContent = data.tagline;

    if (dongKeywords && data.keywords) {
      dongKeywords.innerHTML = data.keywords.map(function(k) {
        return '<span class="chip">' + k + '</span>';
      }).join(' ');
    }

    // 1. 내부 액자 - 가볼만한곳 & 힐링 명소
    var placesList = document.getElementById('placesList');
    if (placesList && data.places) {
      placesList.innerHTML = data.places.map(function(p) {
        return '<li class="tree-item">' +
          '<div class="tree-item-dot"></div>' +
          '<div class="tree-item-body">' +
            '<span class="tree-item-name">' + p.name + '</span>' +
            '<span class="tree-item-desc">' + p.desc + '</span>' +
            (p.sub ? '<span class="tree-item-sub">' + p.sub + '</span>' : '') +
          '</div>' +
        '</li>';
      }).join('');
    }

    // 2. 내부 액자 - 네이버 평점 맛집 & 카페 + 네이버예약 바로가기
    var foodList = document.getElementById('foodList');
    if (foodList && data.food) {
      foodList.innerHTML = data.food.map(function(f) {
        var searchQuery = encodeURIComponent(f.name + ' ' + data.name + ' 천안');
        var naverMapUrl = 'https://map.naver.com/p/search/' + searchQuery;
        return '<li class="tree-item">' +
          '<div class="tree-item-dot"></div>' +
          '<div class="tree-item-body">' +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span class="tree-item-name">' + f.name + '</span>' +
              (f.score ? '<span style="font-size:11.5px;font-weight:700;color:var(--brick);background:rgba(184,80,48,0.1);padding:1px 6px;border-radius:999px;">★ ' + f.score + '</span>' : '') +
              '<a href="' + naverMapUrl + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:600;color:#03c75a;background:#eefbf3;padding:1px 7px;border-radius:4px;text-decoration:none;border:1px solid #b7e8ca;" title="네이버 예약 및 상세 평점">' +
                '네이버예약·지도' +
              '</a>' +
            '</div>' +
            '<span class="tree-item-desc">' + f.menu + '</span>' +
            (f.sub ? '<span class="tree-item-sub">' + f.sub + '</span>' : '') +
          '</div>' +
        '</li>';
      }).join('');
    }

    // 3. 내부 액자 - 숙소 & 교통
    var stayDesc = document.getElementById('stayDesc');
    if (stayDesc && data.stay) {
      stayDesc.textContent = data.stay;
    }

    // 4. 내부 액자 - 생활 & 상권
    var lifeDesc = document.getElementById('lifeDesc');
    if (lifeDesc && data.life) {
      lifeDesc.textContent = data.life;
    }

    // 사이드바 칩 활성화 (사용자 요청 빨간 테두리 적용)
    document.querySelectorAll('.dong-tags .chip').forEach(function(chip) {
      var chipDong = chip.getAttribute('data-dong') || chip.textContent.trim();
      if (chipDong === data.name) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });

    // 메타 타이틀 동적 변경
    document.title = '천안 ' + data.name + ' 가볼만한곳·맛집·숙소 Tree 가이드 | 천안놀러가';
  }

  // 데이터 로드 확인 및 초기 렌더링
  function tryRender() {
    if (window.CHEONAN_DONG_DATA) {
      renderDong();
    } else {
      setTimeout(tryRender, 50);
    }
  }
  tryRender();

  // 사이드바 동네 클릭 시 Tree 프레임 즉시 교체 (SPA 스타일 비동기 전환)
  document.querySelectorAll('.dong-tags .chip').forEach(function(chip) {
    chip.addEventListener('click', function(e) {
      var targetDong = this.getAttribute('data-dong') || this.textContent.trim();
      if (window.CHEONAN_DONG_DATA && window.CHEONAN_DONG_DATA[targetDong]) {
        e.preventDefault();
        var newUrl = '/dong?name=' + encodeURIComponent(targetDong);
        window.history.pushState({ dong: targetDong }, '', newUrl);
        renderDong(targetDong);

        // 모바일 환경일 경우 프레임 상단으로 스크롤 이동
        if (window.innerWidth < 880) {
          frame.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // 브라우저 뒤로가기/앞으로가기 지원
  window.addEventListener('popstate', function(e) {
    var dong = (e.state && e.state.dong) || getQueryDong();
    renderDong(dong);
  });
})();
