using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Obligatorio.Api.Migrations
{
    /// <inheritdoc />
    public partial class AdminInicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Usuarios",
                columns: new[] { "Id", "Activo", "Area", "Cargo", "Email", "FechaRegistro", "Nombre", "PasswordHash", "Rol" },
                values: new object[] { 6, true, "", "", "admin@ciudad.com", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Administrador", "AQAAAAIAAYagAAAAEPFouBRXUrGw+Lcd0phoTuhLtJbMY+oTkTlNmEeOQaEiJkdMvWwlWGej1LBXHsYqyw==", "Administrador" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Usuarios",
                keyColumn: "Id",
                keyValue: 6);
        }
    }
}
