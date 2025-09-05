public interface IObstacleService
{
    List<Obstacle> GenerateObstacles(Guid matchId, int count = 10, int width = 80, int height = 80);
}
