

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
    public async Task<IActionResult> SendMessage([FromBody] ChatMessage message)
    {
        await _mqttService.PublishAsync(message.Topic, message.Content, HiveMQtt.MQTT5.Types.QualityOfService.AtLeastOnceDelivery);
        return Ok();
    }


    [HttpGet("history/{topic}")]
    public IActionResult GetHistory(string topic)
    {
        return Ok();
    }

}
