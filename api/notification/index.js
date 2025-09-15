const express = require('express');
const notificationRoutes = require("./notification/router");
const notificationTokenRoutes = require("./notificationToken/router");

const router = express.Router();

const routes = [
    {
        path: '/',
        route: notificationRoutes
    },
    {
        path: '/token',
        route: notificationTokenRoutes
    }
    

];
routes.forEach((route) => {
    router.use(route.path, route.route);
});
module.exports = router;