using System.Text.Json.Serialization;
using LarSaldo.Api.Data;
using LarSaldo.Api.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Controllers + serialização de Enums como texto (ex: "Receita" em vez de 0).
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// Banco de dados SQLite.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Data Source=larsaldo.db";
builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlite(connectionString));

// Injeção de dependência dos Services.
builder.Services.AddScoped<IPessoaService, PessoaService>();
builder.Services.AddScoped<ITransacaoService, TransacaoService>();
builder.Services.AddScoped<ITotaisService, TotaisService>();

// Swagger.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "LarSaldo API",
        Version = "v1",
        Description = "API para controle de gastos residenciais."
    });
});

// CORS liberado para o front-end em desenvolvimento.
const string CorsPolicy = "LarSaldoFrontend";
builder.Services.AddCors(options =>
{
    options.AddPolicy(CorsPolicy, policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Aplica as Migrations automaticamente e garante a criação do banco SQLite ao iniciar.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
}

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "LarSaldo API v1");
});

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseCors(CorsPolicy);

app.UseAuthorization();

app.MapControllers();

app.Run();
