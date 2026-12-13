using System;
using Microsoft.EntityFrameworkCore.Migrations;
using MySql.EntityFrameworkCore.Metadata;

#nullable disable

namespace Obligatorio.Api.Migrations
{
    /// <inheritdoc />
    public partial class ClavesDeIdempotencia : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "OperacionesIdempotentes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    UsuarioId = table.Column<int>(type: "int", nullable: false),
                    Clave = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: false),
                    CodigoEstado = table.Column<int>(type: "int", nullable: false),
                    Respuesta = table.Column<string>(type: "longtext", nullable: false),
                    Fecha = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OperacionesIdempotentes", x => x.Id);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_OperacionesIdempotentes_Fecha",
                table: "OperacionesIdempotentes",
                column: "Fecha");

            migrationBuilder.CreateIndex(
                name: "IX_OperacionesIdempotentes_UsuarioId_Clave",
                table: "OperacionesIdempotentes",
                columns: new[] { "UsuarioId", "Clave" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "OperacionesIdempotentes");
        }
    }
}
