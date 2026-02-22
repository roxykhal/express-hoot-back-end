const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt')
const User = require('../models/user')
const jwt = require('jsonwebtoken')

const saltRounds = 12;

//sign up route
router.post('/sign-up', async (req, res) => {
    try {
    const userInDataBase = await User.findOne({username: req.body.username})
    if(userInDataBase) {
    return res.status(409).json({err: "Username already taken."})
        }
        //create a new user with a hashed password
        const user = await User.create({
            username: req.body.username,
            hashedPassword: bcrypt.hashSync(req.body.password, saltRounds)
        });

        const payload = { username : user.username, _id: user._id};
        const token = jwt.sign({ payload}, process.env.JWT_SECRET)

        res.status(201).json({ token })
    }
    catch (err) {
        res.status(400).json( { err: err.message })
    }
});

//sign in route

router.post('/sign-in', async (req, res) => {
    try {

        //find the user in the db, searching inside the mongodb collection tied to the model
        const user = await User.findOne({username: req.body.username})
        if(!user) {
           return res.status(401).json({ err: 'invalid credentials'})
        }

        //Check if pword is correct using bcrypt
        //req.body.p is a plain text password from the user
        //hashedpassword is stored in mongodb
        const isPasswordCorrect = bcrypt.compareSync(
            req.body.password, user.hashedPassword
        );

        if(!isPasswordCorrect) {
            return res.status(401).json({ err: 'Invalid credentials' })
        }

        //construct jwt payload (Data we want inside the token)
        const payload = { username: user.username, id: user._id}

        //create the token (using sign), attaching the payload and secret
        const token = jwt.sign(payload , process.env.JWT_SECRET)

        //send the token back
        return res.status(200).json({ token })

    } catch (err) {
        res.status(500).json({ err: err.message })
    }

    
})


module.exports = router;
