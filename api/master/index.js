const express = require('express');
const enrollmentFeeRoutes = require("./enrollment-fee/router");
const planManagementRoutes = require("./plan-management/router");
const taxManagementRoutes = require("./tax-management/router");
const manageNoticeRoutes = require("./manage-notice/router");
const invoiceManagementRoutes = require("./invoice-management/router");
const userManagementRoutes = require("./user-managment/router");
const collectionManagmentRoutes = require("./collection-managment/router");

const router = express.Router();

const routes = [
    {
        path: '/enrollment-fee',
        route: enrollmentFeeRoutes
    } ,
    {
        path: '/plan-management',
        route: planManagementRoutes
    } ,
    {
        path: '/tax-management',
        route: taxManagementRoutes
    } ,
    {
        path: '/manage-notice',
        route: manageNoticeRoutes
    } ,
    {
        path: '/invoice-management',
        route: invoiceManagementRoutes
    } ,
    {
        path: '/user-managment',
        route: userManagementRoutes
    } ,
    {
        path: '/collection-managment',
        route: collectionManagmentRoutes
    } 
    

];
routes.forEach((route) => {
    router.use(route.path, route.route);
});
module.exports = router;