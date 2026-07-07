using System.Net;
using System.Text.Json;
using LarSaldo.Api.DTOs;

namespace LarSaldo.Api.Data;

/// <summary>
/// Middleware responsável por capturar exceções de negócio e transformá-las
/// em respostas HTTP claras e consistentes para o front-end.
/// </summary>
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (RegraDeNegocioException ex)
        {
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)HttpStatusCode.BadRequest;

            var payload = JsonSerializer.Serialize(new { mensagem = ex.Message });
            await context.Response.WriteAsync(payload);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro não tratado ao processar a requisição.");

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

            var payload = JsonSerializer.Serialize(new { mensagem = "Ocorreu um erro inesperado no servidor." });
            await context.Response.WriteAsync(payload);
        }
    }
}
