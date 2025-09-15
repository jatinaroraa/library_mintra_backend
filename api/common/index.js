const express = require('express');
const currencyRoutes = require("./currency/router");
const countryRoutes = require("./country/router");

const router = express.Router();

const routes = [
    {
        path: '/currency',
        route: currencyRoutes
    } ,
    {
        path: '/country',
        route: countryRoutes
    } 
    

];
routes.forEach((route) => {
    router.use(route.path, route.route);
});
module.exports = router;