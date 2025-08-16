
using HiveMQtt.MQTT5.Types;

public interface IMqttClientService
{
    Task SubscribeToTopics();
    Task PublishAsync(string topic, string message, QualityOfService qos);
}
