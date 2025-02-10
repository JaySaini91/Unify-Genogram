using DataAccess.Controllers.Vertex;
using Genogram.Common.Miscellaneous.Interfaces;
using Genogram.Common.Models;
using FakeItEasy;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Genogram.Common.Data.Interfaces;


namespace DirectAccess.ControllerTests
{
    public class PersonControllerTest
    {

        private readonly IGenogramPersonVDataStore _genogramDataStore;
        private readonly IMapper _mapper;
        private readonly ILogger<PersonController> _logger;
        private readonly PersonController _personController;

        public PersonControllerTest()
        {

            _genogramDataStore = A.Fake<IGenogramPersonVDataStore>();

            _mapper = A.Fake<IMapper>();
            _logger = A.Fake<Logger<PersonController>>();
           _personController = new  PersonController(_genogramDataStore, _mapper,_logger );

        }

        [Fact]
        public async Task PersonController_GetPerson_ReturnPerson()
        {
            //Arrange
            string _personID = "123456";
            var persons = A.CollectionOfDummy<PersonV>(1).AsEnumerable();

            var person = A.Fake<PersonV>();

            A.CallTo(() => _genogramDataStore.GetPersonById(_personID)).Returns(Task.FromResult(persons));
          

            //Act

            var actionResult = await _personController.GetPerson(_personID);

            //Assert
            var result = actionResult.Result as OkObjectResult;
            IEnumerable<PersonV>? returnPersons = null;
            if (result != null)
            {
                returnPersons = result.Value as IEnumerable<PersonV>;
            }
           

            result.Should().BeOfType<OkObjectResult>();
            returnPersons.Should().NotBeNull();


        }

        
        [Fact]
        public async void GetPerson_byGUID_ReturnPerson()
        {
            //Arrange
            Guid _personGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            IEnumerable<PersonV?> persons = A.CollectionOfDummy<PersonV>(1).AsEnumerable();

            var person = A.Fake<PersonV>();
            A.CallTo(() => _genogramDataStore.GetPersonByGUID(_personGUID)).Returns(Task.FromResult<PersonV?>(person));

           
            var actionResult = await _personController.GetPersonByGuid(_personGUID);

            //Assert
            var result = actionResult.Result as OkObjectResult;
            IEnumerable<PersonV>? returnPersons = null;
            if (result != null)
            {
                returnPersons = result.Value as IEnumerable<PersonV>;
            }


            result.Should().BeOfType<OkObjectResult>();
            returnPersons.Should().NotBeNull();
        }
        [Fact]
        public async void UpsertPerson_ExistingPerson_Update()
        {
            //Arrange
            Guid _personGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            IEnumerable<PersonV?> persons = A.CollectionOfDummy<PersonV>(1).AsEnumerable();

            var _person = A.Fake<PersonV>();
            A.CallTo(() => _genogramDataStore.GetPersonByGUID(_personGUID)).Returns(Task.FromResult<PersonV?>(_person));
            A.CallTo(()=> _genogramDataStore.UpdatePerson(_person)).Returns(Task.FromResult<PersonV?>(_person));


            //act
            

            var actionResult = await _personController.UpsertPerson(_person);



            //assert

            var result = actionResult.Result as OkObjectResult;
            IEnumerable<PersonV>? returnPersons = null;
            if (result != null)
            {
                returnPersons = result.Value as IEnumerable<PersonV>;
            }


            result.Should().BeOfType<OkObjectResult>();
            returnPersons.Should().NotBeNull();

        }
        [Fact]
        public async void UpsertPerson_NonExistance_CreatePerson()
        {
            //arrange
            Guid _personGUID = new Guid();
            IEnumerable<PersonV> persons = A.CollectionOfDummy<PersonV>(1).AsEnumerable();
           
            var _person = A.Fake<PersonV>();
            A.CallTo(() => _genogramDataStore.GetPersonByGUID(_personGUID)).Returns(Task.FromResult<PersonV?>(null));
            A.CallTo(() => _genogramDataStore.CreatePerson(_person)).Returns(Task.FromResult(persons));

            //act
           
            var actionResult = await _personController.UpsertPerson(_person);

            var result = actionResult.Result as OkObjectResult;
            IEnumerable<PersonV>? returnPersons = null;
            if (result != null)
            {
                returnPersons = result.Value as IEnumerable<PersonV>;
            }
            //Assert

            result.Should().BeOfType<OkObjectResult>();
            returnPersons.Should().NotBeNull();
                   
            A.CallTo(() => _genogramDataStore.UpdatePerson(_person)).MustNotHaveHappened();
             


        }
        [Fact]
        public async Task DeletePerson_ExistingId_RemovesPerson()
        {
            // Arrange: Set up a fake response from GetPersonByGUID
            var existingGuid = Guid.NewGuid();
            var existingPerson = new PersonV { ID = existingGuid };
            var deleteResult = A.CollectionOfDummy<IEnumerable<object>>(0);
            A.CallTo(() => _genogramDataStore.GetPersonByGUID(existingGuid)).ReturnsNextFromSequence(existingPerson,null);

            // Arrange: Set up a fake response from DeletePerson
            A.CallTo(() => _genogramDataStore.DeletePerson(existingPerson.ID)).Returns<IEnumerable<object>>(deleteResult);

            // Act: Call the DeletePerson method
            var result = await _personController.DeletePerson(existingGuid);

            // Assert: Verify that DeletePersonAsync was called with the correct ID
            A.CallTo(() => _genogramDataStore.DeletePerson(existingPerson.ID)).MustHaveHappenedOnceExactly();

            // Assert: Check the result
            Assert.IsType<OkObjectResult>(result);
            Assert.Equal("Person deleted", (result as OkObjectResult)?.Value);
        }
        [Fact]
        public async Task DeletePerson_NonExistingId_ReturnsBadRequest()
        {
            // Arrange: Set up a fake response from GetPersonByGUID
            var nonExistingGuid = Guid.NewGuid();
            A.CallTo(() => _genogramDataStore.GetPersonByGUID(nonExistingGuid)).Returns(Task.FromResult<PersonV?>(null));

            // Act: Call the DeletePerson method
            var result = await _personController.DeletePerson(nonExistingGuid);

            // Assert: Verify that DeletePersonAsync was not called
            A.CallTo(() => _genogramDataStore.DeletePerson(A<Guid>._)).MustNotHaveHappened();

            // Assert: Check the result
            Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal("Person doesn't exists", (result as NotFoundObjectResult)?.Value);
        }

    }

}
