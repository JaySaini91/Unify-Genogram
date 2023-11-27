using DataAccess.Controllers;
using DataAccess.Data;
using Moq;
using Microsoft.AspNetCore.Mvc;
using static DataAccess.Models.Records;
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

namespace DirectAccess.Test
{
    public class PersonControllerTest
    {
        private readonly IGenogramDataStore _genogramDataStore;

        public PersonControllerTest()
        {
            _genogramDataStore = A.Fake<IGenogramDataStore>();
        }
      
        [Fact]
        public void PersonController_GetPerson_ReturnPerson()
        {
            //Arrange
            string _personID = "12542S";
            var persons = A.Fake<ICollection<PersonV>>();
            var _properties = A.Fake<Dictionary<string, object>>();
            var _resultDict = A.Fake<Dictionary<string, object>>();
            var person = A.Fake<PersonV>();
            var _personController = new PersonController(_genogramDataStore);
            person = (PersonV)A.CallTo(() => PersonController.GetPersonObj(_resultDict, _properties)).Returns<PersonV>(person); ;
            //Act
            
            var result = _personController.GetPerson(_personID);

            //Assert
            result.Should().NotBeNull();
            
            result.Should().BeOfType(typeof(Task<IActionResult>));
        }

  //      [Fact]
  //      public async Task Get_Person_Test_Format()
  //      {
  //          //arrange
  //          var personid = "9303842D";
  //          var jsonResponse = @""" {
  //  ""id"": ""1151F627-620A-ED11-82E6-000D3A6B3060"",
  //  ""label"": ""person"",
  //  ""type"": ""vertex"",
  //  ""properties"": {
  //    ""Name"": [
  //      {
  //        ""id"": ""f2d47c8e-aaa3-44bf-a7ad-bebe3e67e9d1"",
  //        ""value"": ""Grace Nelson""
  //      }
  //    ],
  //    ""PersonID"": [
  //      {
  //        ""id"": ""164b5e9b-dff5-435f-a4ab-efe83cc3b7d2"",
  //        ""value"": ""9303842D""
  //      }
  //    ],
  //    ""Age"": [
  //      {
  //        ""id"": ""2721884d-7680-4403-a156-d187f15577ac"",
  //        ""value"": ""68""
  //      }
  //    ],
  //    ""Gender"": [
  //      {
  //        ""id"": ""a665f787-d47f-43e4-8959-4f1983d5f913"",
  //        ""value"": ""Female""
  //      }
  //    ],
  //    ""CulturalStatus"": [
  //      {
  //        ""id"": ""4469e574-f986-4c9f-9b52-9eaf1536d21d"",
  //        ""value"": ""Not specified""
  //      }
  //    ],
  //    ""PrimaryAddress"": [
  //      {
  //        ""id"": ""97d534b4-efb3-4428-833f-b53813df6c96"",
  //        ""value"": """"
  //      }
  //    ],
  //    ""pk"": [
  //      {
  //        ""id"": ""1151F627-620A-ED11-82E6-000D3A6B3060|pk"",
  //        ""value"": ""9303842D""
  //      }
  //    ]
  //  }
  //}""";

  //          //IEnumerable<KeyValuePair<string,object>> _collection = new Collection<KeyValuePair<string,object>>();
  //          //KeyValuePair<string, object> _attribute = new KeyValuePair<string, object>("id", "1151F627-620A-ED11-82E6-000D3A6B3060");
  //          //KeyValuePair<string, object> _attribute1 = new KeyValuePair<string, object>("label", "person");
  //          //IEnumerable<KeyValuePair<string, object>> _properties = new Collection<KeyValuePair<string, object>>();
  //          // KeyValuePair<string, object> _attribute1 = new KeyValuePair<string, object>("label", "person");

  //          ResultSet<dynamic> _collection = JsonConvert.DeserializeObject<ResultSet<dynamic>>(jsonResponse);


  //          var mockGenogramService = new Mock<IGenogramDataStore>();
  //          mockGenogramService.Setup(service => service.GetPersonById(personid))
  //                              .ReturnsAsync<Task<ResultSet<dynamic>>>(_collection);
            
  //          var controller = new PersonController(mockGenogramService.Object);

  //          // Act

  //          var actionResult = await controller.GetPerson(personid);

  //          // Assert

  //          var okResult = Assert.IsType<OkObjectResult>(actionResult);
  //          var _personCollection = Assert.IsType<List<PersonV>>(okResult.Value);
  //          Assert.Equal(personid, _personCollection.First<PersonV>().ID);

        //}
    }
}