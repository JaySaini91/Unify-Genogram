using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Genogram.Common.Models
{
    public class BatchProcessLog
    {
        public Guid Id { get; set; }
        public int StatusCode { get; set; }
        public string? ResponseText { get; set; }
        public DateTime RunDtm { get; set; }
        public string? LoadName { get; set; }
        public string? TableName { get; set; }
        public int TotalBatchCount { get; set; }
        public int BatchNumber { get; set; }
        public DateTime BatchRunDateTime { get; set; }
    }
}
