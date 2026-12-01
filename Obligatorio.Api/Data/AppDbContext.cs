using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<CodigoVerificacion> CodigosVerificacion { get; set; }
        public DbSet<Categoria> Categorias { get; set; }
        public DbSet<TipoProblema> TiposProblema { get; set; }
        public DbSet<Barrio> Barrios { get; set; }
        public DbSet<Reporte> Reportes { get; set; }
        public DbSet<Foto> Fotos { get; set; }
        public DbSet<HistorialReporte> Historiales { get; set; }
        public DbSet<Avance> Avances { get; set; }
        public DbSet<AsignacionEmpleado> AsignacionesEmpleado { get; set; }
        public DbSet<AsignacionRecurso> AsignacionesRecurso { get; set; }
        public DbSet<Recurso> Recursos { get; set; }
        public DbSet<Obra> Obras { get; set; }
        public DbSet<RegistroAuditoria> Auditoria { get; set; }
        public DbSet<BotAnalizadorImg> BotAnalizadorImgs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Categoria>().HasData(
                new Categoria { Id = 1, Nombre = "Alumbrado" },
                new Categoria { Id = 2, Nombre = "Calles" },
                new Categoria { Id = 3, Nombre = "Limpieza" }
            );
            modelBuilder.Entity<TipoProblema>().HasData(
                new TipoProblema { Id = 1, Nombre = "Foco quemado", CategoriaId = 1 },
                new TipoProblema { Id = 2, Nombre = "Bache", CategoriaId = 2 },
                new TipoProblema { Id = 3, Nombre = "Basura acumulada", CategoriaId = 3 }
            );
            modelBuilder.Entity<Barrio>().HasData(
                new Barrio { Id = 1, Nombre = "Centro" },
                new Barrio { Id = 2, Nombre = "Cordón" },
                new Barrio { Id = 3, Nombre = "Pocitos" }
            );
            modelBuilder.Entity<Usuario>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Usuario>()
                .Property(u => u.Email)
                .HasMaxLength(150);

            modelBuilder.Entity<Usuario>()
                .Property(u => u.Rol)
                .HasMaxLength(30);

            modelBuilder.Entity<Usuario>().HasData(
                new Usuario
                {
                    Id = 1,
                    Nombre = "Ciudadano Prueba",
                    Email = "ciudadano@prueba.com",
                    PasswordHash = "",
                    Rol = "Ciudadano",
                    Activo = true,
                    FechaRegistro = new DateTime(2026, 1, 1)
                }
            );
        }
    }
}