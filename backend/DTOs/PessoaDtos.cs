using System.ComponentModel.DataAnnotations;

namespace LarSaldo.Api.DTOs;

/// <summary>Dados necessários para criar uma Pessoa.</summary>
public class CriarPessoaDto
{
    [Required(ErrorMessage = "O nome é obrigatório.")]
    public string Nome { get; set; } = string.Empty;

    [Required(ErrorMessage = "A idade é obrigatória.")]
    [Range(0, int.MaxValue, ErrorMessage = "A idade não pode ser negativa.")]
    public int Idade { get; set; }
}

/// <summary>Representação de Pessoa retornada pela API.</summary>
public class PessoaDto
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int Idade { get; set; }
}
