using DataAccess.Controllers.Edge;
using DataAccess.Controllers.Vertex;
using DataAccess.Data;
using DataAccess.Miscellaneous.Interfaces;
using DataAccess.Models;
using FakeItEasy;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;


namespace DirectAccess.ControllerTests
{
    public class RelationshipControllerTest
    {

        private readonly IGenogramDataStore _genogramDataStore;
        private readonly IMapper _mapper;
        private readonly RelationshipController _relationshipController;

        public RelationshipControllerTest()
        {

            _genogramDataStore = A.Fake<IGenogramDataStore>();

            _mapper = A.Fake<IMapper>();
           _relationshipController = new RelationshipController(_genogramDataStore, _mapper);

        }

       

        
        [Fact]
        public async void GetRelationship_byGUID_ReturnRelatesTo()
        {
            //Arrange
            Guid _fromGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            Guid _toGUID = new Guid("12130c1f-1876-ee24-8179-00224893374f");
            

            var relation = A.Fake<RelatesTo>();
            A.CallTo(() => _genogramDataStore.GetRelationshipByGUID(_fromGUID,_toGUID)).Returns(Task.FromResult<RelatesTo?>(relation));

            //act
           
            var actionResult = await _relationshipController.GetRelationshipByFromAndTo(_fromGUID,_toGUID); 

            //Assert
            var result = actionResult.Result as OkObjectResult;
            IEnumerable<RelatesTo>? returnRelations = null;
            if (result != null)
            {
                returnRelations = result.Value as IEnumerable<RelatesTo>;
            }


            result.Should().BeOfType<OkObjectResult>();
            returnRelations.Should().NotBeNull();
        }

        [Fact]
        public async void GetRelationship_byId_ReturnRelatesTo()
        {
            //Arrange
            Guid _Id = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            
            

            var relation = A.Fake<RelatesTo>();
            A.CallTo(() => _genogramDataStore.GetRelationshipByID(_Id)).Returns(Task.FromResult<RelatesTo?>(relation));

            //act

            var actionResult = await _relationshipController.GetRelationshipByID(_Id);

            //Assert
            var result = actionResult.Result as OkObjectResult;
            IEnumerable<RelatesTo>? returnRelations = null;
            if (result != null)
            {
                returnRelations = result.Value as IEnumerable<RelatesTo>;
            }


            result.Should().BeOfType<OkObjectResult>();
            returnRelations.Should().NotBeNull();
        }
        [Fact]
        public async void UpsertRelation_ExistingRelationship_Update()
        {
            //Arrange
            Guid _relationshipGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            Guid _fromGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            Guid _toGUID = new Guid("12130c1f-1876-ee24-8179-00224893374f");
            IEnumerable<RelatesTo?> relationships = A.CollectionOfDummy<RelatesTo>(1).AsEnumerable();

            var _relationship = A.Fake<RelatesTo>();
            _relationship.FromId = _fromGUID;
            _relationship.ToId = _toGUID;   
                
           
            var _person = A.Fake<Person>();
            var _person1 = A.Fake<Person>();
            A.CallTo(() => _genogramDataStore.GetPersonByGUID(A<Guid>.Ignored)).ReturnsNextFromSequence(Task.FromResult<Person?>(_person), Task.FromResult<Person?>(_person1));
            A.CallTo(() => _genogramDataStore.GetRelationshipByGUID(A<Guid>.Ignored, A<Guid>.Ignored)).Returns(Task.FromResult<RelatesTo?>(_relationship));
            A.CallTo(()=> _genogramDataStore.UpdateRelation(_relationship)).Returns(Task.FromResult<RelatesTo?>(_relationship));


            //act
            

            var actionResult = await _relationshipController.UpsertRelationship(_relationship);



            //assert

            var result = actionResult.Result as OkObjectResult;
            IEnumerable<RelatesTo>? returnRelations = null;
            if (result != null)
            {
                returnRelations = result.Value as IEnumerable<RelatesTo>;
            }


            result.Should().BeOfType<OkObjectResult>();
            returnRelations.Should().NotBeNull();

        }
        [Fact]
        public async void UpsertRelation_NonExistance_CreateRelation()
        {
            //Arrange
            Guid _relationshipGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            Guid _fromGUID = new Guid("12130c1f-1876-ee11-8179-00224893374f");
            Guid _toGUID = new Guid("12130c1f-1876-ee24-8179-00224893374f");
            IEnumerable<RelatesTo?> relationships = A.CollectionOfDummy<RelatesTo>(1).AsEnumerable();

            var _relationship = A.Fake<RelatesTo>();
            _relationship.FromId = _fromGUID;
            _relationship.ToId = _toGUID;

            var _person = A.Fake<Person>();
            var _person1 = A.Fake<Person>();
            A.CallTo(() => _genogramDataStore.GetPersonByGUID(A<Guid>.Ignored)).ReturnsNextFromSequence(Task.FromResult<Person?>(_person), Task.FromResult<Person?>(_person1));
            A.CallTo(() => _genogramDataStore.GetRelationshipByGUID(A<Guid>.Ignored, A<Guid>.Ignored)).Returns(Task.FromResult<RelatesTo?>(null));
            A.CallTo(() => _genogramDataStore.CreateRelation(_relationship)).Returns(Task.FromResult<RelatesTo?>(_relationship));


            //act


            var actionResult = await _relationshipController.UpsertRelationship(_relationship);



            //assert

            var result = actionResult.Result as OkObjectResult;
            IEnumerable<RelatesTo>? returnRelations = null;
            if (result != null)
            {
                returnRelations = result.Value as IEnumerable<RelatesTo>;
            }


            result.Should().BeOfType<OkObjectResult>();
            returnRelations.Should().NotBeNull();

            A.CallTo(() => _genogramDataStore.UpdateRelation(_relationship)).MustNotHaveHappened();
             


        }
        [Fact]
        public async Task DeleteRelation_ExistingId_RemovesRelation()
        {
            // Arrange: Set up a fake response from GetRelationshipById
            var existingGuid = Guid.NewGuid();
            var existingRelation = new RelatesTo { ID = existingGuid };
            var deleteResult = A.CollectionOfDummy<IEnumerable<object>>(0);
            A.CallTo(() => _genogramDataStore.GetRelationshipByID(existingGuid)).ReturnsNextFromSequence(existingRelation, null);

            // Arrange: Set up a fake response from DeleteRelationship
            A.CallTo(() => _genogramDataStore.DeleteRelation(existingRelation.ID)).Returns<IEnumerable<object>>(deleteResult);

            // Act: Call the DeleteRelationship method
            var result = await _relationshipController.DeleteRelationship(existingGuid);

            // Assert: Verify that DeletePersonAsync was called with the correct ID
            A.CallTo(() => _genogramDataStore.DeleteRelation(existingRelation.ID)).MustHaveHappenedOnceExactly();

            // Assert: Check the result
            Assert.IsType<OkObjectResult>(result);
            Assert.Equal("Relationship deleted", (result as OkObjectResult)?.Value);
        }
        [Fact]
        public async Task DeletePerson_NonExistingId_ReturnsBadRequest()
        {
            // Arrange: Set up a fake response from GetRelationshipById
            var nonExistingGuid = Guid.NewGuid();
            var _relationship = A.Fake<RelatesTo>();
            A.CallTo(() => _genogramDataStore.GetRelationshipByID(nonExistingGuid)).Returns(Task.FromResult<RelatesTo?>(null));
 
            // Act: Call the DeleteRelationship method
            var result = await _relationshipController.DeleteRelationship(nonExistingGuid);

            // Assert: Verify that DeletePersonAsync was not called
            A.CallTo(() => _genogramDataStore.DeleteRelation(A<Guid>._)).MustNotHaveHappened();

            // Assert: Check the result
            Assert.IsType<BadRequestObjectResult>(result);
            Assert.Equal("Relationship doesn't exists", (result as BadRequestObjectResult)?.Value);

            
        }

    }

}
