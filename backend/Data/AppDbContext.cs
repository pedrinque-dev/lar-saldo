using LarSaldo.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LarSaldo.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Pessoa> Pessoas => Set<Pessoa>();
    public DbSet<Transacao> Transacoes => Set<Transacao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Pessoa>(entity =>
        {
            entity.Property(p => p.Nome).IsRequired().HasMaxLength(150);
        });

        modelBuilder.Entity<Transacao>(entity =>
        {
            entity.Property(t => t.Descricao).IsRequired().HasMaxLength(250);
            entity.Property(t => t.Valor).HasColumnType("decimal(18,2)");

            // Cascade Delete: ao remover uma Pessoa, todas as suas Transações são removidas automaticamente.
            entity.HasOne(t => t.Pessoa)
                  .WithMany(p => p.Transacoes)
                  .HasForeignKey(t => t.PessoaId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        base.OnModelCreating(modelBuilder);
    }
}
