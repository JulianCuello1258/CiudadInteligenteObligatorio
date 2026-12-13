using System;
using Microsoft.EntityFrameworkCore.Migrations;
using MySql.EntityFrameworkCore.Metadata;

#nullable disable

namespace Obligatorio.Api.Migrations
{
    /// <inheritdoc />
    public partial class NotificacionesPush : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DispositivosPush",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    UsuarioId = table.Column<int>(type: "int", nullable: false),
                    Token = table.Column<string>(type: "varchar(200)", maxLength: 200, nullable: false),
                    Plataforma = table.Column<string>(type: "varchar(10)", maxLength: 10, nullable: false),
                    Activo = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    UltimaVez = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    InvalidadoEn = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    Creado = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DispositivosPush", x => x.Id);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "EnviosPush",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    UsuarioId = table.Column<int>(type: "int", nullable: false),
                    DispositivoId = table.Column<int>(type: "int", nullable: false),
                    TicketId = table.Column<string>(type: "varchar(100)", maxLength: 100, nullable: true),
                    Estado = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false),
                    CodigoError = table.Column<string>(type: "varchar(50)", maxLength: 50, nullable: true),
                    MensajeError = table.Column<string>(type: "longtext", nullable: true),
                    Creado = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    Revisado = table.Column<DateTime>(type: "datetime(6)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EnviosPush", x => x.Id);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_DispositivosPush_Token",
                table: "DispositivosPush",
                column: "Token",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_DispositivosPush_UsuarioId_Activo",
                table: "DispositivosPush",
                columns: new[] { "UsuarioId", "Activo" });

            migrationBuilder.CreateIndex(
                name: "IX_EnviosPush_Estado_Creado",
                table: "EnviosPush",
                columns: new[] { "Estado", "Creado" });

            migrationBuilder.CreateIndex(
                name: "IX_EnviosPush_TicketId",
                table: "EnviosPush",
                column: "TicketId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DispositivosPush");

            migrationBuilder.DropTable(
                name: "EnviosPush");
        }
    }
}
