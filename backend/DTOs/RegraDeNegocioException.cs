namespace LarSaldo.Api.DTOs;

/// <summary>
/// Exceção lançada quando uma regra de negócio é violada.
/// Capturada globalmente e traduzida em uma resposta HTTP 400 com mensagem clara.
/// </summary>
public class RegraDeNegocioException : Exception
{
    public RegraDeNegocioException(string message) : base(message) { }
}
