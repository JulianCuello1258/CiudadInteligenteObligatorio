// Dictado por voz: usa el micrófono y el reconocimiento de voz del navegador
// (Chrome y Edge lo tienen; Firefox todavía no). Transcribe en español y le pasa el texto a Blazor.
window.dictado = {
    reconocimiento: null,

    disponible: function () {
        return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    },

    iniciar: function (dotNetRef) {
        const Clase = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Clase) { return false; }
        if (this.reconocimiento) { this.reconocimiento.stop(); }

        const r = new Clase();
        r.lang = 'es-UY';
        r.continuous = true;
        r.interimResults = false;

        r.onresult = (e) => {
            let texto = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
                if (e.results[i].isFinal) { texto += e.results[i][0].transcript; }
            }
            if (texto) { dotNetRef.invokeMethodAsync('TextoDictado', texto.trim()); }
        };
        r.onerror = (e) => { dotNetRef.invokeMethodAsync('DictadoTerminado', e.error || 'error'); };
        r.onend = () => { dotNetRef.invokeMethodAsync('DictadoTerminado', ''); };

        this.reconocimiento = r;
        r.start();
        return true;
    },

    detener: function () {
        if (this.reconocimiento) { this.reconocimiento.stop(); this.reconocimiento = null; }
    }
};
