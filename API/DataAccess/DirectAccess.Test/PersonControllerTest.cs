using DataAccess.Controllers;
using DataAccess.Data;
using FakeItEasy;
using Microsoft.AspNetCore.Mvc;
using static DataAccess.Models.Records;

namespace DirectAccess.Test
{
    public class PersonControllerTest
    {
        [Fact]
        public async Task<object> Get_Person_Test_Format()
        {
            //arrange
            //var fakePersons = A.CollectionOfDummy<string>().AsEnumerable();
            var datastore = A.Fake<IGenogramDataStore>();
            A.CallTo () => datastore.GetAllPerson().Return(Task.FromResult(fakePersons));
            var controller = new PersonController(datastore);

            // Act

            var actionResult = await controller.GetAllPerson();

            // Assert

            var result = actionResult.Result as OkObjectResult;
            var _personObject = result.Value as IEnumerable<PersonV>;

        }
    }
}