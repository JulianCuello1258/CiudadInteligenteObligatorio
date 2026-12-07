using Microsoft.EntityFrameworkCore.Migrations;
using MySql.EntityFrameworkCore.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Obligatorio.Api.Migrations
{
    /// <inheritdoc />
    public partial class QuitarBarrio : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Reportes_Barrios_BarrioId",
                table: "Reportes");

            migrationBuilder.DropTable(
                name: "Barrios");

            migrationBuilder.DropIndex(
                name: "IX_Reportes_BarrioId",
                table: "Reportes");

            migrationBuilder.DropColumn(
                name: "BarrioId",
                table: "Reportes");

            // SQL a mano: el proveedor de MySQL agregaba DEFAULT '' a una columna longtext y MySQL lo rechaza
            migrationBuilder.Sql("ALTER TABLE `Usuarios` CHANGE `Contrasenia` `PasswordHash` longtext NOT NULL;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("ALTER TABLE `Usuarios` CHANGE `PasswordHash` `Contrasenia` longtext NOT NULL;");

            migrationBuilder.AddColumn<int>(
                name: "BarrioId",
                table: "Reportes",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateTable(
                name: "Barrios",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySQL:ValueGenerationStrategy", MySQLValueGenerationStrategy.IdentityColumn),
                    Nombre = table.Column<string>(type: "longtext", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Barrios", x => x.Id);
                })
                .Annotation("MySQL:Charset", "utf8mb4");

            migrationBuilder.InsertData(
                table: "Barrios",
                columns: new[] { "Id", "Nombre" },
                values: new object[,]
                {
                    { 1, "Centro" },
                    { 2, "Cordón" },
                    { 3, "Pocitos" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Reportes_BarrioId",
                table: "Reportes",
                column: "BarrioId");

            migrationBuilder.AddForeignKey(
                name: "FK_Reportes_Barrios_BarrioId",
                table: "Reportes",
                column: "BarrioId",
                principalTable: "Barrios",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
