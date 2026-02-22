const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');


router.get('/sign-token', (req, res) => {

  const user = {
    _id: 1,
    username: 'test',
    password: 'test',
  };

//JWT signing process - package has a method called sign()
//that we can use to create a jwt - takes in the payload and a secret 

const token = jwt.sign({ user }, process.env.JWT_SECRET);

//send the token back to the client in response
res.json({ token })

});

//is this JWT real, untampered with and still valid
//endpoint is used when frontend reloads page and wants to check if still logged in

router.post('/verify-token', (req, res) => {
  try {
    //extracting token out of the auth header and removes bearer
    const token = req.headers.authorization.split(' ')[1];
    // verify: checks if token was signed with secret & returns decoded payload 
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    res.json({ decoded });

  } catch (err) {
    res.status(401).json({ err: 'Invalid token.' });
  }
  
});




module.exports = router;
