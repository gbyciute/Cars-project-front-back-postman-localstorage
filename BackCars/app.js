const express = require('express');
const cars = require('./cars.js');
const cors = require('cors');
const app = express();
const PORT = 2002;

app.use(express.json());
app.use(cors());


// GET all cars
app.get('/cars', (request, response) => { //prasom gauti ir issicunciam cars cvisas
    response.send(cars);
});


//GET one car only

app.get('/cars/:id', (request, response) => {
    const oneCar = cars.find( //finding one car in all cars
        (car) => car.id === parseInt(request.params.id) //looking for car with === id we look for
    );


    if(!oneCar){
        return response.status(404).send('Car is not found!!'); //jei nerandam car su id tada error ir nebeieskom forever
    }

    response.send(oneCar); 
})


// CREATE one more car

app.post('/cars', (request, respond) => {
    const newCar = {
        id: Date.now(),
        manufacturer: request.body.manufacturer,
        model: request.body.model,
        year: request.body.year,
        bodyType: request.body.type,
        fuelType: request.body.fuelType,
        transmission: request.body.transmission,
        price: request.body.price,
        imageURL: request.body.imageURL,
    }

    cars.push(newCar);
    respond.send(newCar);
}); //veikia create new car

// UPDATE new car that already exists

app.put('/cars/:id', (request, respond) => { //put net postmane put
    const updatedCar = cars.find((car) => car.id === parseInt(request.params.id));

    if (!updatedCar) {
        return respond.status(404).send('Car with this id does not exist')
    }

    updatedCar.manufacturer = request.body.manufacturer;
    updatedCar.model = request.body.model;
    updatedCar.year = request.body.year;
    updatedCar.bodyType = request.body.bodyType;
    updatedCar.fuelType = request.body.fuelType;
    updatedCar.transmission = request.body.transmission;
    updatedCar.price = request.body.price;
    updatedCar.imageURL = request.body.imageURL;

respond.send(updatedCar)

})


//DELETE one car

app.delete('/cars/:id', (request, response) => {
    const oneCar = cars.find(
        (car) => car.id === parseInt(request.params.id)
    );

    if(!oneCar) {
        return response.status(404).send('car is not found')
    };

    const carObjectIndex = cars.indexOf(oneCar);
    cars.splice(carObjectIndex, 1);

    response.send({
        message: 'car was removed succesfulyy',
        result: oneCar
    })
})


























app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); //PATIKRA AR VFEWIKIA