export class Renderer{
    constructor(name){
        this.name = name;
    }
    //method to return the string
    render(dataset){
        return (`Name of person: ${this.name}`);
    }
}