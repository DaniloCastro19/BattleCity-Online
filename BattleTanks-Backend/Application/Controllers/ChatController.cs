

using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/chat")]
public class ChatController : ControllerBase
{
    private readonly IMqttClientService _mqttService;

    public ChatController(IMqttClientService mqttService)
    {
        _mqttService = mqttService;
    }

    [HttpPost("send")]
    public async Task<IActionResult> SendMessage([FromBody] ChatMessageRequest request)
    {
        try
        {
            var structuredMessage = new
            {
                content = request.Content,
                sender = request.Sender,
                timestamp = DateTime.UtcNow,
                type = "chat"
            }; 
            await _mqttService.PublishAsync(
                request.Topic,
                request.Content,
                HiveMQtt.MQTT5.Types.QualityOfService.AtLeastOnceDelivery);
            return Ok();
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Error sending message: {ex.Message}");
        }

    }

}
