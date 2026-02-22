const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: String,
    hashedPassword: String, 
    
})

//remove the hashedPassword from the body
//toJson built in mongoose hook, auto runs when a doc is converted to JSON
userSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    delete returnedObject.hashedPassword;
  }
});


const User = mongoose.model('User', userSchema);

module.exports = User