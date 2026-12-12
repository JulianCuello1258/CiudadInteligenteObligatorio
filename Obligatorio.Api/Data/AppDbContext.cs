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

        public DbSet<Reporte> Reportes { get; set; }
        public DbSet<Foto> Fotos { get; set; }
        public DbSet<HistorialReporte> Historiales { get; set; }
        public DbSet<Avance> Avances { get; set; }
        public DbSet<AsignacionEmpleado> AsignacionesEmpleado { get; set; }
        public DbSet<AsignacionRecurso> AsignacionesRecurso { get; set; }
        public DbSet<Recurso> Recursos { get; set; }
        public DbSet<Obra> Obras { get; set; }
        public DbSet<RegistroAuditoria> Auditoria { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Categoria>().HasData(
                new Categoria { Id = 1, Nombre = "Alumbrado" },
                new Categoria { Id = 2, Nombre = "Calles" },
                new Categoria { Id = 3, Nombre = "Limpieza" },
                new Categoria { Id = 4, Nombre = "Veredas" },
                new Categoria { Id = 5, Nombre = "Cables" },
                new Categoria { Id = 6, Nombre = "Espacios públicos" },
                new Categoria { Id = 7, Nombre = "Tránsito" }
            );
            modelBuilder.Entity<TipoProblema>().HasData(
                new TipoProblema { Id = 1, Nombre = "Foco quemado", CategoriaId = 1 },
                new TipoProblema { Id = 2, Nombre = "Bache", CategoriaId = 2 },
                new TipoProblema { Id = 3, Nombre = "Basura acumulada", CategoriaId = 3 },
                new TipoProblema { Id = 4, Nombre = "Luminaria rota", CategoriaId = 1 },
                new TipoProblema { Id = 5, Nombre = "Calle inundada", CategoriaId = 2 },
                new TipoProblema { Id = 6, Nombre = "Contenedor desbordado", CategoriaId = 3 },
                new TipoProblema { Id = 7, Nombre = "Vereda en mal estado", CategoriaId = 4 },
                new TipoProblema { Id = 8, Nombre = "Baldosas levantadas por raíces", CategoriaId = 4 },
                new TipoProblema { Id = 9, Nombre = "Cable caído", CategoriaId = 5 },
                new TipoProblema { Id = 10, Nombre = "Cable colgando", CategoriaId = 5 },
                new TipoProblema { Id = 11, Nombre = "Juegos o bancos rotos", CategoriaId = 6 },
                new TipoProblema { Id = 12, Nombre = "Árbol caído", CategoriaId = 6 },
                new TipoProblema { Id = 13, Nombre = "Semáforo apagado", CategoriaId = 7 },
                new TipoProblema { Id = 14, Nombre = "Señal de tránsito dañada", CategoriaId = 7 }
            );

            // Índices para que las búsquedas y listados de reportes respondan rápido (hasta 10.000 reportes).
            // Un longtext no se puede indexar en MySQL, por eso Estado y Prioridad llevan largo máximo.
            modelBuilder.Entity<Reporte>()
                .Property(r => r.Estado)
                .HasMaxLength(30);

            modelBuilder.Entity<Reporte>()
                .Property(r => r.Prioridad)
                .HasMaxLength(10);

            modelBuilder.Entity<Reporte>()
                .HasIndex(r => r.Estado);

            modelBuilder.Entity<Reporte>()
                .HasIndex(r => r.Prioridad);

            modelBuilder.Entity<Reporte>()
                .HasIndex(r => r.FechaRegistro);

            modelBuilder.Entity<Usuario>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<Usuario>()
                .Property(u => u.Email)
                .HasMaxLength(150);

            modelBuilder.Entity<Usuario>()
                .Property(u => u.Rol)
                .HasMaxLength(30);

            // Usuarios de prueba. Contraseña del ciudadano de prueba: Ciudadano123
            modelBuilder.Entity<Usuario>().HasData(
                new Usuario
                {
                    Id = 1,
                    Nombre = "Ciudadano Prueba",
                    Email = "ciudadano@prueba.com",
                    PasswordHash = "AQAAAAIAAYagAAAAEKNrZBgwfZC10oQL85xP15VuMW7DoSPp+fO4SPOroCQlSRo4v2DCgQaejnZH3iyuCA==",
                    Rol = "Ciudadano",
                    Activo = true,
                    FechaRegistro = new DateTime(2026, 1, 1)
                },
                new Usuario
                {
                    Id = 6,
                    Nombre = "Administrador",
                    Email = "admin@ciudad.com",
                    PasswordHash = "AQAAAAIAAYagAAAAEPFouBRXUrGw+Lcd0phoTuhLtJbMY+oTkTlNmEeOQaEiJkdMvWwlWGej1LBXHsYqyw==",
                    Rol = "Administrador",
                    Activo = true,
                    FechaRegistro = new DateTime(2026, 1, 1)
                }
            );
        }
    }
}