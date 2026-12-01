using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using RetoAbierto.Application.Common.Interfaces;

namespace RetoAbierto.Infrastructure.Data;

public class RetoAbiertoDbContextFactory : IDesignTimeDbContextFactory<RetoAbiertoDbContext>
{
    public RetoAbiertoDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__PostgresConnection")
            ?? "Host=localhost;Port=5432;Database=RetoAbiertoDB;Username=admin;Password=RetoAbiertoSecret123!";

        var optionsBuilder = new DbContextOptionsBuilder<RetoAbiertoDbContext>();
        optionsBuilder.UseNpgsql(connectionString);

        return new RetoAbiertoDbContext(optionsBuilder.Options, new DesignTimeTenantService());
    }

    private sealed class DesignTimeTenantService : ITenantService
    {
        public Guid? EmpresaId => null;
        public Guid? UsuarioId => null;
        public string? Rol => null;
        public Guid? UniversidadId => null;
        public Guid? EstudianteId => null;
        public bool IsAuthenticated => false;
    }
}
