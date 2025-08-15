


using System.Text;
using Microsoft.Extensions.Options;
using MQTTnet;
using MQTTnet.Client;
using MQTTnet.Extensions.ManagedClient;

using MQTTnet.Packets;

public class MqttClientService : IMqttClientService, IHostedService
{
    private readonly IManagedMqttClient _mqttClient;
    private readonly MqttSettings _settings;

    public MqttClientService(IOptions<MqttSettings> settings)
    {
        _settings = settings.Value;
        _mqttClient = new MqttFactory().CreateManagedMqttClient();
    }


    public async Task StartAsync(CancellationToken cancellationToken)
    {
        var mqttClientOptions = new ManagedMqttClientOptionsBuilder()
        .WithClientOptions(new MqttClientOptionsBuilder()
            .WithTcpServer(_settings.BrokerHost, _settings.BrokerPort)
            .WithClientId($"Server_{Guid.NewGuid()}")
            .WithCredentials(_settings.Username, _settings.Password)
            .Build())
        .Build();

        _mqttClient.ConnectedAsync += HandleConnectedAsync;
        _mqttClient.DisconnectedAsync += HandleDisonnectedAsync;
        _mqttClient.ApplicationMessageReceivedAsync += HandleMessageReceivedAsync;

        try
        {
            await _mqttClient.StartAsync(mqttClientOptions);
            await SubscribeToTopics();
        }
        catch (Exception ex)
        {
            Console.WriteLine($"MQTT connection error: {ex.Message}");
        }
    }

    public Task StopAsync(CancellationToken cancellationToken)
    {
        return Task.CompletedTask;

    }

    private Task HandleConnectedAsync(MqttClientConnectedEventArgs arg)
    {
        Console.WriteLine("Connected to broker");
        return Task.CompletedTask;
    }
    private Task HandleDisonnectedAsync(MqttClientDisconnectedEventArgs arg)
    {
        Console.WriteLine($"Disconnected from broker: {arg.Reason}");
        return Task.CompletedTask;
    }

    public async Task PublishAsync(string topic, string message)
    {
        var mqttMessage = new MqttApplicationMessageBuilder()
        .WithTopic(topic)
        .WithPayload(Encoding.UTF8.GetBytes(message))
        .WithQualityOfServiceLevel(MQTTnet.Protocol.MqttQualityOfServiceLevel.AtLeastOnce)
        .Build();

        await _mqttClient.EnqueueAsync(mqttMessage);
    }

    public async Task SubscribeToTopics()
    {
        var topicFilters = new List<MqttTopicFilter>
        {
            new MqttTopicFilterBuilder().WithTopic("chat/general").Build()
        };
        await _mqttClient.SubscribeAsync(topicFilters);
    }

    private Task HandleMessageReceivedAsync(MqttApplicationMessageReceivedEventArgs arg)
    {
        var topic = arg.ApplicationMessage.Topic;
        var payload = Encoding.UTF8.GetString(arg.ApplicationMessage.Payload);
        Console.WriteLine($"Message received: [{topic}]: {payload}");
        return Task.CompletedTask;
    }

    // public async Task StopAsync()
    // {
    //     await _mqttClient.DisconnectAsync();
    // }

}
