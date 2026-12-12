using CiudadInteligenteObligatorio.Components;
using CiudadInteligenteObligatorio.Service;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

// La dirección de la API se configura en appsettings.json ("ApiUrl")
var apiUrl = builder.Configuration["ApiUrl"]
    ?? throw new InvalidOperationException("No se configuró ApiUrl");

var url = new Uri(apiUrl);

builder.Services.AddHttpClient<ReporteApiService>(client => client.BaseAddress = url);
builder.Services.AddHttpClient<UsuarioApiService>(client => client.BaseAddress = url);
builder.Services.AddHttpClient<AutenticacionApiService>(client => client.BaseAddress = url);
builder.Services.AddHttpClient<ReparacionApiService>(client => client.BaseAddress = url);
builder.Services.AddHttpClient<RecursoApiService>(client => client.BaseAddress = url);
builder.Services.AddHttpClient<ObraApiService>(client => client.BaseAddress = url);
builder.Services.AddHttpClient<EstadisticaApiService>(client => client.BaseAddress = url);
builder.Services.AddHttpClient<AuditoriaApiService>(client => client.BaseAddress = url);

builder.Services.AddScoped<SesionUsuario>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}
app.UseStatusCodePagesWithReExecute("/not-found", createScopeForStatusCodePages: true);
app.UseHttpsRedirection();

app.UseAntiforgery();

app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

app.Run();
