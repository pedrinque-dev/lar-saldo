using LarSaldo.Api.Data;
using LarSaldo.Api.DTOs;
using LarSaldo.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LarSaldo.Api.Services;

public interface ITotaisService
{
    Task<TotaisResponseDto> ObterTotaisAsync();
}

public class TotaisService : ITotaisService
{
    private readonly AppDbContext _context;

    public TotaisService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<TotaisResponseDto> ObterTotaisAsync()
    {
        var pessoas = await _context.Pessoas
            .Include(p => p.Transacoes)
            .OrderBy(p => p.Nome)
            .ToListAsync();

        var resposta = new TotaisResponseDto();

        // Cálculo dos totais individuais e do consolidado geral.
        foreach (var pessoa in pessoas)
        {
            var receitas = pessoa.Transacoes
                .Where(t => t.Tipo == TipoTransacao.Receita)
                .Sum(t => t.Valor);

            var despesas = pessoa.Transacoes
                .Where(t => t.Tipo == TipoTransacao.Despesa)
                .Sum(t => t.Valor);

            resposta.Pessoas.Add(new TotalPessoaDto
            {
                Nome = pessoa.Nome,
                Receitas = receitas,
                Despesas = despesas,
                Saldo = receitas - despesas
            });

            resposta.TotalReceitas += receitas;
            resposta.TotalDespesas += despesas;
        }

        resposta.SaldoLiquido = resposta.TotalReceitas - resposta.TotalDespesas;

        return resposta;
    }
}
