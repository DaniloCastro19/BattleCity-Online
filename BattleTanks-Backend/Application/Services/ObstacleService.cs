


using Microsoft.EntityFrameworkCore.Query.SqlExpressions;

public class ObstacleService : IObstacleService
{
    public List<Obstacle> GenerateObstacles(Guid matchId, int count = 10, int width = 80, int height = 80)
    {
        var seed = matchId.GetHashCode();
        var random = new Random(seed);
        var obstacles = new List<Obstacle>();

        for (int i = 0; i < count; i++)
        {
            int x = random.Next(0, width / 40) * 40;
            int y = random.Next(0, height / 40) * 40;

            obstacles.Add(new Obstacle { X = x, Y = y, Width = 40, Height = 40 });
        }
        return obstacles;
    }
}
