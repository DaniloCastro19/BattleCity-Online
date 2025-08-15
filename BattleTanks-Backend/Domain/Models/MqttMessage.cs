public class MqttMessage
{
    public string Topic { get; set; }
    public string Payload { get; set; }
    public DateTime Tiemstamp { get; set; } = DateTime.UtcNow;

}
