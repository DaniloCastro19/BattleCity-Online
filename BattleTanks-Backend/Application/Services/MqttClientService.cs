


using System.Text;
using HiveMQtt.Client;
using HiveMQtt.MQTT5.Types;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using MQTTnet;
using MQTTnet.Client;
using MQTTnet.Extensions.ManagedClient;
using MQTTnet.Packets;

public class MqttClientService : IMqttClientService, IHostedService
{
    private readonly HiveMQClient _mqttClient;
    private readonly MqttSettings _settings;
    private readonly ILogger<MqttClientService> _logger;


    public MqttClientService(IOptions<MqttSettings> settings, ILogger<MqttClientService> logger)
    {
        _settings = settings.Value;
        _logger = logger;
        var options = new HiveMQClientOptionsBuilder()
            .WithBroker(_settings.BrokerHost)
            .WithUserName(_settings.Username)
            .WithPassword(_settings.Password)
            .WithPort(_settings.BrokerPort)
            .WithUseTls(_settings.UseTls)
            .WithClientId($"Battlecity-US-{Guid.NewGuid()}")
            .Build();
        _mqttClient = new HiveMQClient(options);
        ConfigureEventHandlers();
    }

    private void ConfigureEventHandlers()
    {
        _mqttClient.OnConnAckReceived += (sender, args) =>
        {
            _logger.LogInformation($"Connected to broker: {args.ConnAckPacket.ReasonCode}");
        };
        _mqttClient.OnDisconnectReceived += (sender, args) =>
        {
            _logger.LogInformation($"Disconnected from broker: {args.DisconnectPacket.DisconnectReasonCode}");
        };

        _mqttClient.OnMessageReceived += async (sender, args) =>
        {
            await HandleMessageReceivedAsync(args.PublishMessage.Topic!, args.PublishMessage.PayloadAsString);
        };
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        try
        {
            _logger.LogInformation("Connecting to broker");
            var result = await _mqttClient.ConnectAsync().ConfigureAwait(false);
            if (result.ReasonCode == HiveMQtt.MQTT5.ReasonCodes.ConnAckReasonCode.Success)
            {
                _logger.LogInformation("MQTT Connection Stablish");
                await SubscribeToTopics();
            }
            else
            {
                _logger.LogError($"COnnection error: {result.ReasonCode}");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Critic error on MQTT Connection");
        }
    }

    public async Task StopAsync(CancellationToken cancellationToken)
    {
        _logger.LogInformation("Disconnecting from MQTT client");
        await _mqttClient.DisconnectAsync();
    }
    public async Task PublishAsync(string topic, string message, QualityOfService qos = QualityOfService.AtLeastOnceDelivery)
    {
        try
        {
            if (!_mqttClient.IsConnected())
            {
                _logger.LogWarning("Not connected to broker");
                return;
            }

            await _mqttClient.PublishAsync(topic, message, qos);
            _logger.LogDebug("Message Published");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Message Publish error");
        }
    }

    public async Task SubscribeToTopics()
    {
        try
        {
            var builder = new SubscribeOptionsBuilder();
            builder.WithSubscription("chat/general", QualityOfService.AtLeastOnceDelivery);
            builder.WithSubscription("game/events", QualityOfService.ExactlyOnceDelivery);
            var options = builder.Build();
            var subscribeResult = await _mqttClient.SubscribeAsync(options);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error on suscription");
        }
    }
    private async Task HandleMessageReceivedAsync(string topic, string payload)
    {
        try
        {
            if (topic.StartsWith("chat/"))
            {
                await ProcessChatMessage(topic, payload);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing message");
        }

    }

    private Task ProcessChatMessage(string topic, string payload)
    {
        _logger.LogDebug("Processing message");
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

}
