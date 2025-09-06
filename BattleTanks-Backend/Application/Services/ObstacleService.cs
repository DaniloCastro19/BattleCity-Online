public class ObstacleService : IObstacleService
{
    public List<Obstacle> GenerateObstacles(Guid matchId, int count = 25, int width = 800, int height= 600)
    {
        var seed = matchId.GetHashCode();
        var random = new Random(seed);
        var obstacles = new List<Obstacle>();
        var gridSize = 40;
        var gridWidth = width / gridSize;
        var gridHeight = height / gridSize;

        // List available positions
        var allPositions = new List<(int, int)>();

        for (int x = 0; x < gridWidth - 1; x++)
        {
            for (int y = 0; y < gridHeight - 1; y++)
            {
                allPositions.Add((x, y));
            }
        }

        allPositions = allPositions.OrderBy(position => random.Next()).ToList();

        for (int i = 0; i < Math.Min(count, allPositions.Count); i++)
        {
            var (x, y) = allPositions[i];
            
            obstacles.Add(new Obstacle { 
                X = x * gridSize, 
                Y = y * gridSize, 
                Width = gridSize * 2, 
                Height = gridSize * 2 
            });
        }

        return obstacles;
    }
}
