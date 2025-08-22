using Microsoft.AspNetCore.SignalR;

public class PlayerHub : Hub
{
    public async Task SendPlayerStatus(string name, int health, int x, int y)
    {
        Console.WriteLine("Request recieve");
        await Clients.All.SendAsync("ReceivePlayerStatus", name, health, x, y);
    }
}
