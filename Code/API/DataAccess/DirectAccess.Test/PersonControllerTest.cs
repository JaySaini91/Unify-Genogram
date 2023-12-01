using DataAccess.Controllers;
using DataAccess.Data;
using Moq;
using Microsoft.AspNetCore.Mvc;
using DataAccess.Models;
using Microsoft.VisualBasic;
using System.Collections.ObjectModel;
using System.Collections.Generic;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Gremlin.Net.Driver;
using FluentAssertions;
using FakeItEasy;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using NSubstitute;
using DataAccess.Controllers.Vertex;
using DataAccess.Miscellaneous.Interfaces;
using ExRam.Gremlinq.Core.AspNet;
using ExRam.Gremlinq.Providers.Core;
using ExRam.Gremlinq.Providers.CosmosDb;
using ExRam.Gremlinq.Core;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using ExRam.Gremlinq.Core.Models;
using Microsoft.AspNetCore.Builder;
using NSubstitute.ReturnsExtensions;
using Castle.DynamicProxy.Generators;

namespace DirectAccess.Test
{
    public class PersonControllerTest
    {
  
        private readonly IGenogramDataStore _genogramDataStore;
        private readonly IMapper _mapper;

        public PersonControllerTest()
        {
            var builder = WebApplication.CreateBuilder();
            var configuration = builder.Configuration;
            var Host = configuration["CosmosDbSettings:Host"];
            var PrimaryKey = Environment.GetEnvironmentVariable("Genogram_Password", EnvironmentVariableTarget.Machine);
            var Database = configuration["CosmosDbSettings:DatabaseName"];
            var Container = configuration["CosmosDbSettings:ContainerName"];
            //_genogramDataStore = A.Fake<IGenogramDataStore>();
            var _g = new ServiceCollection()
                    .AddSingleton<IConfiguration>(new ConfigurationBuilder()
                        //.AddInMemoryCollection(new Dictionary<string, string?>
                        //{
                        //{ "Gremlinq:CosmosDb:Uri", "ws://localhost:8182/" },
                        //{ "Gremlinq:CosmosDb:Database", "db" },
                        //{ "Gremlinq:CosmosDb:Graph", "collection" },
                        //{ "Gremlinq:CosmosDb:AuthKey", "yourAuthKey" }
                        //})
                        .Build())
                    .AddGremlinq(setup => setup
                            .UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>((config, section) => config.At<DataAccess.Models.Vertex>("wss://" + Host + "/"
                                                                    , Database
                                                                    , Container)
                                                                    .AuthenticateBy(PrimaryKey)
                                                                    .WithPartitionKey(x => x.pk)
                                                                    .UseNewtonsoftJson()
                                                                    ))
                    .BuildServiceProvider()
                    .GetRequiredService<IGremlinQuerySource>();


             _genogramDataStore = new GenogramDataStore(_g);
            _mapper = A.Fake<IMapper>();

        }
      
        [Fact]
        public void PersonController_GetPerson_ReturnPerson()
        {
            //Arrange
            string _personID = "12542S";
            var persons = A.Fake<ICollection<Person>>();
            var _properties = A.Fake<Dictionary<string, object>>();
            var _resultDict = A.Fake<Dictionary<string, object>>();
            var person = A.Fake<Person>();
            var _personController = new PersonController(_genogramDataStore,_mapper);
            A.CallTo(() => _mapper.GetPersonObj(_resultDict, _properties)).Returns(person); 
            //Act
            
            var result = _personController.GetPerson(_personID);

            //Assert
            result.Should().NotBeNull();
            
            result.Should().BeOfType(typeof(Task<IActionResult>));
        }
        [Fact]
        public async  void PersonController_GetPerson_ReturnPersonHierarchy()
        {
             
          

            string _personID = "9500029X";
            
            var _personController = new PersonController(_genogramDataStore, _mapper);
            var result = await _personController.GetPersonRelationship(_personID);

            //Assert

            result.Should().NotBeNull();
            
        }
        [Fact]
        public async void PersonController_GetPersonbyid_ReturnPerson()
        {
            string _personID = "9500029X";

            var _personController = new PersonController(_genogramDataStore, _mapper);
            var result = await _personController.GetPerson(_personID);
            
            //Assert

            result.Should().NotBeNull();
            result.Should().BeOfType<OkObjectResult>();
        }
        [Fact]
        public async void PersonController_GetPersonbyGUID_ReturnPerson()
        {
            Guid _personGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");

            var _personController = new PersonController(_genogramDataStore, _mapper);
            var result = await _personController.GetPersonByGuid(_personGUID);

            //Assert

            result.Should().NotBeNull();
            result.Should().BeOfType<OkObjectResult>();
        }
        [Fact]
        public async void PersonController_UpsertPerson_UpdateExistingPerson()
        {
            Guid _personGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            int newAge = 21;
            var _person = await _genogramDataStore.GetPersonByGUID(_personGUID);
            int oldage = (int)_person.Age;

            _person.Age = newAge;

            var _personController = new PersonController(_genogramDataStore, _mapper);
            var result = await _personController.UpsertPerson(_person);

           var _person1 = await _genogramDataStore.GetPersonByGUID(_personGUID);
            int newage1 = (int)_person1.Age;

            Assert.Equal(newAge, newage1);

            result.Should().NotBeNull();
            result.Should().BeOfType<OkObjectResult>();

        }
        [Fact]
        public async void PersonController_InsertPerson_CreatePerson()
        {
            Person newPerson = new Person()
            {
                ID = new Guid("743cfffd-5ffb-ed11-8f6e-002248933de3"),
                
                Name= "David Chan",
                Age = 24,
                Gender="Male",
                Ethnicity= "Not Specified",
                CulturalStatus= "Neither Aboriginal nor Torres Strait Islander",
                 PersonID = "9862145W",
                   PrimaryAddress="1 test street, sping season, qld -4322"
            };

            var _personController = new PersonController(_genogramDataStore, _mapper);
            var result = await _personController.UpsertPerson(newPerson);

            var newPerson1 = await _genogramDataStore.GetPersonByGUID(newPerson.ID);
            Assert.Equal(newPerson, newPerson1);


        }
        [Fact]
        public async void PersonController_DropPerson_DeletePerson()
        {
            //Person newPerson = new Person()
            //{
            //    ID = new Guid("12130c1f-1876-ee11-8179-00224893385f"),
            //    Name = "Krishna Samuel",
            //    Age = 24,
            //    Gender = "Male",
            //    Ethnicity = "Non-Aboriginal",
            //    CulturalStatus = "Not-Specified",
            //    PersonID = "9862145W",
            //    PrimaryContactAddress = "1 test street, sping season, qld -4322"
            //};
            Guid _id = new Guid("743cfffd-5ffb-ed11-8f6e-002248933de3");

            var _personController = new PersonController(_genogramDataStore, _mapper);
            var result = await _personController.DeletePerson(_id);

            var newPerson1 = await _genogramDataStore.GetPersonByGUID(_id);
            Assert.Null(newPerson1);


        }

    }

    }
