using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Obligatorio.Api.Migrations
{
    /// <inheritdoc />
    public partial class IndicesReporteYCiudadanoPrueba : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Prioridad",
                table: "Reportes",
                type: "varchar(10)",
                maxLength: 10,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext");

            migrationBuilder.AlterColumn<string>(
                name: "Estado",
                table: "Reportes",
                type: "varchar(30)",
                maxLength: 30,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "longtext");

            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEKNrZBgwfZC10oQL85xP15VuMW7DoSPp+fO4SPOroCQlSRo4v2DCgQaejnZH3iyuCA==");

            migrationBuilder.CreateIndex(
                name: "IX_Reportes_Estado",
                table: "Reportes",
                column: "Estado");

            migrationBuilder.CreateIndex(
                name: "IX_Reportes_FechaRegistro",
                table: "Reportes",
                column: "FechaRegistro");

            migrationBuilder.CreateIndex(
                name: "IX_Reportes_Prioridad",
                table: "Reportes",
                column: "Prioridad");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Reportes_Estado",
                table: "Reportes");

            migrationBuilder.DropIndex(
                name: "IX_Reportes_FechaRegistro",
                table: "Reportes");

            migrationBuilder.DropIndex(
                name: "IX_Reportes_Prioridad",
                table: "Reportes");

            migrationBuilder.AlterColumn<string>(
                name: "Prioridad",
                table: "Reportes",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(10)",
                oldMaxLength: 10);

            migrationBuilder.AlterColumn<string>(
                name: "Estado",
                table: "Reportes",
                type: "longtext",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(30)",
                oldMaxLength: 30);

            migrationBuilder.UpdateData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "");
        }
    }
}
