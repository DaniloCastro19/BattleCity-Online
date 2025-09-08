public class ObstacleService : IObstacleService
{
    public List<Obstacle> GenerateObstacles(Guid matchId, int count = 25, int width = 800, int height = 600)
    {
        return new List<Obstacle>
        {
            new Obstacle(100, 100, 40, 40),
            new Obstacle(200, 200, 40, 40),
            new Obstacle(300, 300, 40, 40),
            new Obstacle(400, 400, 40, 40),
            new Obstacle(500, 500, 40, 40),
            new Obstacle(600, 100, 40, 40),
            new Obstacle(700, 200, 40, 40),
            new Obstacle(100, 500, 40, 40),
            new Obstacle(200, 400, 40, 40)
        };
    }
}
