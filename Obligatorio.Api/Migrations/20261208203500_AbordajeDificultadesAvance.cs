using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Obligatorio.Api.Migrations
{
    /// <inheritdoc />
    public partial class AbordajeDificultadesAvance : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AbordajeDificultades",
                table: "Avances",
                type: "longtext",
                nullable: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AbordajeDificultades",
                table: "Avances");
        }
    }
}
