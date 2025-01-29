namespace Genogram.Common.Options
{
    public class CosmosDBConfiguration
    {
        public string Host { get; set; }
        public string PrimaryKey { get; set; }
        public string DatabaseName { get; set; }

        public string Endpoint { get; set; }

        public string ContainerName { get; set; }

        public int Port { get; set; }
        public bool EnableSSL { get; set; }

        public int TokenExpiryInSeconds { get; set; }

        public string connectionString
        {
            get { return "AccountEndpoint=" + Endpoint + ";AccountKey=" + PrimaryKey + ";"; }
        }


    }
}
