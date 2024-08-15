using ExRam.Gremlinq.Core.GraphElements;
using Gremlin.Net.Process.Traversal;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Routing;


using Azure.Identity;
using System.Security;
using System.Text;

using Microsoft.Azure.Documents;
using System.Security.Permissions;
using DataAccess.Helpers;
using Gremlin.Net.Driver.Messages;
using System.Net;

using Microsoft.Extensions.Options;
using DataAccess.Options;
using Microsoft.Azure.Documents;
using Microsoft.Azure.Documents.Client;
using Microsoft.Extensions.Configuration.EnvironmentVariables;
using Microsoft.Identity.Client;
using System.Threading;
using Microsoft.Azure.Cosmos;
using System.Diagnostics.Eventing.Reader;
using DataAccess.Models;

namespace DataAccess.Services
{
    public interface ICosmosDbService
    {
        public Task<string?> GetResourceTokenAsync(string userid, int permissionType, string? partitionKey = null);
        public Task<User> UpsertUser(string userid);
        public Task<ResourceResponse<User>?> DeleteUser(string userid);
        public Task<User?> GetUser(string userid);


        public Task<ResourceResponse<Permission>?> UpsertPermission(string userid, int PermissionType, PartitionKey? partitionKey = null);
        public Task<ResourceResponse<Permission>?> DeletePermissionsForUser(string userid, int PermissionType, PartitionKey? partitionKey = null);
        public Task<Permission?> GetPermission(string userid, int PermissionType, PartitionKey? partitionKey = null);

        public Task<List<Permission>> GetAllPermissions(string userid,PartitionKey? pkey=null);
        public UserContext userContext { get; }

    }

    public class CosmosDbService : ICosmosDbService
    {
        private readonly DocumentClient _client;
        private readonly string _databaseName;
        private readonly string _containerName;
        private readonly UserContext _userContext;




        public CosmosDbService(IOptions<CosmosDBConfiguration> configuration,UserContext userContext)
        {
            var cosmosDbConfiguration = configuration.Value;
            _databaseName = cosmosDbConfiguration.DatabaseName;
            _containerName = cosmosDbConfiguration.ContainerName;
            _userContext = userContext;

            // _client = new DocumentClient(new Uri(cosmosDbSettings["Endpoint"]), cosmosDbSettings["PrimaryKey"]);
            _client = new DocumentClient(new Uri(cosmosDbConfiguration.Endpoint), cosmosDbConfiguration.PrimaryKey);
            

        }

        public UserContext userContext { get { return _userContext; } }
        public async Task<string?> GetResourceTokenAsync(string userid,int permissionType,string? partitionKey = null)
        {



            Permission _permission;
            User user;
            
            string permissionId = null;
            var databaseResource = await _client.ReadDatabaseAsync(UriFactory.CreateDatabaseUri(_databaseName));
            var containerResource = await _client.ReadDocumentCollectionAsync(UriFactory.CreateDocumentCollectionUri(_databaseName, _containerName));
            user = await _client.ReadUserAsync(UriFactory.CreateUserUri(_databaseName,userid));
            var _partitionKey = PartitionKeyHelper.Parse(partitionKey);

            if (_partitionKey != null)
                permissionId = userid + '_' + _containerName + '_' + _partitionKey.ToString() + '_' + (PermissionMode)permissionType;


            else
                permissionId = userid + '_' + _containerName + '_' + (PermissionMode)permissionType;


            //if (_partitionKey != null)
            //{
            //    p = new Permission
            //    {
            //        PermissionMode = (PermissionMode)permissionType,
            //        ResourceLink = containerResource.Resource.SelfLink,
            //        ResourceId = containerResource.Resource.ResourceId,
            //        ResourcePartitionKey = _partitionKey,
            //        Id = permissionId

            //    };
            //}
            //else
            //{
            //    p = new Permission
            //    {
            //        PermissionMode = (PermissionMode)permissionType,
            //        ResourceLink = containerResource.Resource.SelfLink,
            //        ResourceId = containerResource.Resource.ResourceId,

            //        Id = permissionId

            //    };
            //}
            try
            {
                ResourceResponse<Permission> permissionFeed = await _client.ReadPermissionAsync(UriFactory.CreatePermissionUri(_databaseName, userid, permissionId));
                _permission = permissionFeed.Resource;
            }
            catch (Exception ex)
            {
                _permission = null;
            }
            //foreach (var permission in permissions)
            //{
            //    if ((permission.ResourcePartitionKey != null && p.ResourcePartitionKey != null && permission.ResourcePartitionKey.ToString().Equals(p.ResourcePartitionKey.ToString()))
            //        || (permission.ResourcePartitionKey == null && p.ResourcePartitionKey == null))
            //    {
            //        if (permission.PermissionMode == p.PermissionMode   &&
            //              permission.ResourceLink == p.ResourceLink)


            //        {

            //            p = permission;
            //            break;

            //        }
            //    }


            //}
            


            
            if (_permission != null && _permission.SelfLink != null)
            {
                               
                return _permission.Token;
            }


            throw new Exception("Permission not found for the user.");






        }
        public async Task<User?> GetUser(string userid)
        {
            var databaseResource = await _client.ReadDatabaseAsync(UriFactory.CreateDatabaseUri(_databaseName));
            var containerResource = await _client.ReadDocumentCollectionAsync(UriFactory.CreateDocumentCollectionUri(_databaseName, _containerName));
            var user = await _client.ReadUserAsync(UriFactory.CreateUserUri(_databaseName, userid));
                

            if (user == null)
            {
                throw new InvalidOperationException(string.Format("No user {0} found in database.", userid));
            }
            return user;
        }
        public async Task<User> UpsertUser(string userid)
        {
                       
            var databaseResource = await _client.ReadDatabaseAsync(UriFactory.CreateDatabaseUri(_databaseName));
           
            var response = await _client.UpsertUserAsync(databaseResource.Resource.SelfLink, new User { Id = userid });
            return response;
        }
        public async Task<ResourceResponse<User>?> DeleteUser(string userid)
        {
            User user;
            var databaseResource = await _client.ReadDatabaseAsync(UriFactory.CreateDatabaseUri(_databaseName));
            user = await _client.ReadUserAsync(UriFactory.CreateUserUri(_databaseName, userid));
            if (user != null)
            {
                var resourceResponse = await _client.DeleteUserAsync(user.SelfLink);
                
                return resourceResponse;
            }
            return null;

        }
        public async Task<ResourceResponse<Permission>?> UpsertPermission(string userid, int PermissionType, PartitionKey? partitionKey = null)
        {
            ResourceResponse<Permission>? Response;
            User? user;
            string? permissionId=null;
            var containerResource = await _client.ReadDocumentCollectionAsync(UriFactory.CreateDocumentCollectionUri(_databaseName, _containerName));
            if (partitionKey != null)
                permissionId = userid + '_' + _containerName + '_' + partitionKey.ToString() + '_' + (PermissionMode)PermissionType;


            else
                permissionId = userid + '_' + _containerName + '_' + (PermissionMode)PermissionType;


            if (PermissionType > 0 && PermissionType <= 2)
            {
                Permission? _permission = await FindPermission(userid,permissionId, partitionKey);
                user = await GetUser(userid);
                if (_permission != null && user != null)
                {
                    _permission.PermissionMode = (PermissionMode)PermissionType;
                    Response = await _client.UpsertPermissionAsync(user.SelfLink, _permission);
                    return Response;
                }
                else if (_permission == null && user != null)
                {
                    Permission pProperties;
                    if (partitionKey != null)
                    {

                        pProperties = new Permission
                        {
                            Id = permissionId
                           , PermissionMode = (PermissionMode)PermissionType
                           ,ResourceLink = containerResource.Resource.SelfLink
                           ,ResourceId = containerResource.Resource.Id
                           ,ResourcePartitionKey = partitionKey

                        };
                    }
                    else
                    {
                        pProperties = new Permission
                        {
                            Id = permissionId                          
                            ,PermissionMode = (PermissionMode)PermissionType
                          ,ResourceLink = containerResource.Resource.SelfLink
                          ,ResourceId = containerResource.Resource.Id
                          

                        };

                    }
                    
                    Response = await _client.CreatePermissionAsync(user.SelfLink, pProperties);
                    return Response;
                }

                else
                {
                    throw new InvalidOperationException(string.Format("No permission {0} found in database. With Partition Key {1}"
                                                                             , (PermissionMode)PermissionType
                                                                             , partitionKey));
                }
            }
            else
            {
                throw new InvalidOperationException(string.Format("Permission type is invalid"));
            }
            



        }

     

        public async Task<ResourceResponse<Permission>?> DeletePermissionsForUser(string userid, int PermissionType, PartitionKey? partitionKey = null)
        {
            ResourceResponse<Permission>? Response;
            Permission? _permission = await GetPermission(userid, PermissionType, partitionKey);
            if (_permission != null)
            {
                Response = await _client.DeletePermissionAsync(_permission.SelfLink);
                return Response;
            }
            else
            {
                throw new InvalidOperationException(string.Format("No permission {0} found in database. With Partition Key {1}"
                                                                         , (PermissionMode)PermissionType
                                                                         , partitionKey));
            }
        }
        public async Task<Permission?> GetPermission(string userid, int PermissionType, PartitionKey? partitionKey)
        {
            User? user;
            
            //Permission pProperties;
            Permission? _permission = null;
            string? permissionId = null;
            var containerResource = await _client.ReadDocumentCollectionAsync(UriFactory.CreateDocumentCollectionUri(_databaseName, _containerName));
            user = await _client.ReadUserAsync(UriFactory.CreateUserUri(_databaseName, userid));
            


            if (partitionKey != null)
            {
                permissionId = userid + '_' + _containerName + '_' + partitionKey.ToString() + '_' + (PermissionMode)PermissionType;
                //pProperties = new Permission
                //{
                //    Id = permissionId
                //   , PermissionMode = (PermissionMode)PermissionType
                //   , ResourceLink = containerResource.Resource.SelfLink
                //   , ResourceId = containerResource.Resource.Id
                //   , ResourcePartitionKey = partitionKey
                   
                //};
            }
            else
            {
                permissionId = userid + '_' + _containerName + '_' + (PermissionMode)PermissionType;
                //pProperties = new Permission
                //{
                //    Id = permissionId
                //  , PermissionMode = (PermissionMode)PermissionType
                //  , ResourceLink = containerResource.Resource.SelfLink
                //  , ResourceId = containerResource.Resource.Id

                //};

            }
            if (user != null)
            {
                try
                {
                    ResourceResponse<Permission> permissionFeed = await _client.ReadPermissionAsync(UriFactory.CreatePermissionUri(_databaseName, userid, permissionId));
                    _permission = permissionFeed.Resource;
                }
                catch {
                    _permission = null;
                }

                //foreach (var permission in permissions)
                //{
                //    if ((permission.ResourcePartitionKey!=null && pProperties.ResourcePartitionKey!= null && permission.ResourcePartitionKey.ToString().Equals(pProperties.ResourcePartitionKey.ToString()))
                //        || (permission.ResourcePartitionKey==null && pProperties.ResourcePartitionKey==null))
                //    {
                //        if (permission.PermissionMode == pProperties.PermissionMode &&
                //              permission.ResourceLink == pProperties.ResourceLink)


                //        {

                //            _permission = permission;
                //            break;

                //        }
                //    }
                    

                //}




            }

            return _permission;

           
        }

        public async Task<List<Permission>> GetAllPermissions(string userid,PartitionKey? pKey=null)
        {
            User? user;
            
            Permission pProperties;
            List<Permission> _permission = new List<Permission>();          
            user = await GetUser(userid: userid);
            if (user != null)
            {
                FeedResponse<Permission> permissionFeed = await _client.ReadPermissionFeedAsync(UriFactory.CreateUserUri(_databaseName, user.Id));
                var permissions = permissionFeed.ToList();

                foreach (var permission in permissions)
                {
                    if (pKey != null)
                    {
                        if (permission.ResourcePartitionKey != null &&
                            pKey != null && permission.ResourcePartitionKey.ToString().Equals(pKey.ToString()))
                        { 
                        _permission.Add(permission);
                        }
                    }
                    else
                        _permission.Add(permission);
                                    
                    
                }
            }

            return _permission;
        }


        public async Task<Permission?> FindPermission(string userid,string permissionid, PartitionKey? pKey = null)
        {
            User? user;

            Permission? pProperties = null;
            List<Permission> _permission = new List<Permission>();
            user = await GetUser(userid: userid);
            var databaseResource = await _client.ReadDatabaseAsync(UriFactory.CreateDatabaseUri(_databaseName));
            
            if (user != null)
            {
                try
                {
                    ResourceResponse<Permission> permissionFeed = await _client.ReadPermissionAsync(UriFactory.CreatePermissionUri(databaseResource.Resource.Id, user.Id, permissionid));
                    pProperties = permissionFeed.Resource;
                }
                catch (Exception ex) { pProperties = null; }

                //foreach (var permission in permissions)
                //{
                //    if (pKey != null)
                //    {
                //        if (permission.ResourcePartitionKey!=null &&
                //            pKey!=null && permission.ResourcePartitionKey.ToString().Equals(pKey.ToString()))
                //        {
                //            pProperties = permission;
                //            break;
                //        }
                //    }
                //    else
                //    {
                        
                //        pProperties = permission;
                //        break;
                //    }


                //}
            }

            return pProperties;
        }


    }

}


    


