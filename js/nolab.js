// 실습 슬라이드를 뺀 판: 슬라이드 파일을 모두 읽은 뒤, 덱이 시작하기 전에 목록에서 뺀다
(function () {
  var drop = /^(c[1-4]-lab\d.*|c0-ready|c0-takeaway|c7-files)$/;
  var a = DECK.slides;
  for (var i = a.length - 1; i >= 0; i--) if (drop.test(a[i].id)) a.splice(i, 1);
})();
