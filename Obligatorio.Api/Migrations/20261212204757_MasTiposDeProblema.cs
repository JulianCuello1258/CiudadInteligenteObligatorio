using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Obligatorio.Api.Migrations
{
    /// <inheritdoc />
    public partial class MasTiposDeProblema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 8,
                column: "Nombre",
                value: "Baldosas levantadas");

            migrationBuilder.InsertData(
                table: "TiposProblema",
                columns: new[] { "Id", "CategoriaId", "Nombre" },
                values: new object[,]
                {
                    { 15, 1, "Luz encendida de día" },
                    { 16, 1, "Luz intermitente" },
                    { 17, 1, "Poste de luz dañado" },
                    { 18, 1, "Zona sin alumbrado" },
                    { 19, 2, "Pavimento hundido" },
                    { 20, 2, "Tapa de saneamiento rota o faltante" },
                    { 21, 2, "Desagüe o cuneta tapada" },
                    { 22, 2, "Calle de tierra en mal estado" },
                    { 23, 3, "Basural en terreno baldío" },
                    { 24, 3, "Contenedor roto" },
                    { 25, 3, "Restos de poda sin levantar" },
                    { 26, 3, "Animal muerto en la vía pública" },
                    { 27, 4, "Raíces de árbol que rompen la vereda" },
                    { 28, 4, "Rampa de accesibilidad dañada o faltante" },
                    { 29, 4, "Pozo en la vereda" },
                    { 30, 4, "Vereda obstruida" },
                    { 31, 5, "Cable cortado" },
                    { 32, 5, "Cables enredados en árboles" },
                    { 33, 5, "Tablero o caja eléctrica abierta" },
                    { 34, 5, "Chispas o cortocircuito" },
                    { 35, 6, "Pasto alto o maleza" },
                    { 36, 6, "Rama con riesgo de caída" },
                    { 37, 6, "Grafitis o vandalismo" },
                    { 38, 6, "Fuente o bebedero roto" },
                    { 39, 7, "Semáforo intermitente o desfasado" },
                    { 40, 7, "Señal faltante" },
                    { 41, 7, "Senda peatonal despintada" },
                    { 42, 7, "Lomo de burro dañado" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 15);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 17);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 18);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 19);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 22);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 23);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 24);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 25);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 26);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 27);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 28);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 29);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 30);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 31);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 32);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 33);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 34);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 35);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 36);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 37);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 38);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 39);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 40);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 41);

            migrationBuilder.DeleteData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 42);

            migrationBuilder.UpdateData(
                table: "TiposProblema",
                keyColumn: "Id",
                keyValue: 8,
                column: "Nombre",
                value: "Baldosas levantadas por raíces");
        }
    }
}
