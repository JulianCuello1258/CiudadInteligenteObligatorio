window.mapaReporte = {
    mapa: null,
    marcador: null,

    iniciar: function (elementId, dotNetRef, lat, lng) {
        if (this.mapa) { this.destruir(); }
        this.mapa = L.map(elementId).setView([lat, lng], 13);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap'
        }).addTo(this.mapa);

        this.mapa.on('click', async (e) => {
            const { lat, lng } = e.latlng;
            if (this.marcador) {
                this.marcador.setLatLng(e.latlng);
            } else {
                this.marcador = L.marker(e.latlng).addTo(this.mapa);
            }
            await dotNetRef.invokeMethodAsync('UbicacionElegida', lat, lng);
        });
    },

    // Toma la ubicación del dispositivo (pide permiso) y pone el marcador ahí.
    // Después el usuario puede hacer clic en otro lugar para cambiarla.
    ubicarme: function (dotNetRef) {
        if (!navigator.geolocation || !this.mapa) {
            dotNetRef.invokeMethodAsync('SinUbicacion');
            return;
        }
        navigator.geolocation.getCurrentPosition(async (pos) => {
            if (!this.mapa) { return; }
            const latlng = L.latLng(pos.coords.latitude, pos.coords.longitude);
            if (this.marcador) {
                this.marcador.setLatLng(latlng);
            } else {
                this.marcador = L.marker(latlng).addTo(this.mapa);
            }
            this.mapa.setView(latlng, 17);
            await dotNetRef.invokeMethodAsync('UbicacionElegida', latlng.lat, latlng.lng);
        }, () => {
            dotNetRef.invokeMethodAsync('SinUbicacion');
        }, { enableHighAccuracy: true, timeout: 10000 });
    },

    direccion: async function (lat, lng) {
        try {
            const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const d = await r.json();
            return d.display_name || '';
        } catch { return ''; }
    },

    destruir: function () {
        if (this.mapa) { this.mapa.remove(); this.mapa = null; this.marcador = null; }
    }
};