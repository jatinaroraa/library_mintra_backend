const express = require('express');
const authRoute = require('./auth/router');
const dashboardRoute = require('./dashboard/router');
const qrCodeRoute = require('./qr-code/router');
const userRoute = require('./user/router');
const libraryRoute = require('./add-library/router');
const attendanceRoute = require("./attendance/router");
const inquiryRoute = require("./inquiry-management/router");
const seatRoute = require("./seat/router");
const memberRoute = require("./member/router");
const submitComplaintRoute = require("./submit-complaint/router");
const quizRoute = require("./quiz-daily/router");
const smsRoute = require("./sms/router");
const paymentRoute = require("./payment/router");

const router = express.Router();

const routes = [
    {
        path: '/',
        route: authRoute
    },
    {
        path: '/dashboard',
        route: dashboardRoute
    },
    {
        path: '/qr-code',
        route: qrCodeRoute
    },
    {
        path: '/user',
        route: userRoute
    }
    ,
    {
        path: '/add-library',
        route: libraryRoute
    },
    {
        path: '/attendance',
        route: attendanceRoute
    },
    {
        path: '/submit-complaint',
        route: submitComplaintRoute
    },
    {
        path: '/seat',
        route: seatRoute
    },
    {
        path: '/payment',
        route: paymentRoute
    },
    {
        path: '/member',
        route: memberRoute
    },
    {
        path: '/quiz',
        route: quizRoute
    },
    {
        path: '/inquiry',
        route: inquiryRoute
    },
    {
        path: '/sms',
        route: smsRoute
    },
];
routes.forEach((route) => {
    router.use(route.path, route.route);
});
module.exports = router;