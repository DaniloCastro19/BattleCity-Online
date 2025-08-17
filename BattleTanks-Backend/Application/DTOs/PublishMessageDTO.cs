
using System.ComponentModel.DataAnnotations;

public class PublishMessageDTO
{
    [Required]
    public string Topic { get; set; }
    public string Payload { get; set; }

}
