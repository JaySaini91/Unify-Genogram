using DataAccess.Controllers;


using Genogram.Common.Models;
using Microsoft.VisualBasic;
using System.Collections.ObjectModel;
using System.Collections.Generic;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Xunit;
using FluentAssertions;
using FakeItEasy;
using DataAccess.IntegrationTest;
using DataAccess.IntegrationTest.Miscellaneous;
using Genogram.Common.Data.Interfaces;



// Set the orderer




namespace DirectAccess.IntegrationTest
{

    // Need to turn off test parallelization so we can validate the run order
    [Trait("Category","IntegrationTests")] 
    [TestCaseOrderer("DataAccess.IntegrationTest.Miscellaneous.PriorityOrderer", "DataAccess.IntegrationTest")]
    public class RelationshipDataStoreTest:IClassFixture<TestFixtures> 
    {
  
        private readonly IGenogramRelatesToEDataStore _genogramRelatesToEDataStore;
        private readonly IGenogramDataStore _genogramDataStore;
        private readonly IGenogramPersonVDataStore _genogramPersonVDataStore;
        //private readonly IMapper _mapper;
        private readonly Guid _personGUID1;
        private readonly Guid _personGUID2;
        private readonly Guid _relationship1;
      


        public RelationshipDataStoreTest()
        {
            //var builder = WebApplication.CreateBuilder();
            //var configuration = builder.Configuration;
            //var Host = configuration["CosmosDbSettings:Host"];
            //var PrimaryKey = Environment.GetEnvironmentVariable("Genogram_Password", EnvironmentVariableTarget.Machine);
            //var Database = configuration["CosmosDbSettings:DatabaseName"];
            //var Container = configuration["CosmosDbSettings:ContainerName"];
            ////_genogramDataStore = A.Fake<IGenogramDataStore>();
            //var _g = new ServiceCollection()
            //        .AddSingleton<IConfiguration>(new ConfigurationBuilder()
            //            //.AddInMemoryCollection(new Dictionary<string, string?>
            //            //{
            //            //{ "Gremlinq:CosmosDb:Uri", "ws://localhost:8182/" },
            //            //{ "Gremlinq:CosmosDb:Database", "db" },
            //            //{ "Gremlinq:CosmosDb:Graph", "collection" },
            //            //{ "Gremlinq:CosmosDb:AuthKey", "yourAuthKey" }
            //            //})
            //            .Build())
            //        .AddGremlinq(setup => setup
            //                .UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>((config, section) => config.At<DataAccess.Models.Vertex>("wss://" + Host + "/"
            //                                                        , Database
            //                                                        , Container)
            //                                                        .AuthenticateBy(PrimaryKey)
            //                                                        .WithPartitionKey(x => x.pk)
            //                                                        .UseNewtonsoftJson()
            //                                                        ))
            //        .BuildServiceProvider()
            //        .GetRequiredService<IGremlinQuerySource>();


            
            //_mapper = A.Fake<IMapper>();
            TestFixtures tf = new TestFixtures();
            _genogramDataStore = tf.genogramDS;
            _genogramPersonVDataStore = tf.genogramPersonVDS;
            _genogramRelatesToEDataStore = tf.genogramRelatesToEDS;

            _personGUID1 = new Guid("ae529bc6-8c73-ee11-8179-002276433479");
            _personGUID2 = new Guid("57d1dd83-8a73-ee11-8179-002276533479");
            _relationship1 = new Guid("0cc0197d-7ebd-4325-ad6d-31728f9bad88");


        }
        [Fact, TestPriority(1)]
        public async void RelationshipDataStore_InsertRelationship_CreateRelatesTo()
        { // arrange
            PersonV newPerson1 = new PersonV()
            {
                ID = _personGUID1,

                Name = "David Chan",
                Age = 24,
                Gender = "Male",
                Ethnicities = new[] { "Not Specified", "Indian" },
                CulturalStatus = "Neither Aboriginal nor Torres Strait Islander",
                PersonID = "9862145W",
                PrimaryAddress = "1 test street, sping season, qld -4322"
            };
            PersonV newPerson2 = new PersonV()
            {
                ID = _personGUID2,

                Name = "Siva Vutukuru",
                Age = 34,
                Gender = "Male",
                Ethnicities = new[] { "Not Specified", "Indian" },
                CulturalStatus = "Neither Aboriginal nor Torres Strait Islander",
                PersonID = "9862145v",
                PrimaryAddress = "1 test court, sping lakes, qld -4321"
            };

            PersonV? getPerson1 = await _genogramPersonVDataStore.GetPersonByGUID(_personGUID1);
            PersonV? getPerson2 = await _genogramPersonVDataStore.GetPersonByGUID(_personGUID2);
            IEnumerable<PersonV> result=null;
            IEnumerable<PersonV> result1=null;

            
            if (getPerson1 ==null)
            {
                 result = await _genogramPersonVDataStore.CreatePerson(newPerson1);
                getPerson1 = result.FirstOrDefault<PersonV>();
               
            }
            if (getPerson2 == null)
            {
                 result1 = await _genogramPersonVDataStore.CreatePerson(newPerson2);
                getPerson2 = result1.FirstOrDefault<PersonV>();
            }


            Assert.NotNull(getPerson1);
            Assert.NotNull(getPerson2);
            RelatesToE req = new RelatesToE()
            {
              ID = _relationship1,
            FromId = _personGUID1,
            ToId = _personGUID2,
            EcoMapLevel = "Level 2",
            RelationshipType = "Brother"
        };
            //act
            var result3 = await _genogramRelatesToEDataStore.CreateRelation(req);
            
            
            //Assert
            result3.Should().NotBeNull();
            result3.Should().BeOfType<RelatesToE>();


        }

        [Fact, TestPriority(140)]

        public async void RelationshipDataStore_DropRelation_DeleteRelation()
        {
            //Arrange
            Guid _id = _relationship1 ;
            //_id = new Guid("0cc0197d-7ebd-4325-ad6d-31728f9bad88");
            IEnumerable<object> deleteResult;



            //act
            var result = await _genogramRelatesToEDataStore.GetRelationshipByID(_id);
            if (result != null)
            {
                deleteResult = await _genogramRelatesToEDataStore.DeleteRelation(_id);
                if (deleteResult != null)
                {
                    if (_personGUID1 != null)

                    {
                         await _genogramPersonVDataStore.DeletePerson(_personGUID1);

                    }
                    if (_personGUID2 != null)
                    {
                         await _genogramPersonVDataStore.DeletePerson(_personGUID2);

                    }
                }
            }

            //assert
            var newRelation = await _genogramRelatesToEDataStore.GetRelationshipByID(_id);
            Assert.NotNull(result);
            Assert.Null(newRelation);



        }
        [Fact, TestPriority(5)]
        public async void RelationDataStore_UpsertRelation_UpdateExistingRelation()
        {
            //arrange
            Guid _id = _relationship1;
          //  _id = new Guid("ba5b62ff-7733-4941-9b19-5d5d34465e1e");
           
            string ecoMap = "Level 2";
            string? oldEcomap;
            var newRelation = await _genogramRelatesToEDataStore.GetRelationshipByID(_id);
            if (newRelation != null)
            {
                oldEcomap = newRelation.EcoMapLevel;
                newRelation.EcoMapLevel = ecoMap;
            }
            else
            {
                Assert.Fail("There is no relation");
            }

            //act
            var result = await _genogramRelatesToEDataStore.UpdateRelation(newRelation);

            var _relation1 = await _genogramRelatesToEDataStore.GetRelationshipByID(_id);
            string? newEco1 = _relation1.EcoMapLevel;

            //assert
            Assert.Equal(ecoMap, newEco1);

            result.Should().NotBeNull();
            result.Should().BeOfType<RelatesToE>();

        }




        [Fact, TestPriority(2)]
        public async void RelationshipDataStore_GetRelationshipbyid_ReturnRelatesTo()
        {
            //arrange
            Guid _ID = _relationship1;

            //act

            var result = await _genogramRelatesToEDataStore.GetRelationshipByID(_ID);

            //Assert

            result.Should().NotBeNull();
            result.Should().BeOfType<RelatesToE>();
        }
        [Fact, TestPriority(3)]
        public async void RelationshipDataStore_GetRelationshipbyGUID_ReturnRelatesTo()
        {
            //arrange
            Guid _fromGUID = _personGUID1;
            Guid _toGUID = _personGUID2;

            //act
            var result = await _genogramRelatesToEDataStore.GetRelationshipByGUID(_fromGUID,_toGUID);

            //Assert
            Assert.Equal(_relationship1, result.ID);
            result.Should().NotBeNull();
            result.Should().BeOfType<RelatesToE>();
        }

        
    }

    }
