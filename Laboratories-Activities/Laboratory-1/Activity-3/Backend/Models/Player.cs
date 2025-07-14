
public class Player
{
    private string name;
    private int health = 100;
    private int x;
    private int y;

    public string Name
    {
        get => name;
        private set => name = value;
    }

    public int Health
    {
        get => health;
        private set => health = value;
    }

    public int X
    {
        get => x;
        private set => X = value;
    }

    public int Y
    {
        get => y;
        private set => y = value;
    }

}
