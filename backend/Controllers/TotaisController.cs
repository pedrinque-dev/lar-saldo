using LarSaldo.Api.DTOs;
using LarSaldo.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace LarSaldo.Api.Controllers;

[ApiController]
[Route("api/totais")]
public class TotaisController : ControllerBase
{
    private readonly ITotaisService _totaisService;

    public TotaisController(ITotaisService totaisService)
    {
        _totaisService = totaisService;
    }

    /// <summary>Retorna os totais de receitas, despesas e saldo por pessoa, além do consolidado geral.</summary>
    [HttpGet]
    public async Task<ActionResult<TotaisResponseDto>> ObterTotais()
    {
        var totais = await _totaisService.ObterTotaisAsync();
        return Ok(totais);
    }
}
