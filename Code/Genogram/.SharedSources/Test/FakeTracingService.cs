namespace CSYW.Unify.Common.Framework.Xrm.Test
{
    using System;
    using Microsoft.Xrm.Sdk;

    public class FakeTracingService : ITracingService
    {
        public bool WriteToConsole { private get; set; }
        public FakeTracingService()
        { 
            this.WriteToConsole = true;
        }
        public void Trace(string format, params object[] args)
        {
            if (this.WriteToConsole && format != null)
            {
                if (args != null && args.Length > 0)
                {
                    Console.WriteLine(string.Format(format, args));
                }
                else
                {
                    Console.WriteLine(format);
                }
            }
        }
    }
}
