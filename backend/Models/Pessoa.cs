namespace LarSaldo.Api.Models;

public class Pessoa
{
    public int Id { get; set; }

    public string Nome { get; set; } = string.Empty;

    public int Idade { get; set; }

    // Uma Pessoa pode possuir várias Transações (relacionamento 1:N).
    public ICollection<Transacao> Transacoes { get; set; } = new List<Transacao>();
}
