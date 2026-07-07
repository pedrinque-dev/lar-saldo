using LarSaldo.Api.Data;
using LarSaldo.Api.DTOs;
using LarSaldo.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LarSaldo.Api.Services;

public interface IPessoaService
{
    Task<List<PessoaDto>> ListarAsync();
    Task<PessoaDto> CriarAsync(CriarPessoaDto dto);
    Task ExcluirAsync(int id);
}

public class PessoaService : IPessoaService
{
    private readonly AppDbContext _context;

    public PessoaService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<PessoaDto>> ListarAsync()
    {
        return await _context.Pessoas
            .OrderBy(p => p.Nome)
            .Select(p => new PessoaDto { Id = p.Id, Nome = p.Nome, Idade = p.Idade })
            .ToListAsync();
    }

    public async Task<PessoaDto> CriarAsync(CriarPessoaDto dto)
    {
        var pessoa = new Pessoa { Nome = dto.Nome.Trim(), Idade = dto.Idade };

        _context.Pessoas.Add(pessoa);
        await _context.SaveChangesAsync();

        return new PessoaDto { Id = pessoa.Id, Nome = pessoa.Nome, Idade = pessoa.Idade };
    }

    public async Task ExcluirAsync(int id)
    {
        var pessoa = await _context.Pessoas.FindAsync(id);

        if (pessoa is null)
        {
            throw new RegraDeNegocioException("Pessoa não encontrada.");
        }

        // O Cascade Delete configurado no EF Core remove automaticamente as Transações vinculadas.
        _context.Pessoas.Remove(pessoa);
        await _context.SaveChangesAsync();
    }
}
