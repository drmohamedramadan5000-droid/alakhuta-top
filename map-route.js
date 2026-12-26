/* Lazy Leaflet maps. Coordinates are authored only from MAP-FACTS; routes are opt-in. */
(function () {
  var cards = document.querySelectorAll('details.map-card');
  if (!cards.length) return;
  function init(d) {
    var el = d.querySelector('.map');
    if (!el || el.dataset.ready || !window.L) return;
    var pts;
    try { pts = JSON.parse(el.dataset.pts || '[]'); } catch (e) { return; }
    if (!pts || !pts.length) return;
    el.dataset.ready = '1';
    var map = L.map(el, { scrollWheelZoom: false, zoomControl: false, attributionControl: true });
    if (map.attributionControl) map.attributionControl.setPrefix('');
    L.control.zoom({ zoomInTitle: 'تكبير الخريطة', zoomOutTitle: 'تصغير الخريطة' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 12,
      attribution: 'خريطة الأساس: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">خريطة الشارع المفتوحة</a>'
    }).addTo(map);
    var pin = L.divIcon({ className: 'mc-pin-wrap', html: '<span class="mc-pin"></span>', iconSize: [16, 16], iconAnchor: [8, 8] });
    var lblTop = { permanent: true, direction: 'top', className: 'mc-lbl', offset: [0, -10] };
    var lblBot = { permanent: true, direction: 'bottom', className: 'mc-lbl', offset: [0, 10] };
    var latlngs = [];
    pts.forEach(function (p, i) {
      var ll = [p.lat, p.lon]; latlngs.push(ll);
      L.marker(ll, { icon: pin }).addTo(map).bindTooltip(p.n, i % 2 ? lblBot : lblTop).bindPopup(p.n);
    });
    var extras = [];
    try { extras = JSON.parse(el.dataset.extra || '[]'); } catch (e) { extras = []; }
    extras.forEach(function (p, i) {
      var ll = [p.lat, p.lon]; latlngs.push(ll);
      L.circleMarker(ll, { radius: 7, color: '#7a3b2a', weight: 2, fillColor: '#f3e6c8', fillOpacity: 1 })
        .addTo(map).bindTooltip(p.n, i % 2 ? lblTop : lblBot).bindPopup(p.n);
    });
    if (el.dataset.connect === 'true' && latlngs.length > 1) {
      L.polyline(latlngs, { color: '#8a6d2f', weight: 3, dashArray: '7 9', opacity: 0.9 }).addTo(map);
      var meters = 0;
      for (var i = 1; i < latlngs.length; i++) meters += L.latLng(latlngs[i - 1]).distanceTo(L.latLng(latlngs[i]));
      var out = document.getElementById(el.id + '-d');
      if (out) out.textContent = 'المسافة الجوية المباشرة بين النقاط: نحو ' + Math.round(meters / 1000) + ' كم، وليست مسافة طريق تاريخي.';
    }
    if (latlngs.length === 1) map.setView(latlngs[0], 11);
    else map.fitBounds(latlngs, { padding: [58, 50], maxZoom: 10 });
    setTimeout(function () { map.invalidateSize(); }, 60);
  }
  cards.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) init(d); });
    if (d.open) init(d);
  });
})();
