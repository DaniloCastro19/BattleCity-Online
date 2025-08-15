
public interface IMessageRepository
{
    Task AddAsync(MqttMessage message);
    Task<IEnumerable<MqttMessage>> GetRecentMessagesAsync(int count = 50);
}
