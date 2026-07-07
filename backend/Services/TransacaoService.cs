using LarSaldo.Api.Data;
using LarSaldo.Api.DTOs;
using LarSaldo.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LarSaldo.Api.Services;

public interface ITransacaoService
{
    Task<List<TransacaoDto>> ListarAsync();
    Task<TransacaoDto> CriarAsync(CriarTransacaoDto dto);
}

public class TransacaoService : ITransacaoService
{
    private const int IdadeMinimaParaReceita = 18;

    private readonly AppDbContext _context;

    public TransacaoService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<TransacaoDto>> ListarAsync()
    {
        return await _context.Transacoes
            .Include(t => t.Pessoa)
            .OrderByDescending(t => t.Id)
            .Select(t => new TransacaoDto
            {
                Id = t.Id,
                Descricao = t.Descricao,
                Valor = t.Valor,
                Tipo = t.Tipo,
                PessoaId = t.PessoaId,
                PessoaNome = t.Pessoa!.Nome
            })
            .ToListAsync();
    }

    public async Task<TransacaoDto> CriarAsync(CriarTransacaoDto dto)
    {
        var pessoa = await _context.Pessoas.FindAsync(dto.PessoaId);

        if (pessoa is null)
        {
            throw new RegraDeNegocioException("Pessoa informada não existe no cadastro.");
        }

        // Regra de negócio: menores de 18 anos só podem cadastrar Despesas.
        if (pessoa.Idade < IdadeMinimaParaReceita && dto.Tipo == TipoTransacao.Receita)
        {
            throw new RegraDeNegocioException(
                $"{pessoa.Nome} tem menos de 18 anos e não pode cadastrar transações do tipo Receita.");
        }

        var transacao = new Transacao
        {
            Descricao = dto.Descricao.Trim(),
            Valor = dto.Valor,
            Tipo = dto.Tipo,
            PessoaId = dto.PessoaId
        };

        _context.Transacoes.Add(transacao);
        await _context.SaveChangesAsync();

        return new TransacaoDto
        {
            Id = transacao.Id,
            Descricao = transacao.Descricao,
            Valor = transacao.Valor,
            Tipo = transacao.Tipo,
            PessoaId = transacao.PessoaId,
            PessoaNome = pessoa.Nome
        };
    }
}
