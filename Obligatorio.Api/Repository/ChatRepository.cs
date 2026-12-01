using Microsoft.EntityFrameworkCore;
using Obligatorio.Api.Data;
using Obligatorio.Api.Interfaces;
using Obligatorio.Api.Models;

namespace Obligatorio.Api.Repository
{
    public class ChatRepository : IChatRepository
    {
        private readonly AppDbContext _context;

        public ChatRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task AddPairAsync(BotAnalizadorImg user, BotAnalizadorImg assistant)
        {
            _context.BotAnalizadorImgs.AddRange(user, assistant);
            await _context.SaveChangesAsync();
        }

        public async Task<List<BotAnalizadorImg>> GetByConversacionAsync(Guid conversacionId)
        {
            return await _context.BotAnalizadorImgs
                .Where(m => m.ConversacionId == conversacionId)
                .OrderBy(m => m.Fecha)
                .ThenBy(m => m.Id)
                .ToListAsync();
        }
    }
}
