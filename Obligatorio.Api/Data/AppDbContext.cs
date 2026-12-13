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
        public DbSet<OperacionIdempotente> OperacionesIdempotentes { get; set; }
        public DbSet<DispositivoPush> DispositivosPush { get; set; }
        public DbSet<EnvioPush> EnviosPush { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<OperacionIdempotente>(e =>
            {
                e.Property(o => o.Clave).HasMaxLength(100);
                e.HasIndex(o => new { o.UsuarioId, o.Clave }).IsUnique();
                e.HasIndex(o => o.Fecha);
            });

            modelBuilder.Entity<DispositivoPush>(e =>
            {
                e.Property(d => d.Token).HasMaxLength(200);
                e.Property(d => d.Plataforma).HasMaxLength(10);
                e.HasIndex(d => d.Token).IsUnique();
                e.HasIndex(d => new { d.UsuarioId, d.Activo });
            });

            modelBuilder.Entity<EnvioPush>(e =>
            {
                e.Property(x => x.TicketId).HasMaxLength(100);
                e.Property(x => x.Estado).HasMaxLength(20);
                e.Property(x => x.CodigoError).HasMaxLength(50);
                e.HasIndex(x => x.TicketId).IsUnique();
                e.HasIndex(x => new { x.Estado, x.Creado });
            });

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
                // Alumbrado
                new TipoProblema { Id = 1, Nombre = "Foco quemado", CategoriaId = 1 },
                new TipoProblema { Id = 4, Nombre = "Luminaria rota", CategoriaId = 1 },
                new TipoProblema { Id = 15, Nombre = "Luz encendida de día", CategoriaId = 1 },
                new TipoProblema { Id = 16, Nombre = "Luz intermitente", CategoriaId = 1 },
                new TipoProblema { Id = 17, Nombre = "Poste de luz dañado", CategoriaId = 1 },
                new TipoProblema { Id = 18, Nombre = "Zona sin alumbrado", CategoriaId = 1 },
                // Calles
                new TipoProblema { Id = 2, Nombre = "Bache", CategoriaId = 2 },
                new TipoProblema { Id = 19, Nombre = "Pavimento hundido", CategoriaId = 2 },
                new TipoProblema { Id = 20, Nombre = "Tapa de saneamiento rota o faltante", CategoriaId = 2 },
                new TipoProblema { Id = 21, Nombre = "Desagüe o cuneta tapada", CategoriaId = 2 },
                new TipoProblema { Id = 22, Nombre = "Calle de tierra en mal estado", CategoriaId = 2 },
                new TipoProblema { Id = 5, Nombre = "Calle inundada", CategoriaId = 2 },
                // Limpieza
                new TipoProblema { Id = 3, Nombre = "Basura acumulada", CategoriaId = 3 },
                new TipoProblema { Id = 6, Nombre = "Contenedor desbordado", CategoriaId = 3 },
                new TipoProblema { Id = 23, Nombre = "Basural en terreno baldío", CategoriaId = 3 },
                new TipoProblema { Id = 24, Nombre = "Contenedor roto", CategoriaId = 3 },
                new TipoProblema { Id = 25, Nombre = "Restos de poda sin levantar", CategoriaId = 3 },
                new TipoProblema { Id = 26, Nombre = "Animal muerto en la vía pública", CategoriaId = 3 },
                // Veredas
                new TipoProblema { Id = 7, Nombre = "Vereda en mal estado", CategoriaId = 4 },
                new TipoProblema { Id = 8, Nombre = "Baldosas levantadas", CategoriaId = 4 },
                new TipoProblema { Id = 27, Nombre = "Raíces de árbol que rompen la vereda", CategoriaId = 4 },
                new TipoProblema { Id = 28, Nombre = "Rampa de accesibilidad dañada o faltante", CategoriaId = 4 },
                new TipoProblema { Id = 29, Nombre = "Pozo en la vereda", CategoriaId = 4 },
                new TipoProblema { Id = 30, Nombre = "Vereda obstruida", CategoriaId = 4 },
                // Cables
                new TipoProblema { Id = 9, Nombre = "Cable caído", CategoriaId = 5 },
                new TipoProblema { Id = 10, Nombre = "Cable colgando", CategoriaId = 5 },
                new TipoProblema { Id = 31, Nombre = "Cable cortado", CategoriaId = 5 },
                new TipoProblema { Id = 32, Nombre = "Cables enredados en árboles", CategoriaId = 5 },
                new TipoProblema { Id = 33, Nombre = "Tablero o caja eléctrica abierta", CategoriaId = 5 },
                new TipoProblema { Id = 34, Nombre = "Chispas o cortocircuito", CategoriaId = 5 },
                // Espacios públicos
                new TipoProblema { Id = 11, Nombre = "Juegos o bancos rotos", CategoriaId = 6 },
                new TipoProblema { Id = 12, Nombre = "Árbol caído", CategoriaId = 6 },
                new TipoProblema { Id = 35, Nombre = "Pasto alto o maleza", CategoriaId = 6 },
                new TipoProblema { Id = 36, Nombre = "Rama con riesgo de caída", CategoriaId = 6 },
                new TipoProblema { Id = 37, Nombre = "Grafitis o vandalismo", CategoriaId = 6 },
                new TipoProblema { Id = 38, Nombre = "Fuente o bebedero roto", CategoriaId = 6 },
                // Tránsito
                new TipoProblema { Id = 13, Nombre = "Semáforo apagado", CategoriaId = 7 },
                new TipoProblema { Id = 14, Nombre = "Señal de tránsito dañada", CategoriaId = 7 },
                new TipoProblema { Id = 39, Nombre = "Semáforo intermitente o desfasado", CategoriaId = 7 },
                new TipoProblema { Id = 40, Nombre = "Señal faltante", CategoriaId = 7 },
                new TipoProblema { Id = 41, Nombre = "Senda peatonal despintada", CategoriaId = 7 },
                new TipoProblema { Id = 42, Nombre = "Lomo de burro dañado", CategoriaId = 7 }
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

            // Las fechas de las obras se guardan solo como fecha (sin hora)
            modelBuilder.Entity<Obra>()
                .Property(o => o.FechaInicio)
                .HasColumnType("date");

            modelBuilder.Entity<Obra>()
                .Property(o => o.FinEstimado)
                .HasColumnType("date");

            modelBuilder.Entity<Usuario>()
                .Property(u => u.Email)
                .HasMaxLength(150);

            modelBuilder.Entity<Usuario>()
                .Property(u => u.Rol)
                .HasMaxLength(30);

            // Usuarios de prueba. Contraseña del ciudadano de prueba: Ciudadano123 y Administradotr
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