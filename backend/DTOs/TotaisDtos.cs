namespace LarSaldo.Api.DTOs;

/// <summary>Totais consolidados de uma única Pessoa.</summary>
public class TotalPessoaDto
{
    public string Nome { get; set; } = string.Empty;
    public decimal Receitas { get; set; }
    public decimal Despesas { get; set; }
    public decimal Saldo { get; set; }
}

/// <summary>Resposta completa do endpoint de totais.</summary>
public class TotaisResponseDto
{
    public List<TotalPessoaDto> Pessoas { get; set; } = new();
    public decimal TotalReceitas { get; set; }
    public decimal TotalDespesas { get; set; }
    public decimal SaldoLiquido { get; set; }
}
