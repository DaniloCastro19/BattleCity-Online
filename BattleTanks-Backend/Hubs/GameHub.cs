using Microsoft.AspNetCore.SignalR;

public class GameHub : Hub
{
    public async Task PlayerMove(string name, int x, int y)
    {
        await Clients.Others.SendAsync("PlayerMoved", name, x, y);
    }
    public async Task SendChatMessage(string name, string message)
    {
        await Clients.Others.SendAsync("ChatMessageReceived", name, message);
    }
}

