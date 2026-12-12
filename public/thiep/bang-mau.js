/* Bảng màu dùng chung cho thiệp online và thiệp in.
   Chọn bảng màu: đổi `theme` trong khối cấu hình của mỗi thiệp, hoặc thêm #mau-2 / ?mau=2 vào link để xem thử. */
window.THEMES = [
  { name: 'Rêu & Champagne', note: 'Bản hiện tại. Xanh rêu đậm, vàng champagne, nền ngà. Trầm, cổ điển, đồng bộ với màn hình LED.',
    c: { forest: '#2F4A3D', forest2: '#24392F', forest3: '#3C5C4B', leaf: '#6F9A55', gold: '#A8823F', champagne: '#D8C08E',
         ivory: '#FBF8F2', paper: '#FFFDF8', mist: '#EEF2E6', line: '#D8CFBD', ink: '#1F2A24', ink2: '#3D4A41', muted: '#5E6B60', pageBg: '#E7ECDF', onDark: '#FFF8EA' } },
  { name: 'Ô liu & Kem bơ', note: 'Xanh ô liu ấm, vàng bơ, nền kem. Ấm và mộc, hợp ảnh nắng chiều trên cỏ.',
    c: { forest: '#4A5530', forest2: '#3A4325', forest3: '#5C6A3C', leaf: '#8FA352', gold: '#A98A3A', champagne: '#E2CC8E',
         ivory: '#FBF7EA', paper: '#FFFCF2', mist: '#F1EEDA', line: '#DED3B4', ink: '#2A2C1E', ink2: '#45482F', muted: '#686A52', pageBg: '#ECE8D6', onDark: '#FFF9E8' } },
  { name: 'Lá non & Trắng', note: 'Xanh lá tươi, trắng tinh, chút vàng nhạt. Trong trẻo, nhiều ánh sáng, gần nhất với màu cỏ trong ảnh.',
    c: { forest: '#35663A', forest2: '#29512E', forest3: '#4A7E4C', leaf: '#7DB462', gold: '#9A8A48', champagne: '#D6CE98',
         ivory: '#FFFFFF', paper: '#FFFFFF', mist: '#EEF6E8', line: '#D7E2CF', ink: '#1E2B1F', ink2: '#38483A', muted: '#5A6B5C', pageBg: '#E4EEDC', onDark: '#FFFFFF' } },
  { name: 'Xô thơm & Hồng đất', note: 'Xanh xô thơm dịu, điểm hồng đất và hồng phấn. Lãng mạn, mềm, tôn da và váy cưới.',
    c: { forest: '#41584A', forest2: '#33463B', forest3: '#55705F', leaf: '#8FAE8C', gold: '#B0705F', champagne: '#E6B9A9',
         ivory: '#FBF6F2', paper: '#FFFBF8', mist: '#F3E9E4', line: '#E2D1C8', ink: '#2A2624', ink2: '#4A3F3B', muted: '#6E625D', pageBg: '#EDE3DD', onDark: '#FFF6F1' } },
  { name: 'Lục bảo & Đồng', note: 'Xanh lục bảo sâu, ánh đồng. Sang trọng, tương phản mạnh, hợp tiệc tối ở sảnh lớn.',
    c: { forest: '#1D4535', forest2: '#143428', forest3: '#2A5A46', leaf: '#5E9A6A', gold: '#A86E32', champagne: '#DDA868',
         ivory: '#F8F3E8', paper: '#FFFBF3', mist: '#E6EEE6', line: '#D6C9AE', ink: '#16221C', ink2: '#2F3F36', muted: '#56665C', pageBg: '#DCE6DE', onDark: '#FFF6E6' } },
  { name: 'Khuynh diệp & Sương', note: 'Xanh xám khuynh diệp, trắng sương, be nhạt. Tối giản, hiện đại, nhẹ nhàng.',
    c: { forest: '#455F5A', forest2: '#364B47', forest3: '#58756F', leaf: '#8DAAA0', gold: '#8F8064', champagne: '#CDC2A4',
         ivory: '#F7F7F3', paper: '#FFFFFD', mist: '#E8EEEB', line: '#D5D8CF', ink: '#1F2625', ink2: '#3B4644', muted: '#5F6B68', pageBg: '#E2E8E5', onDark: '#FAFAF5' } },
];
window.applyTheme = function (fallback) {
  var m = (location.hash.match(/mau-(\d)/) || location.search.match(/mau=(\d)/) || [])[1];
  var i = Math.min(Math.max((+m || fallback || 1) - 1, 0), THEMES.length - 1), c = THEMES[i].c, s = document.documentElement.style;
  var map = { forest: 'forest', forest2: 'forest-2', forest3: 'forest-3', leaf: 'leaf', gold: 'gold', champagne: 'champagne', ivory: 'ivory', paper: 'paper',
    mist: 'mist', line: 'line', ink: 'ink', ink2: 'ink-2', muted: 'muted', pageBg: 'page-bg', onDark: 'on-dark' };
  Object.keys(map).forEach(function (k) { s.setProperty('--' + map[k], c[k]); });
  var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = c.forest;
  if (!window.__themeListen) { window.__themeListen = true; addEventListener('hashchange', function () { applyTheme(fallback); }); }
  return i + 1;
};
