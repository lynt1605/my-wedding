/* Bảng màu dùng chung cho thiệp online và thiệp in.
   Chọn bảng màu: đổi `theme` trong khối cấu hình của mỗi thiệp, hoặc thêm #mau-2 / ?mau=2 vào link để xem thử. */
window.THEMES = [
  { name: 'Rừng thông & Rượu vang', note: 'Xanh thông đậm của bộ ảnh ngoài trời, điểm đỏ rượu vang của bó hoa và cà vạt. Ấm, sâu, có chiều sâu.',
    c: { forest: '#26331F', forest2: '#1A2416', forest3: '#3A4A2C', leaf: '#60772B', gold: '#8A2E3B', champagne: '#D3B49A',
         ivory: '#FAF6EC', paper: '#FFFCF4', mist: '#EEF0E3', line: '#DDD3BE', ink: '#1E241A', ink2: '#3A4232', muted: '#5F6655', pageBg: '#E3E6D6', onDark: '#FBF4E6' } },
  { name: 'Ngà & Burgundy', note: 'Nền ngà như màu váy cưới, chữ và mảng đậm màu đỏ burgundy của hoa cầm tay. Sáng, nữ tính, sang.',
    c: { forest: '#5B1F2A', forest2: '#45161F', forest3: '#76313D', leaf: '#60772B', gold: '#A8823F', champagne: '#DCC39A',
         ivory: '#FAF5EA', paper: '#FFFCF5', mist: '#F3EBDD', line: '#E2D4BC', ink: '#2B1A1C', ink2: '#4A3336', muted: '#6E5A5C', pageBg: '#EDE4D6', onDark: '#FFF6EA' } },
  { name: 'Xám sương & Mận', note: 'Lấy từ bộ ảnh studio: nền xám sáng, hoa tím mận và hồng đất. Hiện đại, trầm, rất "editorial".',
    c: { forest: '#432C38', forest2: '#33212B', forest3: '#5A3C4B', leaf: '#7C8A68', gold: '#9A5A6A', champagne: '#D2B7BD',
         ivory: '#F5F4F1', paper: '#FFFFFD', mist: '#E8E7E3', line: '#D6D3CD', ink: '#211C1E', ink2: '#423A3D', muted: '#6A6265', pageBg: '#DCDBD7', onDark: '#FAF6F4' } },
  { name: 'Cỏ non & Hồng đất', note: 'Xanh cỏ tươi làm chủ đạo, hồng đất của hoa làm điểm nhấn. Tươi, trẻ, đúng không khí ngoài trời.',
    c: { forest: '#3B5320', forest2: '#2C3F17', forest3: '#4F6A2E', leaf: '#6E8C34', gold: '#A0525A', champagne: '#E2BDB4',
         ivory: '#FBF8F1', paper: '#FFFDF8', mist: '#EEF2E2', line: '#DCD8C4', ink: '#1F2617', ink2: '#3B4530', muted: '#5E6852', pageBg: '#E2E8D3', onDark: '#FFF9F1' } },
  { name: 'Rừng sương', note: 'Xanh thông, xám trời mưa sương, chút đỏ vang thật nhỏ. Tĩnh, nhẹ, giống ảnh hai bạn dưới ô.',
    c: { forest: '#2F3D35', forest2: '#232E28', forest3: '#43554A', leaf: '#5F7A4A', gold: '#7B3A49', champagne: '#C3CCCB',
         ivory: '#F4F6F5', paper: '#FFFFFF', mist: '#E3E9EA', line: '#D3DAD9', ink: '#1C2420', ink2: '#38433D', muted: '#5D6862', pageBg: '#D9E1E2', onDark: '#F6F8F7' } },
  { name: 'Tuxedo & Ngà', note: 'Đen của bộ vest, ngà của váy, đỏ vang làm điểm nhấn. Tương phản mạnh, trang trọng, hợp tiệc tối.',
    c: { forest: '#1E1E1C', forest2: '#121211', forest3: '#34332F', leaf: '#5E7A32', gold: '#8A2E3B', champagne: '#C9B28A',
         ivory: '#F7F2E6', paper: '#FFFCF4', mist: '#ECE6D8', line: '#DCD2BE', ink: '#1A1A18', ink2: '#3A3833', muted: '#625F57', pageBg: '#E4DFD2', onDark: '#FAF5EA' } },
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
