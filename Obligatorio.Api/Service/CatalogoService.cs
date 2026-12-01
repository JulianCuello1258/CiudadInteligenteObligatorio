using Obligatorio.Api.DTOs;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Service
{
    public class CatalogoService : ICatalogoService
    {
        private readonly ICatalogoRepository _repository;

        public CatalogoService(ICatalogoRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<CategoriaReadDto>> GetCategoriasAsync()
        {
            var categorias = await _repository.GetCategoriasAsync();
            return categorias.Select(ToReadDto).ToList();
        }

        public async Task<List<CatalogoReadDto>> GetBarriosAsync()
        {
            var barrios = await _repository.GetBarriosAsync();
            return barrios.Select(b => new CatalogoReadDto
            {
                Id = b.Id,
                Nombre = b.Nombre
            }).ToList();
        }

        private static CategoriaReadDto ToReadDto(Categoria categoria)
        {
            return new CategoriaReadDto
            {
                Id = categoria.Id,
                Nombre = categoria.Nombre,
                Tipos = categoria.Tipos.Select(t => new CatalogoReadDto
                {
                    Id = t.Id,
                    Nombre = t.Nombre
                }).ToList()
            };
        }
    }
}
