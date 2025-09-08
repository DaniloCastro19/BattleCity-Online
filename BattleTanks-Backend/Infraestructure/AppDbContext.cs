using Microsoft.EntityFrameworkCore;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<GameRoom> GameRooms { get; set; }
    public DbSet<GameMatch> GameMatches { get; set; }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<GameRoomPlayer>()
            .HasKey(grp => new { grp.UserId, grp.GameRoomId });

        modelBuilder.Entity<GameRoom>()
            .HasMany(gr => gr.Players)
            .WithOne(grp => grp.GameRoom)
            .HasForeignKey(grp => grp.GameRoomId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<User>()
            .HasMany(u => u.GameRooms)
            .WithOne(grp => grp.User)
            .HasForeignKey(grp => grp.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<GameRoom>()
            .HasOne(gr => gr.Host)
            .WithMany(u => u.HostedGameRooms)
            .HasForeignKey(gr => gr.HostId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
