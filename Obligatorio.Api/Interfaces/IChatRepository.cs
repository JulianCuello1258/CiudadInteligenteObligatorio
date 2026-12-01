using Obligatorio.Api.Models;

namespace Obligatorio.Api.Interfaces
{
    public interface IChatRepository
    {
        Task<List<BotAnalizadorImg>> GetByConversacionAsync(Guid conversacionId);

        Task AddPairAsync(BotAnalizadorImg user, BotAnalizadorImg assistant);
    }
}
