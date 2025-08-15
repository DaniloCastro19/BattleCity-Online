
using MQTTnet;

public interface IMqttClientService
{
    // Task StartAsync();
    // Task StopAsync();
    Task SubscribeToTopics();
    Task PublishAsync(string topic, string message);
}
