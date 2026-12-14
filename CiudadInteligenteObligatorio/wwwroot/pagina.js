// Ayudas generales de la página
window.pagina = {
    // Desplaza la pantalla hasta un elemento (por ejemplo, un cuadro de confirmación)
    mostrar: function (elemento) {
        if (elemento) {
            elemento.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }
};
