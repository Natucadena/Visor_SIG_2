document.addEventListener("DOMContentLoaded", async function () {
  // 🎯 Centro aproximado basado en tus marcadores
  const latitud = 4.6275;
  const longitud = -74.0660;
  const zoom = 16;

  // Crear el mapa
  const map = L.map('map').setView([latitud, longitud], zoom);

  // Capa base OpenStreetMap
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);

  // 🔗 Ruta del archivo GPX
  const gpxUrl = 'Capa1.gpx';

  // ✅ Cargar el archivo GPX
  try {
    const response = await fetch(gpxUrl);
    if (!response.ok) {
      throw new Error(`Archivo no encontrado: ${response.status} ${response.statusText}`);
    }

    const gpxText = await response.text();
    if (gpxText.trim() === '') {
      throw new Error('El archivo GPX está vacío');
    }

    console.log('✅ Archivo GPX encontrado y leído correctamente');

    // Cargar el GPX en el mapa
    const gpxLayer = new L.GPX(gpxUrl, {
      async: true,
      marker_options: {
        startIconUrl: 'https://raw.githubusercontent.com/mpeterson2/leaflet-gpx/master/images/pin-icon-start.png',
        endIconUrl:   'https://raw.githubusercontent.com/mpeterson2/leaflet-gpx/master/images/pin-icon-end.png',
        shadowUrl:    'https://raw.githubusercontent.com/mpeterson2/leaflet-gpx/master/images/pin-shadow.png',
        iconSize: [25, 41],
        shadowSize: [41, 41],
      },
      polyline_options: {
        color: '#3F51B5',
        weight: 6,
        opacity: 0.85,
        lineCap: 'round'
      }
    });

    gpxLayer.on('loaded', function(e) {
      console.log('🎨 Ruta GPX cargada y mostrada');
      map.fitBounds(e.target.getBounds(), { padding: [30, 30] });

      // --- Extraer los waypoints del GPX ---
      const waypoints = e.target.get_waypoints();

      if (waypoints.length === 0) {
        alert('No se encontraron marcadores en el archivo GPX.');
        return;
      }

      // Asociar cada waypoint con su imagen correspondiente
      waypoints.forEach((wp, index) => {
        const imageNumber = index + 1;
        const imageUrl = `images/IMG${imageNumber}.jpg`;
        const markerTitle = wp.name || `Imagen ${imageNumber}`;

        // Crear marcador con imagen en popup
        L.marker([wp.latlng.lat, wp.latlng.lng])
          .addTo(map)
          .bindPopup(`
            <img src="${imageUrl}" alt="${markerTitle}" width="250" style="border-radius: 8px;">
            <br>
            <strong>${markerTitle}</strong>
            <p style="margin: 5px 0; font-size: 0.9em; color: #555;">
              Coordenadas: ${wp.latlng.lat.toFixed(6)}, ${wp.latlng.lng.toFixed(6)}
            </p>
          `);
      });

      console.log(`✅ ${waypoints.length} imágenes asociadas a marcadores del GPX`);
    });

    gpxLayer.on('error', function(e) {
      console.error('❌ Error al procesar el GPX:', e.message);
      alert('Error al cargar el archivo GPX. Revisa el formato o la ruta del archivo.');
    });

    gpxLayer.addTo(map);

  } catch (error) {
    console.error('🚨 Error al cargar Capa1.gpx:', error.message);
    alert(`No se pudo cargar el archivo GPX.\n\nDetalles:\n- Verifica que el archivo se llame "Capa1.gpx"\n- Que esté en la raíz de /docs/\n- Que las imágenes estén en /docs/images/\n\nError: ${error.message}`);
  }
});